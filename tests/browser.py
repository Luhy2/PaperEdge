import tempfile, subprocess,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
s=(root/'index.html').read_text()
test="""
<script>
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
try{
 const sh=document.querySelector('#paper-demo').shadowRoot;
 const f=id=>sh.getElementById(id), all=k=>Array.from(sh.querySelectorAll(k)),check=(b,m)=>{if(!b)throw Error(m)};
 const put=q=>{f('q').value=q;f('q').dispatchEvent(new Event('input'))};
 await wait(740);
 check(all('.msg').length===4,'two rounds');
 check(all('.divider').map(e=>e.textContent).join()=='独立意见,交叉讨论','order');
 check(f('feed').scrollWidth<=f('feed').clientWidth+1,'width');
 check(f('box').getBoundingClientRect().bottom<=innerHeight,'offscreen');
 const initial=all('details p')[0].textContent;
 document.getElementById('draft').textContent='Another paragraph';
 all('#people input')[1].click();
 put('再问一次');f('send').click();await wait(340);
 check(all('.msg').length===5,'one member');
 check(all('details p')[0].textContent===initial,'snapshot');
 check(all('details p')[1].textContent==='Another paragraph','updated paragraph');
 put('Fig. 3(c) 呢？');await wait(370);
 check(f('scope').querySelector('img'),'figure preview');
 f('send').click();await wait(340);
 check(all('#feed details img').length===1,'sent crop');
 put('图 99 呢');await wait(350);f('send').click();await wait(100);
 check(all('.msg').length===6&&f('scope').textContent.includes('只有'),'unavailable image');
 f('fold').click();check(f('box').classList.contains('mini'),'minimize');
 f('bubble').click();check(!f('box').classList.contains('mini'),'expand');
 put('公式预览');f('send').click();await wait(340);
 const target=all('#feed .mathSrc').at(-1);check(target,'inline formula');
 target.dispatchEvent(new Event('pointerenter'));
 check(!!sh.querySelector('.mathFloat math')&&!f('formula-preview').hidden,'local math renderer');
 target.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,composed:true}));
 check(f('formula-preview').hidden,'dismiss');
 f('pastBtn').click();await wait(25);
 check(!f('journal').hidden&&all('.record').length===1,'grouped history');
 f('fresh').click();await wait(20);
 check(all('.msg').length===0,'new discussion');
 f('pastBtn').click();await wait(25);all('.record .load')[0].click();await wait(25);
 check(all('.msg').length===7&&all('.mathSrc').length>0,'restored math and replies');
 f('pastBtn').click();await wait(20);
 f('clearAll').click();f('clearAll').click();await wait(20);
 check(all('.record').length===0,'clear history');
 f('remember').click();await wait(20);f('closePast').click();await wait(20);
 put('unsaved');f('send').click();await wait(340);f('pastBtn').click();await wait(30);
 check(all('.record').length===0,'private mode');
 document.title='PASS '+window.innerWidth;
}catch(e){document.title='FAIL '+e.message}
})();
</script>
"""
for app,sz in [('Google Chrome','1280,850'),('Microsoft Edge','1090,780'),('Google Chrome','440,700')]:
 with tempfile.TemporaryDirectory(prefix='room-check-') as td:
  d=Path(td);p=d/'check.html';p.write_text(s.replace('</html>',test+'</html>'))
  args=[f'/Applications/{app}.app/Contents/MacOS/{app}','--headless','--disable-features=msEdgeFirstRunExperience,msEdgeOnboarding,msEdgeWelcomePage,msEdgeNewTabPageExperience','--disable-gpu','--disable-background-networking','--disable-sync','--disable-extensions','--no-first-run','--no-default-browser-check','--user-data-dir='+str(d/sz),'--window-size='+sz,'--virtual-time-budget=4400','--dump-dom']
  if len(sys.argv)>1 and sz.startswith('1280'):args.append('--screenshot='+sys.argv[1])
  res=subprocess.run(args+[p.as_uri()],timeout=42,capture_output=True,text=True)
  t=res.stdout.split('<title>')[-1].split('</title>')[0][:110]
  print(app,res.returncode,t,res.stderr[-180:] if 'PASS' not in t else '',flush=True)
  assert res.returncode==0 and 'PASS' in t
