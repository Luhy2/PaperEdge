#!/usr/bin/env python3
"""Register only the native host for this extension. Does not install a browser extension or sign in."""
import argparse
import providers
import base64
import hashlib
import json
import os
from pathlib import Path
import shlex
import shutil
import sys

ROOT=Path(__file__).resolve().parent
HOST='org.paperedge.local'
LOCAL=ROOT/'.local'
def extension_id():
    key=json.loads((ROOT/'extension/manifest.json').read_text())['key']
    digits=hashlib.sha256(base64.b64decode(key,validate=True)).hexdigest()[:32]
    return ''.join(chr(97+int(ch,16)) for ch in digits)

def manifest():
    return dict(name=HOST,description='PaperEdge local helper',type='stdio',
                path=str(LOCAL/'run'),allowed_origins=['chrome-extension://'+extension_id()+'/'])

def native_paths():
    if sys.platform=='darwin':
        root=Path.home()/'Library/Application Support'
        browsers=['Google/Chrome','Microsoft Edge']
    elif sys.platform.startswith('linux'):
        root=Path.home()/'.config'
        browsers=['google-chrome','microsoft-edge']
    else:
        raise SystemExit('macOS and Linux only.')
    return [root/b/'NativeMessagingHosts'/(HOST+'.json') for b in browsers]

def find_tool(value,name):
    if value:
        path=Path(value).expanduser().absolute()
        if not path.is_file() or not os.access(path,os.X_OK):
            raise SystemExit('Not executable: '+str(path))
        return str(path)
    result=shutil.which(name)
    if result and ('cmux.app/' in result or '.cmuxterm/' in result):
        result=None
    for p in [result,Path.home()/'.local/bin'/name,Path('/opt/homebrew/bin')/name,Path('/usr/local/bin')/name]:
        if p and Path(p).is_file() and os.access(p,os.X_OK):
            return str(Path(p).absolute())
    return ''

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command',choices=['install','uninstall','check'])
    parser.add_argument('--codex',metavar='PATH')
    parser.add_argument('--agy',metavar='PATH')
    for cli in sorted(set(providers.COMMANDS.values())):
        parser.add_argument('--'+cli,metavar='PATH')
    args=parser.parse_args()
    os.umask(0o077)
    paths=native_paths()
    spec=manifest()
    for path in paths:
        if path.is_symlink() or (path.exists() and json.loads(path.read_text())!=spec):
            raise SystemExit('Another installation owns '+str(path))
    if args.command=='uninstall':
        for path in paths:
            if path.exists():
                path.unlink()
        print('Native host unregistered. Remove the extension in the browser.')
        return
    if args.command=='check':
        print('Expected extension ID:',extension_id())
        for path in paths:
            print('Registered' if path.exists() else 'Not registered',path)
        return
    tools={name:find_tool(getattr(args,name),name) for name in ['codex','agy']}
    for name in sorted(set(providers.COMMANDS.values())):
        explicit=getattr(args,name)
        tools[name]=providers.executable(name,explicit)
        if explicit and not tools[name]:raise SystemExit('Not executable: '+explicit)
    if not any(tools.values()) and not providers.key_available():
        raise SystemExit('No client found. Run python3 providers.py to set up a provider, then rerun install.')
    tools['node']=shutil.which('node') or ''
    LOCAL.mkdir(mode=0o700,exist_ok=True)
    (LOCAL/'tools.json').write_text(json.dumps(tools))
    # Use the exact interpreter used at install time, including a virtual environment.
    run=LOCAL/'run'
    program=shlex.join([sys.executable,'-B',str(ROOT/'bridge.py')])
    run.write_text('#!/bin/sh\nexec '+program+' "$@"\n')
    run.chmod(0o700)
    for path in paths:
        path.parent.mkdir(mode=0o700,parents=True,exist_ok=True)
        if not path.exists():
            with path.open('x') as out:
                json.dump(spec,out)
    print('Registered for Chrome and Edge. Expected extension ID:',extension_id())
    print('Clients:',', '.join([name for name,path in tools.items() if path and name!="node"]+(['DeepSeek API'] if providers.key_available() else [])))

if __name__=='__main__':
    main()
