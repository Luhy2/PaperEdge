"""Exercise the installed-mode UI with synthetic editor and local, stubbed transports."""
from pathlib import Path
from tempfile import TemporaryDirectory
import subprocess,json
base=Path(__file__).resolve().parents[1]/'extension'
js=(base/'panel.js').read_text().replace("mode:demo?'open':'closed'","mode:'open'").replace("return demo||e.isTrusted","return true")
js=js.replace('paperProject(location.href)',"'https://www.overleaf.com/project/123456789012345678901234'")
html="""<title>Pending</title><div>Simulated editor</div>
<script>
const requests=[];let fail=false,listener;
const chrome={runtime:{id:'test',getManifest:()=>({content_scripts:[{matches:[location.origin+location.pathname+'*']}]}),onMessage:{addListener:f=>{listener=f}},sendMessage:async m=>{
 if(m.op==='check')return {cx:true,agy:true,deepseek:true,dsh:true,wbcn:true,wbglobal:true,qodercn:true};
 if(m.op==='paper'){
   const file=m.files[0];return {main:file.name,roots:[file.name],used:[file.name],text:file.text,length:file.text.length,warnings:[]}
 }

 if(m.op==='models')return {cx:[{name:'Test 1',model:'test-1',default:'medium',choices:{medium:'test-1',high:'test-1'}}],
 agy:[{name:'Test 2',model:'test-2',default:'low',choices:{high:'test-2-high',low:'test-2-low'}}]};
 if(m.op==='review'){
 requests.push(m);
 if(fail&&m.id==='cx')return{error:'incomplete'};
 if(m.id==='agy')await new Promise(r=>setTimeout(r,90));
 return {text:m.id+(m.own?' reviewed':' first')}
 }
}}};
Object.defineProperty(globalThis.chrome,"runtime",{value:chrome.runtime});
const saved={};
Object.defineProperty(globalThis.chrome,'storage',{value:{local:{get:async()=>saved,set:async v=>Object.assign(saved,v)}}});
"""+js+"""
const pause=t=>new Promise(r=>setTimeout(r,t));
(async()=>{
 try{
 const verify=(v,why)=>{if(!v)throw Error(why)};
 const sh=[...document.documentElement.children].find(e=>e.shadowRoot).shadowRoot;
 const $=i=>sh.getElementById(i),submit=()=>{$('q').value='Test';$('q').dispatchEvent(new Event('input'));$('send').click()};
 const choose=selection=>listener({selection,project:'https://www.overleaf.com/project/123456789012345678901234'});
 choose('Public sample paragraph');await pause(30);
 verify($('scope').textContent.includes('Public sample'),'empty preview');
 verify($('route').textContent==='单独询问'&&sh.querySelectorAll('#people input:checked').length===1,'default single');
 verify($('fullButton').textContent==='材料'&&!$('chips').children.length,'optional sources');
 sh.querySelectorAll('#people input')[1].click();
 verify($('route').textContent.startsWith('独立 → 交叉')&&$('route').title.includes('4 次'),'paired discussion');
 submit();await pause(40);
 verify(requests.length===2,'early cross');
 verify(requests.every(a=>!Object.keys(a.peers).length&&!a.own),'mixing');
 choose('edited while waiting');await pause(200);
 verify(requests.length===4&&requests.every(a=>a.context==='Public sample paragraph'),'text changed');
 const cross=requests.slice(2);
 verify(cross[0].own==='cx first'&&cross[0].peers.agy==='agy first'&&cross[1].own==='agy first'&&cross[1].peers.cx==='cx first','peers');
 fail=true;submit();await pause(190);
 verify(requests.length===6&&$('feed').textContent.includes('跳过交叉'),'partial results');
 verify(requests[4].history[0].answer==='cx first'&&!JSON.stringify(requests[4].history).includes('agy'),'history leaked');
 fail=false;choose('edited');sh.querySelectorAll('#people input')[1].click();submit();await pause(20);
 verify(requests.length===7&&requests[6].context==='edited','selection or single');
 $('gear').click();await pause(40);
 verify(!$('settings').hidden&&$('cxModel').options.length===2,'settings');
 for (const [agent,name] of [['cx','test-1'],['agy','test-2']]){
    const sel=$(agent+'Model');sel.value=name;sel.dispatchEvent(new Event('change'));
    $(agent+'Effort').value='high';
 }
 $('extent').value='exact';$('length').value='long';$('timeout').value='300';$('lang').value='en';$('save').click();await pause(20);
 verify(saved.options.timeout===300&&saved.options.lang==='en'&&saved.options.length==='long','storage');
 choose('edited');sh.querySelectorAll('#people input')[1].click();submit();await pause(240);
 verify(requests.length===11&&requests.slice(7).every(m=>m.options.effort==='high'&&m.options.model===(m.id==='cx'?'test-1':'test-2-high')&&m.context==='edited'),'options for both rounds');
 const before=requests.length;
 let localText='MANUSCRIPT-ONLY-001';
 const makeFile=(arr,name)=>({name,size:arr[0].length,arrayBuffer:async()=>new TextEncoder().encode(arr[0]).buffer});
 const f={name:'main.tex',getFile:async()=>makeFile([localText],'main.tex')};
 window.showOpenFilePicker=async()=>[f];
 $('fullButton').click();$('filePaper').click();await pause(45);
 verify($('assembly').textContent.includes('MANUSCRIPT-ONLY-001'),'paper preview');
 $('assembly').querySelector('.primary').click();await pause(30);
 verify($('fullButton').classList.contains('linked')&&$('fullButton').textContent==='全文 ✓','linked');
 window.showOpenFilePicker=async()=>[makeFile(['PRIVATE-ONE'],'notes.txt'),makeFile(['PRIVATE-TWO'],'notes2.md')];
 $('attach').click();await pause(50);
 verify($('files').querySelectorAll('.file').length===2,'attached docs '+$('materialError').textContent+' '+$('files').textContent);
 $('files').querySelector('button').click();$('doneMat').click();await pause(40);
 verify($('chips').textContent.includes('notes2.md'),'removed one');
 submit();await pause(235);
 verify(requests.length===before+4&&requests.slice(-4).every(m=>m.manuscript.text===localText&&m.attachments.length===1&&m.attachments[0].text==='PRIVATE-TWO'),'same materials for four calls');
 verify(!JSON.stringify(saved).includes('PRIVATE-')&&!JSON.stringify(saved).includes('MANUSCRIPT-ONLY-'),'no attachment history');
 localText='MANUSCRIPT-ONLY-002';
 submit();await pause(50);
 verify(requests.length===before+4&&$('scope').textContent.includes('更新'),'pause after revision');
 submit();await pause(240);
 verify(requests.length===before+8&&requests.slice(-4).every(m=>m.manuscript.text===localText&&m.attachments.length===0),'revision and one-time attachment');
 $('fullButton').click();$('assembly').querySelectorAll('button')[2].click();$('doneMat').click();await pause(30);
 verify(!$('fullButton').classList.contains('linked')&&$('fullButton').textContent==='材料','unlink');
 const start=requests.length;
 const agentBox=id=>sh.querySelector('#people input[value="'+id+'"]');
 verify(agentBox('deepseek').parentElement.hidden,'compact extra agents');
 $('moreAgents').click();
 verify(!agentBox('deepseek').parentElement.hidden,'toggle agent list');
 for(const id of ['deepseek','wbcn','wbglobal','qodercn','dsh'])agentBox(id).click();
 $('gear').click();await pause(25);
 $('extraSettings').open=true;
 $('deepseekModel').value='deepseek-flash';$('deepseekEffort').value='high';
 $('wbcnModel').value='cn-model';$('wbglobalModel').value='global-model';
 $('qodercnModel').value='auto';$('qodercnEffort').value='low';
 $('save').click();await pause(40);
 verify(saved.options.wbcn.model==='cn-model'&&saved.options.wbglobal.model==='global-model','workbuddy account models');
 verify($('route').title.includes('14 次'),'counts for seven');
 submit();await pause(45);
 verify(requests.length===start+7&&requests.slice(start).every(a=>!Object.keys(a.peers).length&&!a.own),'first seven separate');
 await pause(240);
 const all=requests.slice(start+7);
 verify(all.length===7&&all.every(a=>Object.keys(a.peers).length===6&&!a.peers[a.id]&&a.own===a.id+' first'),'seven-way peer exchange');
 verify(all.find(a=>a.id==='deepseek').options.effort==='high'&&all.find(a=>a.id==='qodercn').options.effort==='low','extra options');
 $('moreAgents').click();
 for(const id of ['cx','agy','deepseek','wbcn','wbglobal','dsh'])agentBox(id).click();
 submit();await pause(70);
 verify(requests.length===start+15&&requests.at(-1).id==='qodercn'&&requests.at(-1).options.model==='auto','single alternative');
 $('moreAgents').click();
 agentBox('dsh').click();
 window.showOpenFilePicker=async()=>[new File(['abc'],'fixture.png',{type:'image/png'})];
 $('attach').click();await pause(75);$('doneMat').click();await pause(30);
 submit();await pause(100);
 verify(requests.length===start+15&&$('scope').textContent.includes('本轮尚未发送'),'image preflight blocked before sending');
 $('chips').querySelector('button').click();agentBox('dsh').click();
 chrome.runtime.connect=()=>{
   let recv;return {onMessage:{addListener:f=>recv=f},onDisconnect:{addListener:f=>{}},postMessage:()=>recv({delta:'streamOK'}),disconnect:()=>{}}
 };
 submit();await pause(50);verify($('feed').textContent.includes('streamOK'),'delta');$('stop').click();await pause(50);
 verify($('feed').textContent.includes('已停止')&&!$('q').readOnly,'stop');
 document.title='PASS';
 }catch(e){document.title='FAIL '+e.message}
})();
</script>"""
with TemporaryDirectory() as td:
 p=Path(td)/'check.html';p.write_text(html)
 r=subprocess.run(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless','--user-data-dir='+td+'/tmp','--disable-background-networking','--disable-sync','--no-first-run','--disable-extensions','--disable-gpu','--virtual-time-budget=4000','--dump-dom',p.as_uri()],capture_output=True,text=True,timeout=25)
 title=r.stdout.split('<title>')[-1].split('</title>')[0]
 print(title[:180])
 assert title=='PASS'
