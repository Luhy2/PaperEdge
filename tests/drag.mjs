import {spawn} from 'node:child_process';
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs';
import os from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
const prof=mkdtempSync(join(os.tmpdir(),'paperedge-drag-'));
const app=process.argv[2]||'Google Chrome';
const b=spawn('/Applications/'+app+'.app/Contents/MacOS/'+app,['--user-data-dir='+prof,'--remote-debugging-pipe','--no-first-run','--no-default-browser-check','--headless','--disable-background-networking','--disable-extensions','--disable-sync','--disable-gpu','--window-size=1280,866','about:blank'],{stdio:['ignore','ignore','ignore','pipe','pipe']});
const requests=new Map();let count=0,pending='';
b.stdio[4].setEncoding('utf8');
b.stdio[4].on('data',d=>{
 pending+=d;const parts=pending.split('\0');pending=parts.pop();
 for(const p of parts){let msg=JSON.parse(p);if(requests.has(msg.id)){requests.get(msg.id)(msg);requests.delete(msg.id)}}
});
const call=(method,params={},sessionId)=>new Promise((resolve,reject)=>{
 const id=++count;const tid=setTimeout(()=>reject(Error('timed out '+method)),30000);
 requests.set(id,m=>{clearTimeout(tid);m.error?reject(Error(m.error.message)):resolve(m.result)});
 b.stdio[3].write(JSON.stringify({method,params,sessionId,id})+'\0')
});
try{
 const {targetId}=await call('Target.createTarget',{url:'about:blank'});
 const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true});
 const go=(m,p)=>call(m,p,sessionId);
 const ev=async expr=>{const v=await go('Runtime.evaluate',{expression:expr,returnByValue:true,awaitPromise:true});if(v.exceptionDetails)throw Error(v.exceptionDetails.exception.description);return v.result.value};
 const wait=n=>new Promise(r=>setTimeout(r,n));
 await go('Page.navigate',{url:new URL('../index.html',import.meta.url).href});
 const setup=async()=>{
  for(let n=0;n<50&&!await ev("document.getElementById('paper-demo')!=null");++n)await wait(100);
  await ev("var sh=document.querySelector('#paper-demo').shadowRoot;var s=k=>sh.querySelector(k);Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.copied=t}}});true")
 };
 await setup();await wait(740);
 const rect=async k=>ev("s('"+k+"').getBoundingClientRect().toJSON()");
 const mouse=(type,x,y)=>go('Input.dispatchMouseEvent',{type,x,y,button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1});
 const move=async(k,dx=0,dy=0)=>{
  const r=await rect(k),x=r.x+Math.min(35,r.width/2),y=r.y+r.height/2;
  await mouse('mousePressed',x,y);if(dx||dy)await mouse('mouseMoved',x+dx,y+dy);await mouse('mouseReleased',x+dx,y+dy);await wait(70)
 };
 if(process.argv[3])writeFileSync(process.argv[3],Buffer.from((await go('Page.captureScreenshot')).data,'base64'));
 await move('button.copy');assert.equal(await ev('window.copied'),await ev("s('.snippet code').textContent"));
 const r=await rect('#box');await move('header',-720,-120);const after=await rect('#box');
 assert(Math.abs(after.x-r.x+720)<2&&Math.abs(after.y-r.y+120)<2);
 await move('#fold');assert.equal((await rect('#box')).width,86);
 const mini=await rect('#box');await move('#bubble',-70,-85);const moved=await rect('#box');
 assert(moved.width===86&&Math.abs(moved.x-mini.x+70)<2);
 await move('#bubble');const expanded=await rect('#box');assert(expanded.width>300&&expanded.x<after.x);
 await go('Page.reload');await wait(600);await setup();const reloaded=await rect('#box');
 assert(Math.abs(reloaded.x-expanded.x)<2&&Math.abs(reloaded.y-expanded.y)<2);
 console.log(app,'PASS • copy payload, header drag, minimize, drag without click, reopen, reload',reloaded.x,reloaded.y);
}finally{
 const exit=new Promise(r=>b.once('exit',r));
 try{await call('Browser.close')}catch{b.kill()}
 await exit;rmSync(prof,{recursive:true,force:true,maxRetries:5})
}
