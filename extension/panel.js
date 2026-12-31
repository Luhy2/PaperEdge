(() => {
'use strict';
const demo=location.protocol==='file:'&&!!document.currentScript?.hasAttribute('data-demo');
// Match the standard HTTPS project editor, not dashboards, sharing pages or other origins.
function paperProject(url) {
  try {
    const u = new URL(url);
    if (!['https://www.overleaf.com','https://overleaf.com'].includes(u.origin) ||
        u.username || u.password || !/^\/project\/[a-f0-9]{24}\/?$/i.test(u.pathname)) return '';
    return u.origin+u.pathname.replace(/\/$/,'');
  } catch { return '' }
}

const project=paperProject(location.href);
if(!demo&&(!globalThis.chrome?.runtime?.id||!project))return;
function ensureProject(){
  if(!demo&&paperProject(location.href)!==project)throw Error('项目已切换，请刷新页面。')
}
const root=document.createElement('div');
const sh=root.attachShadow({mode:demo?'open':'closed'});
sh.innerHTML=`<style>:host{all:initial!important;position:fixed!important;inset:0!important;pointer-events:none!important;z-index:2147483646!important;display:block!important}
*{box-sizing:border-box}
#box{position:absolute;right:22px;bottom:24px;width:min(356px,calc(100vw - 16px));height:min(464px,calc(100dvh - 16px));display:flex;flex-direction:column;color:#22332f;background:#fff;border:1px solid #d6e0dc;border-radius:18px;box-shadow:0 10px 42px #1c39251b,0 2px 6px #1531210c;font:14px/1.62 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;overflow:hidden;pointer-events:auto;text-align:left}
button,textarea,input{font:inherit;color:inherit;outline:none}
button{background:none;border:0;cursor:pointer;padding:0;display:grid;place-items:center}
button:hover{background:#eef4f0}
button:focus-visible,summary:focus-visible{outline:2px solid #82c2ac;outline-offset:-2px}
button:disabled{cursor:default}
.row{display:flex;align-items:center;gap:7px}
header{cursor:grab;touch-action:none;user-select:none;border-bottom:1px solid #edf1ee;padding:9px 12px 9px 15px;height:46px;flex-shrink:0}
header:active{cursor:grabbing}
header strong{font-size:14px;letter-spacing:1px}
small,#route,#scope{color:#6e8079;font-size:11.5px}
#route{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-left:auto}
#fold{border-radius:50%;width:26px;height:26px;color:#4e675e;font-size:18px}
#bubble{position:absolute;bottom:0;right:0;padding:0 14px;height:40px;display:none;background:#174f43;color:#fff;font-weight:500;border-radius:25px;box-shadow:0 4px 13px #162e2420}
#box.mini{width:86px;height:40px;background:transparent;box-shadow:none;border:none;overflow:visible;pointer-events:none}
#box.mini>*{display:none}
#box.mini #bubble{display:flex;pointer-events:auto}
#feed{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:0 15px 4px;scrollbar-width:thin;scrollbar-color:#c5d8cf transparent}
#feed:empty::before{display:block;content:"选中一句话，或直接问 Fig. 3";text-align:center;font-size:13px;color:#73877f;margin-top:85px}
.user{background:#e8f4ee;margin:14px 0 10px auto;padding:7px 11px;border-radius:12px 12px 3px 12px;width:fit-content;max-width:95%;overflow-wrap:anywhere;white-space:pre-wrap}
.badge{color:#16624d;background:#e2efe9;width:22px;height:22px;display:grid;place-items:center;border-radius:7px;font-weight:600}
.agy .badge{color:#54469d;background:#eceaff}

.msg{margin:11px 0 12px}
.msg .row{font-size:12px;font-weight:600}
.body{margin:3px 0 0 29px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:13.5px}
.divider{font-size:11px;letter-spacing:1px;color:#748780;display:flex;gap:10px;align-items:center;margin:12px 0}
.divider::after{content:"";height:1px;background:#e5ede9;flex:1}
#bottom{border-top:1px solid #edf1ee;padding:9px 12px 11px;flex-shrink:0}
#people{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding-bottom:8px}
label{display:flex;align-items:center;gap:4px;color:#61736b;cursor:pointer;user-select:none;font-size:12px;line-height:22px;border-radius:25px;padding:0 7px;border:1px solid #dce6df}
input{accent-color:#246f59;width:12px;height:12px;margin:0;cursor:pointer}
label:has(input:checked){color:#185344;background:#ecf7f1;border-color:#bcdccb}
label:has(input:disabled){opacity:.55;cursor:default}
#composer{border:1px solid #d9e4de;border-radius:13px;padding:5px 6px 5px 10px;display:flex;align-items:flex-end;gap:6px}
#composer:focus-within{border-color:#80b19e}
textarea{display:block;flex:1;min-width:0;background:transparent;padding:3px 0;resize:none;line-height:24px;border:none;height:30px;min-height:30px;max-height:106px;overflow-y:auto;user-select:text}
textarea::placeholder{color:#819188}
#send{background:#20614f;width:30px;height:30px;flex-shrink:0;color:white;border-radius:50%}
#send:disabled{background:#b3c6bf}
#scope{display:block;overflow-wrap:anywhere;max-height:80px;overflow:auto;white-space:pre-wrap}
#scope:not(:empty){margin:0 0 6px 3px}
details{font-size:11.5px;color:#698178;line-height:1.5}
summary{cursor:pointer;text-align:right;overflow-wrap:anywhere}
details p{max-height:130px;overflow:auto;overflow-wrap:anywhere;white-space:pre-wrap;margin:6px 0}
img{max-width:100%;border-radius:6px;display:block}
#scope summary{text-align:left}
#scope:has(details[open]){max-height:175px}
#scope button{display:inline;color:#165841;text-decoration:underline}
.warn{color:#925120}
#mark{font-size:10px;color:#936438;padding:0 5px;border-radius:4px;background:#fff3df}
[hidden]{display:none!important}
#gear{width:25px;height:25px;border-radius:7px;color:#516b60}
#gear.active{background:#e0efe6;color:#175241}
#stop{color:#99501e;font-size:12px;padding:2px 5px;border-radius:5px}
#settings{position:absolute;inset:46px 0 0;background:white;padding:12px 16px;overflow:auto;overscroll-behavior:contain;z-index:2}
#refetch{margin-left:auto;color:#20614f;font-size:12px;padding:2px;border-radius:4px}
#settings b,#settings label{font-size:12px;color:#485d55;line-height:1.6}
#settings label{display:block;padding:0;border:0;border-radius:0}
.configRow{margin:6px 0}
.configRow>div,.pairs{display:grid;grid-template-columns:minmax(0,1.43fr) minmax(0,1fr);gap:6px}
.pairs{margin-top:9px;border-top:1px solid #ebf0ed;padding-top:9px;grid-template-columns:1fr 1fr;gap:8px 10px}
#settings select{display:block;width:100%;min-width:0;margin-top:2px;padding:4px 6px;height:31px;background:#f7f9f8;font:13px -apple-system,BlinkMacSystemFont,sans-serif;color:#253b34;border:1px solid #d7e1dc;border-radius:7px;cursor:pointer}
#settings select:focus{outline:1px solid #407a66}
#settings select:disabled{opacity:.6}
#actions{justify-content:flex-end;margin-top:13px}
#actions button{padding:5px 13px;border-radius:7px;font-size:13px}
#save{background:#20614f;color:white}
#save:hover{background:#184f40}
.msg .row small{margin-left:auto;font-size:10.5px;font-weight:400;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#bubble{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}
#bubble:active,#box.moving header,#box.moving #bubble{cursor:grabbing}
#box.moving{user-select:none}
.grip{color:#80988e;flex:none;margin-right:-3px;pointer-events:none}
.body:has(.snippet){margin-left:0}
.prose{white-space:pre-wrap}
.snippet{min-width:0;margin:7px 0 9px;border:1px solid #d9e6df;border-radius:9px;background:#f7faf8;overflow:hidden}
.snippet .row{gap:5px;justify-content:space-between;padding:4px 8px 4px 10px;color:#4d665c;background:#edf4f0;font-size:11.5px;line-height:19px}
.snippet .row span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.copy{min-width:43px;border:1px solid #cfdfd6;background:white;color:#195f4c;border-radius:6px;font-size:11.5px;padding:0 6px;line-height:20px;flex-shrink:0}
.copy:hover{background:#d7ede0}
.snippet pre,.snippet textarea,.incomplete{margin:0;min-width:0;max-width:100%;overflow:auto;max-height:190px;padding:9px 10px;white-space:pre-wrap;overflow-wrap:anywhere;word-break:normal;font:12px/1.58 ui-monospace,Menlo,Consolas,monospace;text-align:left;color:#233d35;user-select:text;cursor:text;tab-size:2}
.snippet code{font:inherit;white-space:inherit}
.snippet textarea{height:auto}
#attach{width:23px;color:#416557;font-size:20px;line-height:30px;border-radius:6px}
#scope .remove{margin:0 8px 0 1px;text-decoration:none;color:#356658;font-size:11px}
</style>
<section id="box" aria-label="论文讨论" class="mini">
<button id="bubble" title="点击打开，按住拖动" class="row"><svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 3h14v11H9l-5 4v-4H3z" stroke-linejoin="round"/><path d="M7 7h6m-6 3h4"/></svg>讨论</button>
<header class="row" title="按住标题栏拖动浮窗"><svg class="grip" width="12" height="18" viewBox="0 0 12 18" fill="currentColor" aria-hidden="true"><circle cx="3" cy="4" r="1.25"/><circle cx="9" cy="4" r="1.25"/><circle cx="3" cy="9" r="1.25"/><circle cx="9" cy="9" r="1.25"/><circle cx="3" cy="14" r="1.25"/><circle cx="9" cy="14" r="1.25"/></svg><strong>讨论</strong><span id="mark" hidden>预设演示</span><span id="route"></span><button hidden id="stop" title="停止当前回答">停止</button><button id="gear" title="模型与设置" aria-label="模型与设置" aria-expanded="false"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h4m4 0h10M3 12h10m4 0h4M3 18h5m4 0h9"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="10" cy="18" r="2"/></svg></button><button id="fold" aria-label="收起" title="收起">−</button></header><div id="settings" hidden>
<div class="row"><strong>模型与思考强度</strong><button id="refetch" type="button">刷新列表</button></div>
<div class="configRow"><b>Codex</b><div><select id="cxModel" aria-label="Codex 模型"></select><select id="cxEffort" aria-label="Codex 思考强度"></select></div></div>
<div class="configRow"><b>Antigravity</b><div><select id="agyModel" aria-label="Antigravity 模型"></select><select id="agyEffort" aria-label="Antigravity 思考强度"></select></div></div>
<small id="catalogNote" role="status"></small>
<div class="pairs">
<label>本地 TeX<select id="extent"><option value="expand">补齐选区或图源码</option><option value="exact">不自动补齐</option></select></label>
<label>单次超时<select id="timeout"><option value="60">1 分钟</option><option value="150">2 分 30 秒</option><option value="300">5 分钟</option><option value="600">10 分钟</option></select></label>
<label>回复语言<select id="lang"><option value="zh">中文</option><option value="en">英文</option><option value="auto">跟随问题</option></select></label>
<label>回复长度<select id="length"><option value="short">简短</option><option value="normal">标准</option><option value="long">详细</option></select></label>
</div>
<div class="row" id="actions"><button id="back">取消</button><button id="save">保存设置</button></div>
</div>

<div id="feed" role="log" aria-live="polite"></div>
<div id="bottom"><div id="people"></div><div id="scope"></div>
<div id="composer"><button id="attach" type="button" aria-label="附加本地 TeX 或 PDF" title="选择本地 .tex 或 .pdf 文件">＋</button><textarea id="q" rows="1" maxlength="8000" placeholder="右键传入选文，或粘贴问题…" aria-label="提问" spellcheck="false"></textarea><button id="send" disabled title="发送 · Enter" aria-label="发送"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M10 16V4m-6 6 6-6 6 6"/></svg></button></div></div></section>`;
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
const defaults={cx:{model:'',effort:''},agy:{model:'',effort:''},length:'normal',lang:'zh',timeout:150,expand:true};
const levels={none:'关闭',minimal:'极低',low:'低',medium:'中',high:'高',xhigh:'很高',max:'最大',ultra:'超高',persistent:'持续'};
const examples={
 cx:[{name:'GPT-6.3-Astra',model:'gpt-6.3-astra',default:'medium',choices:Object.fromEntries(['low','medium','high','xhigh','max'].map(x=>[x,'gpt-6.3-astra']))}],
 agy:[{name:'Gemini Neon',model:'gemini-4-neon',default:'high',choices:Object.fromEntries(['low','medium','high','xhigh'].map(x=>[x,'gemini-4-neon-'+x]))}]
};
let prefs=structuredClone(defaults),catalog=demo?examples:{cx:[],agy:[]},fetching=false;
const store=demo?null:globalThis.chrome?.storage?.local;
const loaded=(async()=>{
 if(!store)return;
 try{
  const d=await store.get(['options','catalog']);
  if(d.options)prefs={...defaults,...d.options};
  if(d.catalog)catalog=d.catalog;
 }catch{}
})();
const config=$('settings');
function option(list,key,label){list.add(new Option(label,key))}
function fillEfforts(id,desired){
 const model=$(id+'Model').value,select=$(id+'Effort');
 const entry=catalog[id].find(m=>m.model===model);
 select.replaceChildren();
 const available=entry?Object.keys(levels).filter(x=>entry.choices[x]):[];
 if(!available.length){option(select,'',model?'固定':'默认');select.disabled=true;return}
 select.disabled=false;
 if(id==='cx')option(select,'','默认');
 for(const effort of available)option(select,effort,levels[effort]+' · '+effort);
 select.value=[...select.options].some(o=>o.value===desired)?desired:(entry.default||available[0]);
}
function fillModels(id,saved){
 const select=$(id+'Model');
 select.replaceChildren();
 option(select,'','跟随客户端');
 for(const m of catalog[id])option(select,m.model,m.name);
 const exists=catalog[id].some(m=>m.model===saved.model);
 if(saved.model&&!exists)option(select,saved.model,saved.name||saved.model);
 select.value=saved.model||'';
 fillEfforts(id,saved.effort);
 if(!exists&&saved.model){
   const lvl=$(id+'Effort');
   lvl.replaceChildren();option(lvl,saved.effort,saved.effort||'默认')
 }
 select.onchange=()=>fillEfforts(id,undefined)
}
function pick(id){
 const m=$(id+'Model').value,e=$(id+'Effort').value;
 const item=catalog[id].find(i=>i.model===m);
 return {model:m,effort:e,name:item?.name||prefs[id].name||m,
  slug:item?.choices?.[e]||((m===prefs[id].model&&prefs[id].slug)||m)}
}
function settingFor(id){
 const p=prefs[id];
 return {model:p.model?(p.slug||p.model):'',effort:p.effort,timeout:prefs.timeout,length:prefs.length,lang:prefs.lang}
}
function modelTitle(id){
 const p=prefs[id];return p.model?(p.name||p.model)+(p.effort?' · '+levels[p.effort]:''):'跟随客户端'
}
function statusCatalog(){
 $('catalogNote').textContent=demo?'演示列表 · 不连接模型':Object.values(catalog.errors||{}).join(' ')||'模型与强度随本机客户端更新';
}
async function updateCatalog(){
 if(fetching||demo)return;
 fetching=true;$('refetch').disabled=true;$('catalogNote').textContent='正在读取本机模型…';
 try{
  const next=await askHost({op:'models'});
  for(const id of Object.keys(labels)){
   if(!next[id]?.length)continue;
   const prev=pick(id);
   catalog[id]=next[id];fillModels(id,prev)
  }
  catalog.errors=next.errors||{};statusCatalog();
  if(store)await store.set({catalog})
 }catch(e){$('catalogNote').textContent=e.message}
 finally{fetching=false;$('refetch').disabled=false}
}
async function showSettings(show){
 await loaded;
 config.hidden=!show;
 $('gear').setAttribute('aria-expanded',String(show));
 $('gear').classList.toggle('active',show);
 feed.inert=show;$('bottom').inert=show;
 if(!show){if(!busy){input.focus({preventScroll:true});readScope()}return}
 for(const id of Object.keys(labels))fillModels(id,prefs[id]);
 for(const key of ['lang','length','timeout'])$(key).value=prefs[key];
 $('extent').value=prefs.expand?'expand':'exact';
 $('refetch').hidden=demo;statusCatalog();
 if(!catalog.cx.length||!catalog.agy.length)updateCatalog();
}
$('refetch').onclick=updateCatalog;
$('gear').onclick=()=>showSettings(config.hidden);
$('back').onclick=()=>showSettings(false);
$('save').onclick=async()=>{
 const next={cx:pick('cx'),agy:pick('agy'),length:$('length').value,lang:$('lang').value,
             timeout:Number($('timeout').value),expand:$('extent').value==='expand'};
 try{if(store)await store.set({options:next})}catch{$('catalogNote').textContent='保存失败，请重新加载扩展。';return}
 prefs=next;preview=null;renderTeam();showSettings(false)
};
config.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')showSettings(false)};
const pending=new Set();
function runReview(request,paint){
 if(!chrome.runtime.connect)return askHost(request);
 return new Promise((resolve,reject)=>{
  const port=chrome.runtime.connect({name:'paper-review'});
  let done=false;
  function finish(data){
   if(done)return;done=true;
   clearTimeout(timer);pending.delete(cancel);port.disconnect();
   if(data.error)reject(Error(data.error));else resolve(data)
  }
  const cancel=()=>finish({error:'已停止本轮。'});
  const timer=setTimeout(()=>finish({error:'等待超时，未收到最终答复。'}),(request.options.timeout+10)*1000);
  pending.add(cancel);
  port.onMessage.addListener(data=>{if(data.delta)paint(data.delta);else finish(data)});
  port.onDisconnect.addListener(()=>{
   const err=chrome.runtime.lastError?.message;
   finish({error:err?'扩展连接断开，请刷新页面。':'助手连接已结束。'})
  });
  try{port.postMessage(request)}catch{finish({error:'无法发送请求，请刷新页面。'})}
 })
}
$('stop').onclick=()=>{for(const cancel of [...pending])cancel()};

function matchCaption(txt,caption){
  let figureSource='';
  if(caption&&txt){
    const words=str=>str.normalize('NFKC').toLowerCase().replace(/\\[a-z]+\*?/g,' ')
      .match(/[a-z]{2,}|\d+|[\u3400-\u9fff]/g)||[];
    const target=words(caption.replace(/^\s*(?:fig(?:ure)?\.?|图)\s*\d+\s*[:.：—–-]?/i,''));
    const matches=[];
    const strip=s=>s.replace(/(^|[^\\])(?:\\\\)*%[^\n]*/gm,'$1');
    const envs=txt.matchAll(/^[ \t]*\\begin\{(figure\*?)\}[\s\S]*?\\end\{\1\}/gm);
    for(const hit of envs){
      const src=hit[0],body=strip(src);
      if(!body.includes('\\end{'+hit[1]+'}')||src.length>5000)continue;
      const start=body.match(/\\caption\s*(?:\[[^\]]*\]\s*)?\{/);
      if(!start)continue;
      let depth=1,k=start.index+start[0].length,j=k;
      for(;j<body.length&&depth;j++){
        if(body[j]==='\\'){j++;continue}
        if(body[j]==='{')depth++;
        if(body[j]==='}')depth--;
      }
      if(depth)continue;
      const tokens=words(body.slice(k,j-1));
      let common=0;
      while(common<tokens.length&&tokens[common]===target[common])common++;
      // PDF tools often drop math accents or expand units such as \ms.
      // A second, longer sequence of distinctive words ignores those tokens.
      const strong=a=>a.filter(v=>/^[a-z]{5,}$/.test(v)).slice(0,10);
      const key=strong(tokens),reference=strong(target);
      const uniqueWords=key.length>=7&&key.every((w,i)=>reference[i]===w);
      if((common>=Math.min(8,tokens.length)&&common>=5)||uniqueWords)matches.push(src);
    }
    if(matches.length===1)figureSource=matches[0]
  }
  return figureSource
}

// Text enters only via a browser context-menu click, a chosen local file, or the composer.
let selected='',texFile=null,baseline='',changed='';
$('attach').hidden=demo;
async function current(source){return source.getFile?source.getFile():source}
async function texText(){
 const f=await current(texFile);
 if(f.size>2*1024*1024)throw Error('TeX 超过 2 MB。');
 return (await f.text()).replace(/\r\n?/g,'\n')
}
function paragraph(doc,from,to){
 const cap=Math.min(1400,Math.floor((3000-(to-from))/2));
 if(cap<1)return doc.slice(from,to);
 return [doc.slice(Math.max(0,from-cap),from).split(/\n\s*\n/).pop(),
  doc.slice(from,to),doc.slice(to,to+cap).split(/\n\s*\n/)[0]].join('').trim()
}
async function localExcerpt(){
 ensureProject();
 if(texFile&&prefs.expand){
   const text=await texText();
   if(selected){
     const at=text.indexOf(selected);
     if(at!==-1&&at===text.lastIndexOf(selected)&&selected.length<2600)
       return {text:paragraph(text,at,at+selected.length),kind:'选区和本地段落',focus:selected}
   }else if(text!==baseline){
     let pos=0;while(pos<text.length&&text[pos]===baseline[pos])pos++;
     changed=paragraph(text,pos,pos);baseline=text
   }
   if(!selected&&changed)return {text:changed,kind:'本地改动段落'}
 }
 return {text:selected,kind:'选区'}
}
function attachmentControls(s){
 for(const [key,label] of [['selection',selected?'选文':''],['tex',texFile?'TeX':''],['pdf',cachedPDF?'PDF':'']]){
  if(!label)continue;
  const btn=el(s,'button','remove',label+' ×');btn.title='移除'+label;
  btn.onclick=e=>{
   if(!trusted(e)||busy)return;
   if(key==='selection')selected='';
   else if(key==='tex'){texFile=null;baseline=changed=''}
   else cachedPDF=null;
   preview=null;queueFigure(true);readScope()
  }
 }
}
async function choose(file){
 if(!file||busy)return;
 try{
  if(/\.tex$/i.test(file.name)){
    texFile=file;changed='';
    try{baseline=await texText()}catch(e){texFile=null;throw e}
  }else if(/\.pdf$/i.test(file.name)){cachedPDF=file}
  else throw Error('仅支持 .tex 或 .pdf');
  preview=null;queueFigure(true);await readScope()
 }catch(e){notice=e.message;scope()}
}
$('attach').onclick=async e=>{
 if(!trusted(e)||busy)return;
 if(window.showOpenFilePicker){
  try{
    const [file]=await window.showOpenFilePicker({multiple:false,types:[
      {description:'LaTeX / PDF',accept:{'text/plain':['.tex'],'application/pdf':['.pdf']}}]});
    await choose(file);return
  }catch(err){if(err.name==='AbortError')return}
 }
 const f=document.createElement('input');f.type='file';f.accept='.tex,.pdf';f.onchange=()=>choose(f.files[0]);f.click()
};

// Normalise coordinates against available space. A left-aligned bubble opens on
// the left as well, even when the browser is resized between sessions.
const head=sh.querySelector('header'),bubble=$('bubble');
function trusted(e){return demo||e.isTrusted}
let position=null,drag=null,ignoreTap=false;
function available(){
 const r=box.getBoundingClientRect();
 return {x:Math.max(0,innerWidth-r.width-16),y:Math.max(0,innerHeight-r.height-16)}
}
function place(){
 if(!position)return;
 const space=available();
 box.style.left=(8+Math.round(position.x*space.x))+'px';
 box.style.top=(8+Math.round(position.y*space.y))+'px';
 box.style.right=box.style.bottom='auto'
}
function remember(){
 if(!position)return;
 try{
  if(store)store.set({floatPosition:position}).catch(()=>{});
  else if(demo)localStorage.setItem('paperEdgePosition',JSON.stringify(position))
 }catch{}
}
(async()=>{
 try{
  const last=store?(await store.get('floatPosition')).floatPosition:
      demo?JSON.parse(localStorage.getItem('paperEdgePosition')):null;
  if(!drag&&!position&&last&&[last.x,last.y].every(n=>Number.isFinite(n)&&n>=0&&n<=1)){
    position=last;place()
  }
 }catch{}
})();
function toggle(){
 const mini=box.classList.toggle('mini');place();
 if(!mini){
   if(config.hidden){input.focus({preventScroll:true});feed.scrollTop=feed.scrollHeight}
   if(!demo&&!busy)connect()
 }
}
$('fold').onclick=e=>{if(trusted(e))toggle()};
bubble.onclick=e=>{
 if(!trusted(e))return;
 if(ignoreTap&&e.detail!==0){e.preventDefault();ignoreTap=false;return}
 toggle()
};
function move(e){
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.px,dy=e.clientY-drag.py;
 if(!drag.moved&&Math.hypot(dx,dy)<4)return;
 drag.moved=true;box.classList.add('moving');
 const space=available(),frac=(x,size)=>size?Math.min(1,Math.max(0,(x-8)/size)):0;
 position={x:frac(drag.left+dx,space.x),y:frac(drag.top+dy,space.y)};
 place();e.preventDefault();e.stopPropagation()
}
function endMove(e){
 if(!drag||e.pointerId!==drag.id)return;
 const d=drag;drag=null;box.classList.remove('moving');
 if(d.moved){ignoreTap=d.handle===bubble;remember()}
 if(d.handle.hasPointerCapture(d.id))d.handle.releasePointerCapture(d.id);
 window.removeEventListener('pointermove',move,true);
 window.removeEventListener('pointerup',endMove,true);
 window.removeEventListener('pointercancel',endMove,true)
}
for(const handle of [head,bubble]){
 handle.addEventListener('pointerdown',e=>{
  if(!trusted(e)||drag||e.button!==0||e.isPrimary===false||(handle===head&&e.target.closest('button')))return;
  const rect=box.getBoundingClientRect();ignoreTap=false;
  drag={id:e.pointerId,px:e.clientX,py:e.clientY,left:rect.left,top:rect.top,handle,moved:false};
  try{handle.setPointerCapture(e.pointerId)}catch{}
  window.addEventListener('pointermove',move,true);
  window.addEventListener('pointerup',endMove,true);
  window.addEventListener('pointercancel',endMove,true);
  e.stopPropagation()
 });
 handle.addEventListener('lostpointercapture',endMove);
}
addEventListener('resize',place);

// Do not interpret generated HTML or execute TeX. Only a completed block has a copy button.
function snippetName(code,lang,title){
 if(title)return title.slice(0,35);
 if(/^text|^plain/.test(lang))return '正文';
 if(/\\begin\{figure\*?\}|\\includegraphics\b/.test(code))return '插图';
 if(/\\caption\b/.test(code))return '图注';
 if(/\\begin\{(?:align|equation|gather|multline)\*?\}|\\\[/.test(code))return '公式';
 if(/\\(?:ref|eqref|cref|Cref|autoref|pageref|cite\w*)\b/.test(code))return '引用';
 if(/\\begin\{table\*?\}/.test(code))return '表格';
 return '正文'
}
function snippet(row,code,lang,title){
 const card=el(row,'section','snippet'),bar=el(card,'div','row');
 const tag=/^(?:text|plaintext|plain)$/.test(lang)?'纯文本':'LaTeX';
 const name=snippetName(code,lang,title);
 el(bar,'span','',name===tag?tag:tag+' · '+name);
 const cp=el(bar,'button','copy','复制');
 cp.type='button';cp.title='只复制这一段，不修改原稿';
 cp.setAttribute('aria-label','复制'+name);cp.setAttribute('aria-live','polite');
 const pre=el(card,'pre');
 el(pre,'code','',code);
 let reset;
 cp.onclick=async e=>{
  if(!trusted(e))return;
  e.stopPropagation();clearTimeout(reset);
  try{
   await navigator.clipboard.writeText(code);cp.textContent='已复制';
  }catch{
   // Manual fallback stays inside the floating panel, never the page editor.
   let area=card.querySelector('textarea');
   if(!area){
    area=el(card,'textarea');area.readOnly=true;area.value=code;
    area.setAttribute('aria-label','源码');area.rows=Math.min(9,Math.max(3,code.split('\n').length));
    area.onkeydown=e=>e.stopPropagation();pre.hidden=true
   }
   area.focus();area.select();cp.textContent='按 ⌘C'
  }
  reset=setTimeout(()=>cp.textContent='复制',2100)
 }
}
function renderReply(row,raw){
 const lines=raw.replace(/\r\n?/g,'\n').split('\n');
 row.replaceChildren();
 let text=[],block=null;
 const flush=()=>{
   const prose=text.join('\n').trim();if(prose)el(row,'div','prose',prose);
   text=[]
 };
 for(const line of lines){
   if(block){
     const end=line.trim();
     if(end.length>=block.fence.length&&[...end].every(c=>c===block.fence[0])){
       const code=block.lines.join('\n');
       if(code.trim())snippet(row,code,block.lang,block.title);
       block=null
     }else block.lines.push(line);
     continue
   }
   const open=line.match(/^\s*(`{3,}|~{3,})[ \t]*(latex|tex|plaintext|text|plain)?(?:[ \t]+(.+?))?\s*$/i);
   if(!open){text.push(line);continue}
   flush();
   block={fence:open[1],lang:(open[2]||'tex').toLowerCase(),title:(open[3]||'').trim(),lines:[]}
 }
 if(block){
   el(row,'span','warn','这段源码没有完整结束，请确认后再用。');
   el(row,'pre','incomplete',block.lines.join('\n'))
 }
 flush()
}

if(!demo)chrome.runtime.onMessage.addListener(m=>{
 if(paperProject(location.href)!==project)return;
 if(m.toggle)toggle();
 if(!busy&&m.selection&&m.project===project){
   if(box.classList.contains('mini'))toggle();
   selected=m.selection; notice='';readScope();input.focus({preventScroll:true});
 }
});
const team=()=>[...sh.querySelectorAll('input:checked')].map(c=>c.value);
function refresh(){
 $('gear').disabled=busy;$('attach').disabled=busy; $('stop').hidden=true;
 const n=team().length;$('route').textContent=busy?'正在准备…':n>1?'独立 → 交叉':n?'单独询问':'选择参与者';
 $('send').disabled=busy||!n||!input.value.trim();
 input.style.height='auto';input.style.height=Math.min(106,Math.max(30,input.scrollHeight))+'px';
 for(const c of sh.querySelectorAll('input'))c.disabled=busy||!ready[c.value]
}
function renderTeam(){
 const selected=team(),first=!$('people').children.length;$('people').replaceChildren();
 for(const id of Object.keys(labels)){

  const l=el($('people'),'label'),c=el(l,'input');c.type='checkbox';c.value=id;
  c.checked=!!ready[id]&&(first?id==='cx'||(demo&&id==='agy'):selected.includes(id));
  if(!ready[id])l.title=id==='agy'?'需要官方 agy CLI':'本机尚未连接';
  if(ready[id])l.title=modelTitle(id);l.append(labels[id]);c.onchange=refresh
 }
 if(!team().length){const c=[...sh.querySelectorAll('input')].find(c=>ready[c.value]);if(c)c.checked=true}
 refresh()
}
async function connect(){
 await loaded;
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
  if(!demo&&!preview?.text&&!selected&&!texFile&&!cachedPDF)s.textContent='仅向勾选的服务发送。可右键传入选文或点 ＋ 选文件。';
  if(!demo)attachmentControls(s);
  return
 }
 if(figRequest?.num!==num||!figRequest.done){s.textContent='正在定位 Fig. '+num+'…';return}
 if(figRequest.error){
  if(!demo&&editingSource()){
   el(s,'span','warn','未读到图，仅按提供的文字讨论。点 ＋ 可选 PDF。');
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
 if(!cachedPDF)throw Error('请先选编译后的 PDF，或粘贴截图。');
 const blob=await current(cachedPDF);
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
 el(bar,'span','badge',id==='cx'?'C':'A');el(bar,'span','',labels[id]);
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
 if(/公式|equation|eqref/i.test(q)){
  if(cross)return '使用同一标签，避免手写公式编号。';
  return id==='cx'?'定义误差，并在正文引用。\n'+block('公式',String.raw`\begin{equation}
  \varepsilon_T = \lvert T_{\mathrm{red}} - T_{\mathrm{ref}} \rvert
  \label{eq:temperature-error}
\end{equation}`)+'\n'+block('公式引用',String.raw`Equation~\eqref{eq:temperature-error} defines the temperature discrepancy.`):'若没有加载 amsmath，可使用普通引用。\n'+block('公式引用',String.raw`The error is defined in Eq.~(\ref{eq:temperature-error}).`)
 }
 if(cross)return id==='cx'?'同意分开讨论模型间差异与实验误差。':'建议保留四个测站的限定。';
 return id==='cx'?'这里能支持模型之间的一致性。建议替换选中的句子。\n'+block('正文替换','The reduced model closely follows the reference model at the four stations examined.'):'可单独交代实验验证。\n'+block('正文补充','We assess agreement with the measurements separately.')
}
async function stage(ids,ctx,prev={}){
 const cross=Object.keys(prev).length>0;
 $('route').textContent=cross?'交叉讨论中…':ids.length>1?'独立思考中…':'回答中…';
 if(ids.length>1)el(feed,'div','divider',cross?'交叉讨论':'独立意见');
 $('stop').hidden=demo||!chrome.runtime.connect;
 const out={};
 await Promise.all(ids.map(async id=>{
  const peers=Object.fromEntries(Object.entries(prev).filter(([k])=>k!==id));
  const ownHistory=history.filter(h=>h.answers[id]).slice(-2).map(h=>({question:h.q,answer:h.answers[id].slice(0,1600)}));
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
   out[id]=result.text;renderReply(row,result.text)
   }catch(e){
   row.classList.add('warn');row.textContent=(partial?partial+'\n（未完成）':'')+e.message
  }finally{clearInterval(ticker);setTime()}
  if(feed.scrollHeight-feed.scrollTop-feed.clientHeight<row.offsetHeight+65)follow()
 }));return out
}
async function send(e){
 if(!trusted(e)||$('send').disabled||!config.hidden)return;
 busy=true;input.readOnly=true;refresh();
 try{
  const q=input.value.trim(),ids=team(),num=pendingImage?0:figNum();
  notice='';
  if(num<0){scope();return}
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
    if(demo||!editingSource()){scope();return}
    missing=true;
   }else{
    img=req.result.image;caption=req.result.caption;source=req.result.source;
    if(!demo&&prefs.expand)figureSource=req.result.figureSource||'';
   }
  }
  const selection=img?(demo?'':selected):(snap.focus||'');
  const context=img?(figureSource||selection):snap.text||'';

  const title=img?(num?'Fig. '+num+' · '+source+(figureSource?' · 含插图源码':''):'粘贴图片'):(context?snap.kind+' · '+context.length+' 字符':'仅问题和对话');
  ensureProject();const ctx={q,context,caption,image:img||'',selection};
  preview=null;
  el(feed,'div','user',q);details(feed,(missing?'未读到图片 · ':'')+title,
   [selection&&figureSource&&!figureSource.includes(selection)?selection:'',context,caption].filter(Boolean).join('\n'),img);
  selected='';changed='';pendingImage=null;figRequest=null;notice='';input.value='';scope();refresh();follow();
  const first=await stage(ids,ctx);

  if(ids.length>1){
   if(ids.every(k=>first[k]))await stage(ids,ctx,first);
   else el(feed,'small','warn','独立意见未收齐，已跳过交叉讨论。')
  }
  history.push({q,answers:first});history=history.slice(-6)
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
 input.value='这段结论证据够吗？帮我改一下。';refresh();send({}).then(()=>feed.scrollTop=0)
}else refresh()
})();
