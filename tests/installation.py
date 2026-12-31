"""Exercise install, native protocol and removal in a fresh home. No model calls."""
import json, os, struct, subprocess, sys
from pathlib import Path
from tempfile import TemporaryDirectory
import shutil
root=Path(__file__).resolve().parents[1]
with TemporaryDirectory() as tmp:
    home=Path(tmp)
    path=home/'copy with spaces'
    path.mkdir()
    for f in ('bridge.py','install.py','providers.py','pdf_extract.py','paper.py'):
        shutil.copy(root/f,path)
    (path/'extension').mkdir()
    shutil.copy(root/'extension/manifest.json',path/'extension')
    env=dict(HOME=tmp,PATH='/usr/bin:/bin')
    def setup(*args):
        subprocess.run([sys.executable,'-B','install.py',*args],cwd=path,env=env,check=True,stdout=subprocess.PIPE)
    setup('install','--codex',sys.executable)
    setup('check')
    configs=list(home.rglob('org.paperedge.local.json'))
    assert len(configs)==2
    for c in configs:
        config=json.loads(c.read_text())
        msg=b'{"op":"check"}'
        reply=subprocess.check_output([config['path'],config['allowed_origins'][0]],env=env,
             input=struct.pack('=I',len(msg))+msg,cwd='/')
        status=json.loads(reply[4:])
        assert status['cx'] and not status['agy'] and not status['deepseek']
    setup('uninstall')
    assert not any(c.exists() for c in configs)
    print('Clean user installation, host framing and removal OK')
