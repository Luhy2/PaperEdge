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
 hideMath();
 const mini=box.classList.toggle('mini');place();
 if(!mini){
   if(config.hidden&&recordsPane.hidden){input.focus({preventScroll:true});feed.scrollTop=feed.scrollHeight}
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
