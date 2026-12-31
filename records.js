// Store completed turns per project, separately from the brief model context.
// Never persist pasted images, attachment handles, inferred excerpts or local paths.
const recordsPane=$('journal');
const recordRoot='pe.history.v1.';
const recordPrefix=recordRoot+encodeURIComponent(demo?'demo':location.origin+location.pathname.replace(/\/$/,''))+'.';
const optKey='pe.off.'+recordPrefix;
let saveHistory=true,thread=crypto.randomUUID(),currentTurns=[],newActivity=false,restored=false;
const demoRecords={};
async function recordKeys(){
 if(!store)return Object.keys(demoRecords);
 return store.getKeys?await store.getKeys():Object.keys(await store.get(null))
}
async function fetchTurns(){
 const keys=(await recordKeys()).filter(key=>key.startsWith(recordPrefix));
 const all=store?await store.get(keys):demoRecords;
 return keys.map(k=>all[k]).filter(x=>x&&x.key?.startsWith(recordPrefix)&&Array.isArray(x.steps))
  .sort((a,b)=>a.at-b.at||a.key.localeCompare(b.key))
}
async function forgetTurns(turns){
 const keys=turns.filter(x=>x.key.startsWith(recordPrefix)).map(x=>x.key);
 if(store&&keys.length)await store.remove(keys);
 else keys.forEach(k=>delete demoRecords[k])
}
function setMemory(turns){
 history=turns.slice(-6).map(turn=>{
  const answers={};
  for(const m of turn.steps)if(!m.cross&&!m.failed)answers[m.id]=m.text;
  return {q:turn.q,answers}
 })
}
function openThread(turns=[]){
 if(restored&&newActivity)resetMaterials();
 hideMath();feed.replaceChildren();currentTurns=turns;
 thread=turns[0]?.thread||crypto.randomUUID();
 for(const turn of turns){
  el(feed,'div','user',turn.q);
  let phase=null;
  for(const step of turn.steps){
   if(phase!==step.cross&&turn.group)el(feed,'div','divider',step.cross?'交叉讨论':'独立意见');
   phase=step.cross;
   const {row,badge}=answer(step.id);
   badge.textContent=step.meta;
   if(step.failed){row.classList.add('warn');row.textContent=step.text}
   else renderReply(row,step.text)
  }
  if(turn.skipped)el(feed,'small','warn','独立意见未收齐，已跳过交叉讨论。')
 }
 setMemory(turns);follow()
}
function stamp(t){
 const d=new Date(t),pad=n=>String(n).padStart(2,'0');
 return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())+' '+pad(d.getHours())+':'+pad(d.getMinutes())
}
async function initHistory(){
 if(restored)return;
 restored=true;
 try{
  if(store)saveHistory=!(await store.get(optKey))[optKey];
  if(saveHistory&&!demo){
   const turns=await fetchTurns();
   if(turns.length&&!busy&&!newActivity)openThread(turns.filter(t=>t.thread===turns.at(-1).thread))
  }
 }catch{el(feed,'small','warn','历史读取失败，当前对话仍可使用。')}
}
async function saveTurn(turn){
 newActivity=true;
 currentTurns.push(turn);
 currentTurns=currentTurns.slice(-50);
 setMemory(currentTurns);
 if(!saveHistory)return;
 try{
  if(store){
    if((await store.get(optKey))[optKey]){saveHistory=false;return}
    await store.set({[turn.key]:turn})
  }else demoRecords[turn.key]=structuredClone(turn);
  const entries=await fetchTurns();
  if(entries.length>50)await forgetTurns(entries.slice(0,-50))
 }catch{el(feed,'small','warn','本轮仅在当前标签页中可用。请检查浏览器本地存储空间。')}
}
function askDelete(button,action){
 let armed=false,timer;
 const original=button.textContent;
 button.onclick=async e=>{
  if(!trusted(e))return;
  if(!armed){
   armed=true;button.textContent='确认删除';
   timer=setTimeout(()=>{armed=false;button.textContent=original},3500);return
  }
  clearTimeout(timer);button.disabled=true;
  try{await action()}catch{button.textContent='删除失败';button.disabled=false}
 }
}
async function listHistory(){
 const list=$('past');list.replaceChildren();
 $('remember').textContent=saveHistory?'自动保存 · 开':'自动保存 · 关';
 const turns=await fetchTurns();
 const groups=new Map();
 for(const turn of turns){
  if(!groups.has(turn.thread))groups.set(turn.thread,[]);
  groups.get(turn.thread).push(turn)
 }
 const sessions=[...groups.values()].sort((a,b)=>b.at(-1).at-a.at(-1).at);
 if(!sessions.length)el(list,'p','empty','此项目还没有保存的讨论。');
 $('clearAll').hidden=!sessions.length;
 for(const session of sessions){
  const item=el(list,'div','record'+(thread===session[0].thread?' current':''));
  const rejoin=el(item,'button','load');
  el(rejoin,'b','',session[0].q);el(rejoin,'small','',stamp(session.at(-1).at)+' · '+session.length+' 条提问');
  rejoin.onclick=()=>{newActivity=true;openThread(session);journal(false);follow()};
  const remove=el(item,'button','removeTurn','删除');
  askDelete(remove,async()=>{
    await forgetTurns(session);
    if(thread===session[0].thread)openThread();
    await listHistory()
  })
 }
 askDelete($('clearAll'),async()=>{await forgetTurns(await fetchTurns());openThread();await listHistory()})
}
async function journal(show){
 hideMath();
 if(!config.hidden)await showSettings(false);
 recordsPane.hidden=!show;$('pastBtn').classList.toggle('active',show);
 $('pastBtn').setAttribute('aria-expanded',String(show));
 feed.inert=show;$('bottom').inert=show;
 if(show){try{await listHistory()}catch{$('past').textContent='无法读取本地记录。'}}
 else{input.focus({preventScroll:true});follow()}
}
$('pastBtn').onclick=()=>journal(recordsPane.hidden);
$('closePast').onclick=()=>journal(false);
$('fresh').onclick=()=>{newActivity=true;openThread();journal(false)};
$('remember').onclick=async()=>{
 try{
  if(store)await store.set({[optKey]:saveHistory});
  saveHistory=!saveHistory;
  await listHistory()
 }catch{$('past').textContent='无法保存设置。'}
};
recordsPane.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')journal(false)};
