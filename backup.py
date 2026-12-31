#!/usr/bin/env python3
"""One-way snapshot of an explicitly chosen Overleaf Git project. No pushes or checkouts."""
import argparse
import datetime
import fcntl
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time
from urllib.parse import urlsplit
import zipfile

def remote_url(raw):
    u=urlsplit(raw)
    if (u.scheme!='https' or not u.hostname or u.username not in (None,'git') or
            u.password is not None or u.query or u.fragment or
            not re.fullmatch(r'[A-Za-z0-9.-]+',u.hostname) or
            not re.fullmatch(r'/(?:[a-zA-Z0-9_-]+/)*[a-fA-F0-9]{24}(?:\.git)?/?',u.path)):
        raise ValueError('Use the HTTPS clone URL from Overleaf Git. Never paste a token into the URL.')
    project=u.path.rstrip('/').split('/')[-1].removesuffix('.git')
    return raw,u.hostname,project

def git(repo,*args,interactive=False,output=None):
    env={k:v for k,v in os.environ.items() if not k.startswith(('GIT_DIR','GIT_WORK_TREE','GIT_INDEX_FILE','GIT_OBJECT_DIRECTORY','GIT_COMMON_DIR'))}
    env['GIT_TERMINAL_PROMPT']='1' if interactive else '0'
    cmd=['git','-c','core.hooksPath=/dev/null','-c','http.followRedirects=false',
         '-c','credential.username=git','-c','protocol.allow=never','-c','protocol.https.allow=always',
         '--git-dir='+str(repo),*args]
    result=subprocess.run(cmd,stdout=output or subprocess.PIPE,env=env,timeout=240)
    if result.returncode:raise RuntimeError('Git operation failed. Check the Git URL, token, network and rate limits.')
    return result.stdout

def archive(repo,commit,output):
    # Make the ZIP directly from immutable Git objects. No working copy, filters,
    # export-ignore rules, links, scripts or LaTeX compilation.
    rows=git(repo,'ls-tree','-r','-z',commit).split(b'\0')
    with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED,allowZip64=True) as dest:
        dest.comment=('PaperEdge '+commit).encode()
        for row in rows:
            if not row:continue
            head,path=row.split(b'\t',1)
            mode,kind,oid=head.decode('ascii').split()
            name=path.decode('utf-8')
            if (kind!='blob' or mode not in ('100644','100755') or '\\' in name or ':' in name or
                    any(ord(c)<32 for c in name) or any(x.lower() in ('','.','..','.git') for x in name.split('/'))):
                raise ValueError('Unsupported link, submodule or unsafe filename. No backup published.')
            dest.writestr(name,git(repo,'cat-file','blob',oid))
    with zipfile.ZipFile(output) as check:
        if not check.namelist() or check.testzip() is not None:
            raise ValueError('Empty or invalid ZIP. Previous snapshot left intact.')

def update(repo,dest,commit):
    snapshots=dest/'versions'
    snapshots.mkdir(exist_ok=True,mode=0o700)
    latest=dest/'latest.zip'
    if latest.is_symlink() or snapshots.is_symlink():
        raise ValueError('Backup paths must not be symbolic links.')
    old=None
    if latest.exists():
        # Only replace an exact hard link to a published snapshot. Do not overwrite
        # a locally replaced working file.
        try:
            with zipfile.ZipFile(latest) as z:old=z.comment.decode()
        except Exception:raise ValueError('Move your local latest.zip out of the backup folder before retrying.')
        if not re.fullmatch('PaperEdge [0-9a-f]{40,64}',old) or not any(
                not v.is_symlink() and v.samefile(latest) for v in snapshots.glob('*.zip')):
            raise ValueError('Unrecognized latest.zip. Refusing to replace it.')
        if old=='PaperEdge '+commit:return False
    timestamp=datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    final=snapshots/(timestamp+'.zip')
    with tempfile.TemporaryDirectory(dir=dest) as td:
        tmp=Path(td)/'pending.zip'
        archive(repo,commit,tmp)
        tmp.chmod(0o400)
        os.link(tmp,final)
        os.replace(tmp,latest)
    return final

def run(raw,base,minutes):
    url,host,project=remote_url(raw)
    dest=base/(host+'-'+project)
    dest.mkdir(parents=True,mode=0o700,exist_ok=True)
    if dest.is_symlink():raise ValueError('Use a regular backup folder.')
    repo=dest/'objects.git'
    if repo.is_symlink():raise ValueError('Invalid snapshot storage path.')
    with open(dest/'.lock','a') as lock:
        fcntl.flock(lock,fcntl.LOCK_EX|fcntl.LOCK_NB)
        if not repo.exists():
            subprocess.run(['git','init','--bare','--quiet',str(repo)],check=True)
        first=True
        while True:
            git(repo,'fetch','--no-tags','--no-recurse-submodules','--quiet',url,'HEAD',interactive=first)
            commit=git(repo,'rev-parse','--verify','FETCH_HEAD^{commit}').decode().strip()
            if not re.fullmatch('[0-9a-f]{40,64}',commit):raise ValueError('Invalid Git revision.')
            git(repo,'update-ref','refs/paperedge/snapshots/'+commit,commit)
            result=update(repo,dest,commit)
            print(datetime.datetime.now().strftime('%Y-%m-%d %H:%M'),'Saved' if result else 'Unchanged',dest/'latest.zip',flush=True)
            first=False
            if not minutes:return
            time.sleep(minutes*60)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('url',help='HTTPS clone URL supplied by the project Git integration')
    parser.add_argument('--out',type=Path,default=Path.home()/'PaperEdge Backups',help='dedicated local backup parent')
    parser.add_argument('--watch',type=int,metavar='MINUTES',help='repeat while this command stays open (minimum 15)')
    args=parser.parse_args()
    if args.watch is not None and args.watch<15:parser.error('Choose at least 15 minutes for background checks.')
    os.umask(0o077)
    try:run(args.url,args.out.expanduser().absolute(),args.watch)
    except KeyboardInterrupt:print('Stopped.')
    except (OSError,ValueError,RuntimeError,subprocess.SubprocessError) as e:
        print('Stopped:',str(e) if not isinstance(e,subprocess.SubprocessError) else 'Git failed or timed out.',file=sys.stderr)
        sys.exit(1)
