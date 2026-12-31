import sys,json,struct,subprocess,base64
from pathlib import Path
from unittest.mock import patch
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
import bridge,install
from pdf_fixture import sample
origin='chrome-extension://'+install.extension_id()+'/'
def request(body,source=origin):
    raw=json.dumps(body).encode()
    res=subprocess.run([sys.executable,'-B',str(root/'bridge.py'),source],input=struct.pack('=I',len(raw))+raw,capture_output=True,check=True)
    if source!=origin:assert not res.stdout;return
    assert len(res.stdout)-4==struct.unpack('=I',res.stdout[:4])[0]
    return json.loads(res.stdout[4:])
assert set(request({'op':'check'}))=={'cx','agy','deepseek','dsh','wbcn','wbglobal','qodercn'}
request({'op':'check'},'chrome-extension://other/')
img=request({'op':'figure','num':2,'pdf':base64.b64encode(sample()).decode()})
assert img['page']==1 and img['caption']=='Fig. 2: Second' and img['image'].startswith('data:image/jpeg;')
q={'q':'review','context':'XYZ sample','history':[],'image':img['image'],'caption':img['caption']}
def simulate(cmd,cwd,stdin=None,timeout=None,stream=False,notify=None):
    assert (Path(cwd)/'figure.jpeg').exists()
    assert 'XYZ sample' not in str(cmd)
    if cmd[0]==bridge.CODEX:
        assert 'read-only' in cmd and '--no-subagents' in cmd and 'XYZ sample' in stdin.decode()
        (Path(cwd)/'answer.txt').write_text('cx test')
        return ''
    assert '--sandbox' in cmd and 'plan' in cmd and stream and 'XYZ sample' in json.loads(stdin)['message']['content']
    assert not (Path(cwd)/'question.txt').exists()
    return 'agy test'
with patch.object(bridge,'run_cli',simulate), patch.object(bridge,'CODEX','mock-codex'), patch.object(bridge,'AGY','mock-agy'):
    for agent,peer in [('agy','cx'),('cx','agy')]:
        assert bridge.review(dict(q,id=agent))['text']==agent+' test'
        assert bridge.review(dict(q,id=agent,own='mine',peers={peer:'other'}))['text']==agent+' test'
print('Native framing, origin checks, PDF, both CLI argument builders OK. Both model calls stubbed.')

events=[]
sample=[dict(event='step_update',step_update={'step_type':'tool_call','text_delta':'IGNORE'}),
        dict(event='step_update',step_update={'step_type':'agent_response','text_delta':'abc'}),
        dict(event='result',result={'status':'SUCCESS','response':'abc'})]
cmd=[sys.executable,'-c','print('+repr('\n'.join(json.dumps(v) for v in sample))+')']
assert bridge.run_cli(cmd,root,b'hi',stream=True,notify=events.append)=='abc'
assert events==[{'delta':'abc'}]
assert bridge.settings({'id':'agy','options':{'model':'gemini-4-neon-medium','effort':'medium'}})[1]=='medium'
try: bridge.settings({'id':'agy','options':{'model':'gemini-4-neon-medium','effort':'low'}})
except bridge.PublicError: pass
else: raise AssertionError()
try:bridge.run_cli([sys.executable,'-c','import time;time.sleep(30)'],root,b'hi',timeout=0.15,stream=True)
except bridge.PublicError as e:assert '停止' in str(e)
else:raise AssertionError()
print('AGY stream, timeout, model/effort validation OK')
