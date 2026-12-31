(() => {
'use strict';
const demo=location.protocol==='file:'&&!!document.currentScript?.hasAttribute('data-demo');
/*SITES*/
const project=paperProject(location.href);
if(!demo&&(!globalThis.chrome?.runtime?.id||!project))return;
function ensureProject(){
  if(!demo&&paperProject(location.href)!==project)throw Error('项目已切换，请刷新页面。')
}
const root=document.createElement('div');
const sh=root.attachShadow({mode:demo?'open':'closed'});
sh.innerHTML=`<style>/*STYLE*//*ACCENT*//*EXTRACSS*/</style>
<section id="box" aria-label="论文讨论" class="mini">
<button id="bubble" title="点击打开，按住拖动" class="row"><img alt="" src="data:image/png;base64,PAPER_ICON_DATA">讨论</button>
<div id="panelContent"><header class="row" title="拖动标题栏移动，拖动边缘或四角调整大小"><svg class="grip" width="12" height="18" viewBox="0 0 12 18" fill="currentColor" aria-hidden="true"><circle cx="3" cy="4" r="1.25"/><circle cx="9" cy="4" r="1.25"/><circle cx="3" cy="9" r="1.25"/><circle cx="9" cy="9" r="1.25"/><circle cx="3" cy="14" r="1.25"/><circle cx="9" cy="14" r="1.25"/></svg><img class="brand" alt="" src="data:image/png;base64,PAPER_ICON_DATA"><strong>纸边</strong><span id="mark" hidden>预设演示</span><span id="route"></span><button hidden id="stop" title="停止当前回答">停止</button><button id="pastBtn" title="项目历史与新对话" aria-label="历史记录" aria-expanded="false"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11a9 9 0 1 1 2.4 7.2M3 5v6h6M12 7v5l3 2"/></svg></button><button id="gear" title="模型与设置" aria-label="模型与设置" aria-expanded="false"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></svg></button><button id="fold" aria-label="收起" title="收起">−</button></header><!--SETTINGS--><!--HISTORY--><!--MATERIALS-->
<div id="feed" role="log" aria-live="polite"></div>
<div id="bottom"><div id="peopleRow"><div id="people" role="group" aria-label="勾一位单独询问，多选先独立回答再交叉讨论"></div><button id="moreAgents" title="更多 Agent，接入方法见模型与设置" aria-controls="people" aria-expanded="false">更多</button><button id="fullButton" title="按图号查 PDF、管理附件或关联全文">材料</button></div><div id="chips"></div><div id="scope"></div>
<div id="composer"><button id="attach" type="button" aria-label="添加本次附件" title="添加本次附件">＋</button><textarea id="q" rows="1" maxlength="8000" placeholder="问这一段，或粘贴内容…" aria-label="提问" spellcheck="false"></textarea><button id="send" disabled title="发送 · Enter" aria-label="发送"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M10 16V4m-6 6 6-6 6 6"/></svg></button></div></div></div></section>`;
document.documentElement.append(root);
const $=id=>sh.getElementById(id),box=$('box'),feed=$('feed'),input=$('q');
const labels={cx:'Codex',agy:'Antigravity'};
let preview=null,ready={},busy=false,history=[],cachedPDF=null,figRequest=null,notice='',pendingImage=null;
function el(parent,tag,cls,text){
 const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;parent.append(e);return e
}
const askHost=async msg=>{
 ensureProject();const res=await chrome.runtime.sendMessage({...msg,project});
 if(!res||res.error)throw Error(res?.error||'请重新加载网页后再试');return res
};
/*AGENTS*/
/*PREFERENCES*/
/*MATCH*/
/*ATTACHMENTS*/
/*FLOATING*/
/*SNIPPETS*/
/*MATH*/
/*MATERIALS*/
$('watchTex').hidden=demo;
$('watchTex').onclick=async e=>{
 if(!trusted(e))return;
 const fs=await chooseFiles('.tex',false);
 if(fs?.length){await choose(fs[0]);showMaterials(false)}
};
/*RECORDS*/
if(!demo)chrome.runtime.onMessage.addListener(m=>{
 if(paperProject(location.href)!==project)return;
 if(m.toggle)toggle();
 if(!busy&&mat.hidden&&m.selection&&m.project===project){
   if(box.classList.contains('mini'))toggle();
   selected=m.selection; notice='';readScope();input.focus({preventScroll:true});
 }
});
const team=()=>[...$('people').querySelectorAll('input:checked')].map(c=>c.value);
function refresh(){
 syncControls();
 $('pastBtn').disabled=busy;$('gear').disabled=busy;$('attach').disabled=busy; $('stop').hidden=true;
 const n=team().length;$('route').textContent=busy?'正在准备…':n>1?'独立 → 交叉 · '+(2*n)+' 次':n?'单独询问':'选择参与者';
 $('route').title=n>1?n+' 位分别回答，再互看所有首轮意见，各回应一次。完整讨论共 '+(2*n)+' 次调用。':n?'仅向勾选的 Agent 提问一次。':'';
 $('send').disabled=busy||!n||!input.value.trim();
 fitQuestion();
 updateAgents()
}
function renderTeam(){
 const selected=team(),first=!$('people').children.length;$('people').replaceChildren();
 const basic=el($('people'),'div','primaryAgents'),extra=el($('people'),'div','otherAgents');
 for(const id of Object.keys(labels)){
  if(demo&&extraAgents[id])continue;

  const l=el(extraAgents[id]?extra:basic,'label'),c=el(l,'input');c.type='checkbox';c.value=id;
  c.checked=!!ready[id]&&(first?id==='cx'||(demo&&id==='agy'):selected.includes(id));
  if(!ready[id])l.title=extraAgents[id]?.hint||(id==='agy'?'需要官方 agy CLI':'本机尚未连接');
  if(ready[id])l.title=modelTitle(id);l.append(labels[id]);c.onchange=refresh
 }
 if(first&&!team().length){const c=[...$('people').querySelectorAll('input')].find(c=>ready[c.value]);if(c)c.checked=true}
 refresh()
}
async function connect(){
 await loaded;await initHistory();
 try{ready=await askHost({op:'check'});notice='';if(!Object.values(ready).some(Boolean))notice='未找到可用的本机 Agent'}
 catch(e){ready={};notice=e.message}
 renderTeam();scope();readScope()
}
function details(target,title,text,image){
 const d=el(target,'details');el(d,'summary','',title);
 if(image){const im=el(d,'img');im.src=image;im.alt='本轮图片'}
 if(text)el(d,'p','',text);return d
}
function editingSource(){
 return /latex|插入|排版|改写|修改|图注|图题|插图|引用|排成|代码|源码|宽度|图片格式|缩放|图宽|字号|caption|includegraphics|label|\\ref|resize|insert|reference/i.test(input.value)
}
function figNum(){
 const a=[...input.value.matchAll(/(?:\bfig(?:ure)?\.?|图)\s*([1-9]\d{0,2})(?!\d)/gi)].map(m=>+m[1]);
 return new Set(a).size>1?-1:a[0]||0
}
async function readScope(){
 if(demo||busy||notice||figNum()||pendingImage)return;
 try{preview=await localExcerpt();if(!busy)scope()}catch{preview=null;notice='本地文件已变更，请重新选择。';scope()}
}
input.onfocus=()=>{if(!demo&&!busy)readScope()};
function scope(){
 const s=$('scope');s.replaceChildren();
 if(notice){el(s,'span','warn',notice);return}
 if(pendingImage){details(s,'已粘贴图片 · 点开预览','',pendingImage);const b=el(s,'button','','移除');b.onclick=()=>{pendingImage=null;queueFigure()};return}
 const num=figNum();
 if(num<0){s.textContent='一次讨论一张图，请保留一个图号';return}
 if(!num){
  if(!demo&&preview?.text)details(s,preview.kind+' · '+preview.text.replace(/\s+/g,' ').slice(0,23)+'…',preview.text);
  if(!demo&&!linked&&!extras.length&&!feed.children.length&&!preview?.text&&!selected&&!texFile&&!cachedPDF)s.textContent='选中文字后右键，选择「用纸边讨论所选文字」。';
  if(!demo)attachmentControls(s);
  return
 }
 if(figRequest?.num!==num||!figRequest.done){s.textContent='正在定位 Fig. '+num+'…';return}
 if(figRequest.error){
  if(!demo&&(editingSource()||extras.some(a=>a.image))){
   el(s,'span','warn','未定位图号，仅按手动提供的材料讨论。');
   return
  }
  el(s,'span','warn',figRequest.error+' ');
  if(!demo)attachmentControls(s);
  return
 }
 const a=figRequest.result;
 details(s,'Fig. '+num+' · '+a.source+(a.figureSource&&prefs.expand?' · 含插图源码':'')+' · 预览',
   [a.caption,prefs.expand&&a.figureSource,selected].filter(Boolean).join('\n\n'),a.image);
 if(!demo)attachmentControls(s);
}
function fileURL(blob){
 return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(Error('读取失败'));r.readAsDataURL(blob)})
}
async function extract(num){
 if(demo){
  if(num!==3)throw Error('演示稿只有 Fig. 3');
  return {caption:'Fig. 3 · 示意曲线，无实验数据',source:'示例稿',image:document.getElementById('chart').src}
 }
 if(!attachmentPdf())throw Error('点「材料 → 按图号查 PDF」，或直接粘贴截图。');
 const blob=await current(attachmentPdf());
 if(blob.size>22*1024*1024)throw Error('PDF 超过 22 MB，可粘贴图片。');
 if(!(await blob.slice(0,5).text()).startsWith('%PDF-'))throw Error('请先编译。');
 const a=await askHost({op:'figure',num,pdf:(await fileURL(blob)).split(',')[1]});
 a.source='PDF 第 '+a.page+' 页';
 if(prefs.expand&&texFile)a.figureSource=matchCaption(await texText(),a.caption);
 return a
}
let timer=0;
function queueFigure(force=false){
 notice='';const num=figNum();
 if(!num||num<0||pendingImage){figRequest=null;clearTimeout(timer);scope();return}
 if(force||num!==figRequest?.num){
  clearTimeout(timer);const req=figRequest={num,done:false};
  timer=setTimeout(()=>locate(req),300)
 }
 scope()
}
function locate(req){
 if(!req.promise)req.promise=extract(req.num).then(a=>req.result=a,e=>{req.error=e.message||'读图失败，请粘贴图片。'}).finally(()=>{req.done=true;if(req===figRequest)scope()});
 return req.promise
}
function answer(id){
 const m=el(feed,'div','msg '+id),bar=el(m,'div','row');
 el(bar,'span','badge',extraAgents[id]?.badge||(id==='cx'?'C':'A'));el(bar,'span','',labels[id]);
 const badge=el(bar,'small','',modelTitle(id));
 return {row:el(m,'div','body','正在等待…'),badge}
}
function follow(){feed.scrollTop=feed.scrollHeight}
function fake(id,q,peers){
 const cross=Object.keys(peers).length>0;
 const block=(title,src)=>'```latex '+title+'\n'+src+'\n```';
 const ref=String.raw`Figure~\ref{fig:profiles} compares the two radial profiles.`;
 if(/fig|图/i.test(q)){
   if(cross)return id==='cx'?'引用应使用图注后的标签。\n'+block('正文引用',ref):'建议图注说明曲线只作示意。\n'+block('图注',String.raw`\caption{Illustrative radial profiles of the reference and reduced models.}`);
   return id==='cx'?'将插图放在首次引用附近。示例文件名需换成你的实际路径。\n'+block('插图',String.raw`\begin{figure}[tbp]
  \centering
  \includegraphics[width=0.92\linewidth]{figures/profiles.pdf}
  \caption{Normalized radial profiles of the two models.}
  \label{fig:profiles}
\end{figure}`)+'\n在正文中引用这张图。\n'+block('正文引用',ref):'建议在正文中先说明比较对象。\n'+block('正文引用',ref)
 }
 if(/悬停|预览|hover/i.test(q))return String.raw`**方差** 的一种写法是 $\sigma^2=\frac{1}{N}\sum_{i=1}^{N}(x_i-\bar{x})^2$。将鼠标移到公式上即可预览。`;
 if(/公式|equation|eqref/i.test(q)){
  if(cross)return '使用同一标签，避免手写公式编号。';
  return id==='cx'?'定义误差，并在正文引用。\n'+block('公式',String.raw`\begin{equation}
  \varepsilon_T = \lvert T_{\mathrm{red}} - T_{\mathrm{ref}} \rvert
  \label{eq:temperature-error}
\end{equation}`)+'\n'+block('公式引用',String.raw`Equation~\eqref{eq:temperature-error} defines the temperature discrepancy.`):'若没有加载 amsmath，可使用普通引用。\n'+block('公式引用',String.raw`The error is defined in Eq.~(\ref{eq:temperature-error}).`)
 }
 if(cross)return id==='cx'?'同意分开写。要保留比较级，需给出两个模型在相同测站相对实验值的误差。':'我会保留“四个测站”。如果下文没有实验对比，就删掉我建议补的那一句。';
 return id==='cx'?'两个模型吻合，推不出哪个更接近实验。\n'+block('正文替换','The reduced model closely follows the reference model at the four stations examined.'):'“more accurately” 是和谁比？建议另写一句。\n'+block('正文补充','We assess agreement with the measurements separately.')
}
async function stage(ids,ctx,turn,prev={}){
 const cross=Object.keys(prev).length>0;
 $('route').textContent=cross?'交叉讨论中…':ids.length>1?'独立思考中…':'回答中…';
 if(ids.length>1)el(feed,'div','divider',cross?'交叉讨论':'独立意见');
 $('stop').hidden=demo||!chrome.runtime.connect;
 const out={};
 await Promise.all(ids.map(async id=>{
  const peers=Object.fromEntries(Object.entries(prev).filter(([k])=>k!==id));
  const ownHistory=history.filter(h=>h.answers[id]).slice(-2).map(h=>({question:h.q,answer:h.answers[id].slice(0,1600)}));
  const step={id,cross,text:'',meta:'',failed:false};turn.steps.push(step);
  const {row,badge}=answer(id),start=Date.now(),title=modelTitle(id);follow();
  let partial='';
  function setTime(){badge.textContent=title+' · '+Math.floor((Date.now()-start)/1000)+' 秒'}
  setTime();const ticker=setInterval(setTime,1000);
  function paint(s){
    const scroll=feed.scrollHeight-feed.scrollTop-feed.clientHeight<60;
    partial+=s;row.textContent=partial;if(scroll)follow()
  }
  try{
   ensureProject();const request={op:'review',project,id,...ctx,options:settingFor(id),history:ownHistory,own:prev[id]||'',peers};
   const result=demo?(await new Promise(r=>setTimeout(()=>r({text:fake(id,ctx.q,peers)}),300))):await runReview(request,paint);
   if(!result.text)throw Error('未收到答复');
   out[id]=step.text=result.text;renderReply(row,result.text)
   }catch(e){
   step.failed=true;row.classList.add('warn');step.text=row.textContent=(partial?partial+'\n（未完成）':'')+e.message
  }finally{clearInterval(ticker);setTime();step.meta=badge.textContent}
  if(feed.scrollHeight-feed.scrollTop-feed.clientHeight<row.offsetHeight+65)follow()
 }));return out
}
async function send(e){
 if(!trusted(e)||$('send').disabled||!config.hidden||!recordsPane.hidden||!mat.hidden)return;
 busy=true;input.readOnly=true;refresh();
 try{
  const q=input.value.trim(),ids=team(),num=pendingImage?0:figNum();
  notice='';
  if(num<0){scope();return}
  const manuscript=await checkDocument();
  const snap=demo?window.readExample():await localExcerpt();
  if(!demo&&!num&&!pendingImage&&snap.text&&preview?.text!==snap.text){
   preview=snap;
   notice='';
   input.focus({preventScroll:true});scope();
   el($('scope'),'span','warn',' 文字已更新，请确认后再次发送。');
   return
  }
  let img=pendingImage,caption='',source='',figureSource='',missing=false;
  if(num){
   if(!figRequest||figRequest.num!==num||figRequest.error)queueFigure(true);
   const req=figRequest;clearTimeout(timer);await locate(req);if(req.error){
    if(demo||(!editingSource()&&!extras.some(a=>a.image))){scope();return}
    missing=true;
   }else{
    img=req.result.image;caption=req.result.caption;source=req.result.source;
    if(!demo&&prefs.expand)figureSource=req.result.figureSource||'';
   }
  }
  const selection=img?(demo?'':selected):(snap.focus||'');
  const context=img?(figureSource||selection):snap.text||'';

  const title=img?(num?'Fig. '+num+' · '+source+(figureSource?' · 含插图源码':''):'粘贴图片'):(context?snap.kind+' · '+context.length+' 字符':'仅问题和对话');
  ensureProject();const pictures=extras.filter(f=>f.image).map(f=>f.image);
  if(pictures.length+(img?1:0)>4)throw Error('图片过多，一次最多 4 张（含截图）。');
  if(img||pictures.length)validateImageTeam(ids);
  let photo=img?1:0;
  const attachments=extras.map(a=>({name:a.name,note:a.image?'图 '+(++photo):a.note,text:a.text||''}));
  const ctx={q,context,caption,image:img||'',selection,manuscript,attachments,pictures};
  if((manuscript?.text.length||0)+attachments.reduce((sum,f)=>sum+f.text.length,0)>210000)throw Error('正文和附件合计超过 21 万字符，请减少附件。');
  if(manuscript||extras.length){
    const list=[...(manuscript?['主稿 · '+manuscript.text.length+' 字符'+(manuscript.partial?'（部分展开）':'')]:[]),...extras.map(a=>a.name)];
    details(feed,'本轮材料 · '+list.length+' 项',list.join('\n'));
    extras=[]
  }
  preview=null;
  showExtras=false;
  el(feed,'div','user',q);if(context||caption||img||missing)details(feed,(missing?'未读到图片 · ':'')+title,
   [selection&&figureSource&&!figureSource.includes(selection)?selection:'',context,caption].filter(Boolean).join('\n'),img);
  selected='';changed='';pendingImage=null;figRequest=null;notice='';input.value='';scope();refresh();follow();
  const turn={key:recordPrefix+crypto.randomUUID(),thread,at:Date.now(),q,group:ids.length>1,steps:[]};
  const first=await stage(ids,ctx,turn);

  if(ids.length>1){
   if(ids.every(k=>first[k]))await stage(ids,ctx,turn,first);
   else {turn.skipped=true;el(feed,'small','warn','独立意见未收齐，已跳过交叉讨论。')}
  }
  await saveTurn(turn)
 }catch(err){notice=err.message;scope()}
 finally{busy=false;input.readOnly=false;refresh();if(!box.classList.contains('mini')&&sh.activeElement)input.focus({preventScroll:true})}
}
$('send').onclick=send;
input.oninput=e=>{if(trusted(e)){refresh();queueFigure()}};
input.onpaste=async e=>{
 if(!trusted(e)||busy)return;
 e.stopPropagation();
 const f=[...e.clipboardData.files].find(f=>/^image\/(png|jpeg|webp)$/.test(f.type));
 if(f){e.preventDefault();if(f.size>5*1024*1024){notice='图片请控制在 5 MB 以内';scope();return}
  pendingImage=await fileURL(f);queueFigure()}
};
input.onkeydown=e=>{
 e.stopPropagation();if(e.isComposing||e.keyCode===229)return;
 if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send(e)}
 if(e.key==='Escape')toggle()
};
if(demo){
 root.id='paper-demo';$('mark').hidden=false;ready={cx:true,agy:true};renderTeam();toggle();
 input.value='这里用 therefore 合适吗？怎么改？';refresh();send({}).then(()=>feed.scrollTop=0)
}else refresh()
})();
