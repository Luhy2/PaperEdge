// The source stays selectable. Render a single formula on demand in this shadow tree.
const tip=el(sh,'div','mathFloat');
tip.hidden=true;tip.id='formula-preview';tip.setAttribute('role','tooltip');
let activeMath=null,leaveMath;
function hideMath(){
 clearTimeout(leaveMath);
 if(activeMath)activeMath.removeAttribute('aria-describedby');
 activeMath=null;tip.hidden=true;tip.replaceChildren()
}
function scheduleHide(){clearTimeout(leaveMath);leaveMath=setTimeout(hideMath,260)}
function showMath(target,source){
 clearTimeout(leaveMath);
 if(activeMath===target)return;
 hideMath();
 activeMath=target;
 target.setAttribute('aria-describedby',tip.id);
 tip.hidden=false;
 try{
  if(!source||source.length>2400||/\\(?:href|url|includegraphics|html\w*|gdef|def|newcommand|renewcommand|global|let|require|input|write|style|class|cssId)\b/.test(source))throw Error();
  if(typeof katex==='undefined')throw Error();
  katex.render(source,tip,{displayMode:true,output:'mathml',trust:false,throwOnError:true,strict:'error',maxExpand:200,maxSize:8,macros:{}});
  if(!tip.querySelector('math')||tip.querySelector('a,img,script,style'))throw Error()
 }catch{
  tip.textContent='无法预览此公式，已保留原文。'
 }
 const b=target.getBoundingClientRect(),t=tip.getBoundingClientRect();
 const frame=box.getBoundingClientRect();
 if(frame.left>t.width+22||innerWidth-frame.right>t.width+22){
  tip.style.left=(frame.left>t.width+22?frame.left-t.width-9:frame.right+9)+'px';
  tip.style.top=Math.max(7,Math.min(innerHeight-t.height-7,b.top+(b.height-t.height)/2))+'px';
  return
 }
 const up=b.top-t.height-8;
 const y=up>7?up:Math.min(innerHeight-t.height-7,b.bottom+8);
 tip.style.top=Math.max(7,y)+'px';
 tip.style.left=Math.max(7,Math.min(innerWidth-t.width-7,b.left+(b.width-t.width)/2))+'px'
}
tip.onpointerenter=()=>clearTimeout(leaveMath);
tip.onpointerleave=scheduleHide;
tip.onpointerdown=e=>e.stopPropagation();
feed.addEventListener('scroll',hideMath,{passive:true});
window.addEventListener('resize',hideMath);
window.addEventListener('blur',hideMath);
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&activeMath){e.stopPropagation();hideMath()}},true);
sh.addEventListener('pointerdown',e=>{if(!e.target.closest('.mathSrc,.mathFloat'))hideMath()},true);
function mathTarget(parent,raw,source){
 const item=el(parent,'span','mathSrc',raw);
 item.tabIndex=0;
 item.onpointerenter=item.onfocus=()=>showMath(item,source);
 item.onpointerleave=item.onblur=scheduleHide;
 item.onclick=e=>{if(trusted(e))showMath(item,source)};
 item.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showMath(item,source)}}
}
// No HTML interpretation. Dollar pairs, backslash pairs, inline code and bold only.
function formatProse(parent,raw,depth=0,verbatim=false){
 const escaped=i=>{let n=0;while(i>0&&raw[--i]==='\\')n++;return n%2===1};
 let start=0;
 function flush(to){
  if(to<=start)return;
  const sub=raw.slice(start,to);
  if(verbatim){parent.append(sub);return}
  sub.split(/\n\n+/).forEach((line,n)=>{if(n)el(parent,'span','break');parent.append(line)})
 }
 for(let i=0;i<raw.length;){
  const c=raw[i];
  if(!'$\\*`'.includes(c)||escaped(i)){i++;continue}
  const pair=raw.slice(i,i+2);
  let open,close;
  if(!verbatim&&c==='`'){open=close='`'}
  else if(!verbatim&&pair==='**'&&!depth){open=close=pair}
  else if(pair==='\\('||pair==='\\['){open=pair;close=pair==='\\('? '\\)' : '\\]'}
  else if(c==='$'){open=close=pair==='$$'?'$$':'$'}
  else{i++;continue}
  const from=i+open.length;
  let j=raw.indexOf(close,from);
  while(j>=0&&escaped(j))j=raw.indexOf(close,j+close.length);
  if(j<0||j===from||(open==='$'&&(/\s/.test(raw[from])||/\s/.test(raw[j-1])||raw.slice(from,j).includes('\n')))){
    i+=open.length;continue
  }
  flush(i);
  const body=raw.slice(from,j),end=j+close.length;
  if(open==='`')el(parent,'code','inline',body);
  else if(open==='**')formatProse(el(parent,'strong'),body,1);
  else mathTarget(parent,raw.slice(i,end),body.trim());
  i=start=end
 }
 flush(raw.length)
}
