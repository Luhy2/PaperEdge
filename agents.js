// Extra routes are explicitly selected and never substituted for one another.
const extraAgents={
 deepseek:{label:'DeepSeek API',badge:'D',models:[['deepseek-flash','DeepSeek Flash'],['deepseek-v4-pro','DeepSeek V4 Pro']],efforts:['none','low','high','max'],hint:'在项目目录运行 python3 providers.py key。仅 Flash 可读图。'},
 dsh:{label:'DeepSeek DSH',badge:'D',models:[['','跟随 DSH'],['deepseek-flash','DeepSeek Flash'],['deepseek-v4-pro','DeepSeek V4 Pro']],efforts:[],hint:'使用 DeepSeek Harness 官方 headless 命令和 DSH 自己的登录配置。'},
 wbcn:{label:'WorkBuddy 国内',badge:'W',hint:'登录中国站并确认，运行 python3 providers.py wbcn。'},
 wbglobal:{label:'WorkBuddy 国际',badge:'W',hint:'登录 International Site 并确认，运行 python3 providers.py wbglobal。'},
 qodercn:{label:'Qoder CN',badge:'Q',efforts:['low','medium','high'],hint:'使用官方 qodercn。需要登录时运行 python3 providers.py qodercn。'}
};
const extraIds=Object.keys(extraAgents);
for(const id of extraIds)labels[id]=extraAgents[id].label;
let showExtras=false;
function updateAgents(){
 $('moreAgents').hidden=demo;
 $('moreAgents').disabled=busy;
 $('moreAgents').textContent=showExtras?'收起':'更多';
 $('moreAgents').setAttribute('aria-expanded',String(showExtras));
 for(const c of $('people').querySelectorAll('input')){
  c.parentElement.hidden=!!extraAgents[c.value]&&!showExtras&&!c.checked;
  c.disabled=busy||!ready[c.value]
 }
}
$('moreAgents').onclick=()=>{showExtras=!showExtras;updateAgents()};
function extraControls(){
 const list=$('extraSettings');
 if(demo){list.hidden=true;return}
 for(const id of extraIds){
  const info=extraAgents[id],group=el(list,'div','configRow');
  el(group,'b','',info.label);
  const state=el(group,'small');state.id=id+'Status';
  const row=el(group,'div');
  const model=el(row,info.models?'select':'input');
  model.id=id+'Model';model.setAttribute('aria-label',info.label+' 模型');
  if(info.models){
   for(const [value,name] of info.models)option(model,value,name)
  }else{
   model.type='text';model.placeholder='模型 ID（可留空）';model.autocomplete='off';
   model.spellcheck=false;model.maxLength=100
  }
  const effort=el(row,'select');effort.id=id+'Effort';effort.setAttribute('aria-label',info.label+' 思考强度');
  const choices=info.efforts||['minimal','low','medium','high','xhigh','max'];
  option(effort,'',choices.length?'默认强度':'客户端控制');
  for(const key of choices)option(effort,key,levels[key]+' · '+key);
  effort.disabled=!choices.length;
  el(group,'small','',info.hint)
 }
}
function restoreExtra(id){
 const info=extraAgents[id],p=prefs[id]||{};
 $(id+'Model').value=p.model||info.models?.[0][0]||'';
 $(id+'Effort').value=p.effort||'';
 $(id+'Status').textContent=ready[id]?' · 已检测':' · 未配置'
}
function collectExtras(next){
 if(demo)return true;
 for(const id of extraIds){
  const info=extraAgents[id],model=$(id+'Model').value.trim();
  if(model&&(/^sk-/i.test(model)||!/^[a-zA-Z0-9][a-zA-Z0-9_.:/-]{0,99}$/.test(model))){
   $('extraSettings').open=true;$(id+'Model').focus();
   $('catalogNote').textContent=info.label+' 模型 ID 格式无效。请勿在此填写密钥。';return false
  }
  const label=info.models?.find(([v])=>v===model);
  next[id]={model,name:label?.[1]||model,effort:$(id+'Effort').value}
 }
 return true
}
function validateImageTeam(ids){
 const blocked=ids.filter(id=>id==='dsh'||(id==='deepseek'&&prefs[id]?.model==='deepseek-v4-pro'));
 if(blocked.length)throw Error(blocked.map(id=>labels[id]).join('、')+' 当前只接收文字。本轮尚未发送，请取消勾选或改用支持图片的模型。')
}
