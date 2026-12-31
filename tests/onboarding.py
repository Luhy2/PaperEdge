"""Exercise first-run setup in temporary homes with no existing providers or real sign-ins."""
from pathlib import Path
from tempfile import TemporaryDirectory
import json, os, shutil, struct, subprocess, sys

root = Path(__file__).resolve().parents[1]
for case in ('deepseek','dsh','wbcn','wbglobal','qodercn','none'):
    with TemporaryDirectory(prefix='new user ') as folder:
        home = Path(folder)
        app = home/'PaperEdge preview'
        (app/'extension').mkdir(parents=True)
        for name in ('providers.py','bridge.py','install.py','extension/manifest.json'):
            shutil.copy(root/name,app/name)
        # An isolated machine with just the client under test, never the host's tools.
        runner = """import sys, shutil, os
from pathlib import Path
import providers, install
def one(name, explicit=None):
    f = Path.home()/'bin'/name
    return str(f) if f.is_file() else ''
providers.executable = one
install.find_tool = lambda name,cli: ''
if sys.argv[1]=='setup':
    sys.argv.pop(1)
    providers.configure()
else:
    install.main()
"""
        (app/'fixture.py').write_text(runner)
        env = dict(HOME=str(home), PATH='/usr/bin:/bin')
        def call(*args, user='', success=True):
            proc = subprocess.run([sys.executable,'-B','fixture.py',*args],env=env,
                                  input=user,capture_output=True,text=True,timeout=15,cwd=app)
            assert (not proc.returncode)==success, (case,args,proc.stdout,proc.stderr)
            return proc.stdout+proc.stderr
        if case=='none':
            assert 'No client found' in call('install',success=False)
            continue
        (home/'bin').mkdir()
        if case=='deepseek':
            key=home/'.config/paperedge/deepseek.key'
            key.parent.mkdir(parents=True)
            key.write_text('test-only')
            key.chmod(0o600)
        else:
            cli='codebuddy' if case.startswith('wb') else case
            exe=home/'bin'/cli
            exe.write_text('#!/bin/sh\nprintf "%s" "$CODEBUDDY_CONFIG_DIR" > "$HOME/last-profile"\n'
                           'if [ "$1" = status ]; then echo \'{"logged_in":true}\'; fi\nexit 0\n')
            exe.chmod(0o700)
            if cli=='codebuddy':
                marker=home/'.config/paperedge'/case/'confirmed'
                call('setup',case,user='WRONG\n')
                assert not marker.exists()
                code='CN' if case=='wbcn' else 'INTL'
                call('setup',case,user=code+'\n')
                assert marker.read_text()==code
                assert Path((home/'last-profile').read_text())==marker.parent/'profile'
            if cli=='qodercn':
                call('setup',case)
                assert 'signed in' in call('setup','status')
        call('install')
        assert call('check').count('Registered ')==2
        saved=json.loads((app/'.local/tools.json').read_text())
        assert not saved['codex'] and not saved['agy']
        assert 'test-only' not in (app/'.local/tools.json').read_text()
        manifests=list(home.rglob('org.paperedge.local.json'))
        assert len(manifests)==2
        host=json.loads(manifests[0].read_text())
        msg=b'{"op":"check"}'
        reply=subprocess.check_output([host['path'],host['allowed_origins'][0]],env=env,
                     input=struct.pack('=I',len(msg))+msg,cwd='/')
        status=json.loads(reply[4:])
        assert status[case] and not status['cx'] and not status['agy']
        if case in ('wbcn','wbglobal'):
            assert status['wbcn']!=status['wbglobal']
        call('uninstall')
        assert not any(f.exists() for f in manifests)
        print('PASS clean registration without Codex or agy:',case)
