const defaults={cx:{model:'',effort:''},agy:{model:'',effort:''},length:'normal',lang:'zh',timeout:150,expand:true};
const levels={none:'关闭',minimal:'极低',low:'低',medium:'中',high:'高',xhigh:'很高',max:'最大',ultra:'超高',persistent:'持续'};
const examples={
 cx:[{name:'GPT-6.3-Astra',model:'gpt-6.3-astra',default:'medium',choices:Object.fromEntries(['low','medium','high','xhigh','max'].map(x=>[x,'gpt-6.3-astra']))}],
 agy:[{name:'Gemini Neon',model:'gemini-4-neon',default:'high',choices:Object.fromEntries(['low','medium','high','xhigh'].map(x=>[x,'gemini-4-neon-'+x]))}]
};
for(const id of extraIds)defaults[id]={model:id==='deepseek'?'deepseek-flash':'',name:id==='deepseek'?'DeepSeek Flash':'',effort:''};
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
extraControls();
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
 const p=prefs[id];return (p.model?(p.name||p.model):'跟随客户端')+(p.effort?' · '+levels[p.effort]:'')
}
function statusCatalog(){
 $('catalogNote').textContent=demo?'演示列表 · 不连接模型':Object.values(catalog.errors||{}).join(' ')||'模型与强度随本机客户端更新';
}
async function updateCatalog(){
 if(fetching||demo)return;
 fetching=true;$('refetch').disabled=true;$('catalogNote').textContent='正在读取本机模型…';
 try{
  const next=await askHost({op:'models'});
  for(const id of ['cx','agy']){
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
 hideMath();if(!recordsPane.hidden)await journal(false);
 await loaded;
 config.hidden=!show;
 $('gear').setAttribute('aria-expanded',String(show));
 $('gear').classList.toggle('active',show);
 feed.inert=show;$('bottom').inert=show;
 if(!show){if(!busy){input.focus({preventScroll:true});readScope()}return}
 for(const id of ['cx','agy'])fillModels(id,prefs[id]);
 if(!demo)for(const id of extraIds)restoreExtra(id);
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
 if(!collectExtras(next))return;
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
