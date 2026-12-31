"""Test the public material pipeline with synthetic input only."""
import base64
from pathlib import Path
import io,json,subprocess,sys,tempfile,zipfile,struct
from unittest.mock import patch
from pdf_fixture import sample
root=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(root))
import paper,backup,bridge,install

def compressed(items):
    blob=io.BytesIO()
    with zipfile.ZipFile(blob,'w',zipfile.ZIP_DEFLATED) as z:
        for path,content in items.items():z.writestr(path,content)
    return base64.b64encode(blob.getvalue()).decode()

def host(m):
    msg=json.dumps(m).encode()
    p=subprocess.run([sys.executable,'-B',str(root/'bridge.py'),'chrome-extension://'+install.extension_id()+'/'],
                     input=struct.pack('=I',len(msg))+msg,capture_output=True,check=True)
    assert len(p.stdout)-4==struct.unpack('=I',p.stdout[:4])[0]
    return json.loads(p.stdout[4:])

main=r'''\documentclass{article}
\includeonly{tail}
\begin{document}
Start % this comment is private
\input{sections/intro}
\import{methods/}{results.tex}
\include{draft}
\include{tail}
\end{document}
This part is not included.
'''
files={'src/main.tex':main,'src/sections/intro.tex':r'INTRO \input{detail} 50\% and \verb|\input{draft}|',
    'src/sections/detail.tex':'DETAIL','src/methods/results.tex':'RESULTS',
    'src/tail.tex':'TAIL','src/draft.tex':'NOT_INCLUDED','src/old.tex':'SECRET',
    'src/img.png':b'1234','src/references.bib':'@book{example}'}
r=host(dict(op='paper',archive=compressed(files)))
assert r['main']=='src/main.tex' and len(r['used'])==5 and not r['warnings'],r
txt=r['text']
assert txt.index('INTRO')<txt.index('DETAIL')<txt.index('RESULTS')<txt.rindex('TAIL')
assert not any(t in txt for t in ('NOT_INCLUDED','SECRET','@book','private','This part'))
assert r'50\%' in txt
assert host(dict(op='paper',archive=compressed({'../escape.tex':main}))).get('error')
assert host(dict(op='paper',archive=compressed({'x.tex':r'\input{x}'}))).get('error')
assert host(dict(op='paper',archive=compressed({'main.tex':'A'*180001}))).get('error')
assert host(dict(op='paper',files=[dict(name='m.tex',text=r'\documentclass{article} \input{absent}')]))['warnings']
assert host(dict(op='paper',files=[dict(name='m.tex',text='A'*75000)]))['length']==75000
xml=b'<w:document xmlns:w="urn:w"><w:body><w:p><w:r><w:t>Proof sample</w:t></w:r></w:p></w:body></w:document>'
doc=host(dict(op='attachment',format='docx',data=compressed({'word/document.xml':xml})))
pdf=host(dict(op='attachment',format='pdf',data=base64.b64encode(sample()).decode()))
assert doc['text']=='Proof sample' and 'Second' in pdf['text']
payload=dict(q='What changed?',manuscript={'text':txt+'x'*74000},attachments=[doc,pdf])
for id in ['agy','cx']:
    prompt=bridge.instructions(dict(payload,id=id))
    assert 'Proof sample' in prompt and 'Second' in prompt and 'DETAIL' in prompt
print('PASS multi-file order, exclusions, missing/unsafe/long input, native ZIP, DOCX, PDF and prompt')
for invalid in ['http://invalid/abc','https://git:bad@example.org/'+'0'*24,'https://example.org/'+'0'*24+'?secret=X','file:///tmp/remote']:
    try:backup.remote_url(invalid)
    except ValueError:pass
    else:raise AssertionError(invalid)
with tempfile.TemporaryDirectory() as td:
 d=Path(td);src=d/'fixture';src.mkdir()
 def git(*args):return subprocess.check_output(['git','-C',str(src),'-c','user.name=Example','-c','user.email=test@example.invalid',*args])
 git('init','-q','-b','main')
 for f,content in files.items():
    p=src/f;p.parent.mkdir(exist_ok=True,parents=True);p.write_bytes(content if isinstance(content,bytes) else content.encode())
 def commit():
    git('add','.');git('commit','-qm','test')
 commit();before=git('rev-parse','HEAD')
 run=backup.git
 def local(repo,*args,**kw):
    if args[0]=='fetch':
        assert args[-1]=='HEAD'
        subprocess.run(['git','--git-dir='+str(repo),'fetch','-q','--no-tags',str(src),'HEAD'],check=True)
        return b''
    return run(repo,*args,**kw)
 with patch.object(backup,'git',local):
    def sync():backup.run('https://git.overleaf.com/'+'a'*24,d/'mirror',None)
    sync();sync()
    work=next((d/'mirror').iterdir());latest=work/'latest.zip'
    assert len(list((work/'versions').glob('*.zip')))==1
    with zipfile.ZipFile(latest) as z:assert set(z.namelist())==set(files)
    assert git('rev-parse','HEAD')==before
    (src/'src/tail.tex').write_text('TAIL revision');commit();sync()
    assert len(list((work/'versions').glob('*.zip')))==2
    with zipfile.ZipFile(latest) as z: assert z.read('src/tail.tex')==b'TAIL revision'
    latest.unlink();latest.write_bytes(b'local changes')
    try:sync()
    except ValueError:pass
    else:raise AssertionError()
    assert latest.read_bytes()==b'local changes'
print('PASS read-only snapshots, unchanged fetch, changed fetch and local replacement protection')
