"""Offline provider routing and setup. All HTTP and vendor executables are simulated."""
import base64
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from unittest.mock import patch, MagicMock

base=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(base))
import providers as p
import bridge

def review(agent,model='',effort='',**extra):
    return bridge.review(dict(id=agent,q='TEST-QUESTION',context='TEST-PASSAGE',
                              options=dict(model=model,effort=effort),**extra))

def reject(fn):
    try:
        fn()
    except (p.ProviderError,bridge.PublicError) as err:
        assert 'test-secret' not in str(err)
    else:
        raise AssertionError('Unsafe request accepted')

picture='data:image/png;base64,'+base64.b64encode(b'\x89PNG\r\n\x1a\nexample').decode()
fakepaths={k:sys.executable for k in p.COMMANDS.values()}
with TemporaryDirectory() as td, patch.object(p,'ROOT',Path(td)),patch.object(p,'paths',return_value=fakepaths),patch.dict(os.environ,{},clear=True):
    assert not p.available()['wbcn'] and not p.available()['wbglobal']
    with patch.object(sys.stdin,'isatty',return_value=True), patch.object(p.getpass,'getpass',return_value='test-secret'):
        p.save_key()
    key=p.ROOT/'deepseek.key'
    assert key.stat().st_mode&0o777==0o600 and p.deepseek_key()=='test-secret'
    key.chmod(0o644)
    assert not p.key_available()
    key.chmod(0o600)
    conn=MagicMock()
    resp=conn.getresponse.return_value
    resp.status=200
    resp.read.return_value=json.dumps({'choices':[{'finish_reason':'stop','message':{'content':'VISIBLE','reasoning_content':'DO NOT PRINT'}}]}).encode()
    with patch.object(p.http.client,'HTTPSConnection',return_value=conn) as make:
        assert review('deepseek','deepseek-flash','high',image=picture)=={'text':'VISIBLE'}
        make.assert_called_with('api.deepseek.com',timeout=150)
        method,path,data,headers=conn.request.call_args[0]
        assert (method,path)==('POST','/chat/completions')
        assert headers['Authorization']=='Bearer test-secret' and b'test-secret' not in data
        msg=json.loads(data)
        assert msg['messages'][0]['content'][1]['image_url']['url']==picture
        assert msg['reasoning_effort']=='high' and msg['thinking']=={'type':'enabled'}
        assert review('deepseek','deepseek-v4-pro','none')=={'text':'VISIBLE'}
        assert json.loads(conn.request.call_args[0][2])['thinking']['type']=='disabled'
        reject(lambda:review('deepseek','deepseek-v4-pro',image=picture))
        reject(lambda:review('deepseek','forged'))
        reject(lambda:review('deepseek',effort='medium'))
        assert make.call_count==2
        for status in (302,401,402,429,500):
            resp.status=status
            reject(lambda:review('deepseek'))
        resp.status=200
        resp.read.return_value=b'{"choices":[{"finish_reason":"length"}]}'
        reject(lambda:review('deepseek'))
    assert conn.close.call_count==make.call_count
    for agent,code in [('wbcn','CN'),('wbglobal','INTL')]:
        d=p.ROOT/agent;d.mkdir()
        (d/'confirmed').write_text('wrong')
        reject(lambda:review(agent))
        (d/'confirmed').write_text(code)
    requests=[]
    def launch(cmd, folder, data, timeout, env):
        assert b'TEST-PASSAGE' in data and 'TEST-PASSAGE' not in str(cmd)
        assert all(k not in env for k in ['DEEPSEEK_API_KEY','CODEBUDDY_API_KEY','OPENAI_API_KEY'])
        if 'headless' in cmd:
            config=json.loads(Path(cmd[cmd.index('--patch')+1]).read_text())
            flags={x['id']:x.get('disabled') for x in config}
            assert all(flags[t] for t in ['tool-web','tool-fs','tool-bash','tool-subagent'])
            assert '--approval-policy' in cmd and 'read-only' in cmd and cmd[-1]=='-'
        else:
            assert cmd[cmd.index('--tools')+1]=='' and '--strict-mcp-config' in cmd and '--no-session-persistence' in cmd
            if '--attachment' in cmd:
                assert Path(cmd[cmd.index('--attachment')+1]).read_bytes().endswith(b'example')
        requests.append((cmd,env,folder))
        if '--input-format' in cmd:
            assert json.loads(data)['message']['content'][1]['source']['media_type']=='image/png'
            return '{"type":"assistant","text":"HIDDEN"}\n{"type":"result","result":"OK","is_error":false}'
        return 'OK'
    with patch.object(bridge,'run_cli',launch),patch.dict(bridge.ENV,{'DEEPSEEK_API_KEY':'ignore','CODEBUDDY_API_KEY':'ignore'}):
        assert review('wbcn','model-a','high',image=picture)['text']=='OK'
        assert review('wbglobal','model-b','max')['text']=='OK'
        assert requests[0][1]['CODEBUDDY_CONFIG_DIR']!=requests[1][1]['CODEBUDDY_CONFIG_DIR']
        assert '--effort' in requests[0][0] and 'model-b' in requests[1][0]
        assert review('qodercn','auto','low',image=picture)['text']=='OK'
        assert '--reasoning-effort' in requests[2][0] and 'CODEBUDDY_CONFIG_DIR' not in requests[2][1]
        assert review('dsh','deepseek-flash')['text']=='OK'
        assert review('wbcn',own='prior',peers={'qodercn':'one','deepseek':'two','dsh':'three'})['text']=='OK'
        reject(lambda:review('dsh',image=picture))
        reject(lambda:review('wbglobal',own='own',peers={'unknown':'no'}))
        reject(lambda:review('qodercn',own='own',peers={'qodercn':'self'}))
        reject(lambda:review('qodercn','--not-a-model'))
        reject(lambda:p.result_text('{"type":"result","is_error":true,"result":"test-secret"}'))
        assert len(requests)==5 and all(not Path(row[2]).exists() for row in requests)
print('PASS DeepSeek API requests and errors, isolated CLI routes, images, peer allowlist, cleanup')
