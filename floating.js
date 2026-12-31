// Keep the position relative to the available space. Save the preferred size in
// CSS pixels so a smaller viewport can temporarily constrain it without loss.
const head=sh.querySelector('header'),bubble=$('bubble');
const margin=8,minPanelWidth=288,minPanelHeight=300;
function trusted(e){return demo||e.isTrusted}
let position=null,drag=null,ignoreTap=false;
function fitQuestion(){
 input.style.height='auto';
 input.style.height=Math.min(106,Math.max(30,input.scrollHeight))+'px'
}
function available(){
 const r=box.getBoundingClientRect();
 return {x:Math.max(0,root.clientWidth-r.width-2*margin),y:Math.max(0,root.clientHeight-r.height-2*margin)}
}
function place(space=available()){
 if(!position){
  box.style.right=Math.min(22,space.x+margin)+'px';
  box.style.bottom=Math.min(24,space.y+margin)+'px';
  return
 }
 box.style.left=(margin+Math.round(position.x*space.x))+'px';
 box.style.top=(margin+Math.round(position.y*space.y))+'px';
 box.style.right=box.style.bottom='auto'
}
function sizePanel(width,height){
 if(Number.isFinite(width)&&width>=minPanelWidth){
  position.width=width;box.style.setProperty('--panel-width',width+'px')
 }
 if(Number.isFinite(height)&&height>=minPanelHeight){
  position.height=height;box.style.setProperty('--panel-height',height+'px')
 }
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
    position={x:last.x,y:last.y};
    sizePanel(last.width,last.height);place()
  }
 }catch{}
})();
function toggle(){
 finishDrag();hideMath();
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
 const {rect,edge}=drag;
 if(!drag.moved&&Math.hypot(dx,dy)<(edge?1:4))return;
 drag.moved=true;box.classList.add('moving');
 if(!position)position={x:1,y:1};
 let left=rect.left,top=rect.top;
 if(edge){
  // The opposite edge stays fixed. A one-axis drag preserves the other
  // dimension even when that dimension is constrained by the viewport.
  let width,height;
  if(edge.includes('w')){
   width=Math.min(rect.right-margin,Math.max(minPanelWidth,rect.width-dx));
   left=rect.right-width
  }
  if(edge.includes('e'))width=Math.min(root.clientWidth-margin-left,Math.max(minPanelWidth,rect.width+dx));
  if(edge.includes('n')){
   height=Math.min(rect.bottom-margin,Math.max(minPanelHeight,rect.height-dy));
   top=rect.bottom-height
  }
  if(edge.includes('s'))height=Math.min(root.clientHeight-margin-top,Math.max(minPanelHeight,rect.height+dy));
  sizePanel(width,height)
 }else{left+=dx;top+=dy}
 const space=available(),frac=(v,span)=>Math.min(1,Math.max(0,(v-margin)/span));
 if(space.x)position.x=frac(left,space.x);
 if(space.y)position.y=frac(top,space.y);
 place(space);e.preventDefault();e.stopPropagation()
}
function finishDrag(e){
 if(!drag||(e?.pointerId!=null&&e.pointerId!==drag.id))return;
 const d=drag;drag=null;box.classList.remove('moving');
 if(d.moved){ignoreTap=d.handle===bubble;remember()}
 if(d.handle.hasPointerCapture(d.id))d.handle.releasePointerCapture(d.id);
 window.removeEventListener('pointermove',move,true);
 window.removeEventListener('pointerup',finishDrag,true);
 window.removeEventListener('pointercancel',finishDrag,true);
 window.removeEventListener('blur',finishDrag)
}
function bindDrag(handle,edge=''){
 handle.addEventListener('pointerdown',e=>{
  if(!trusted(e)||drag||e.button!==0||e.isPrimary===false||(handle===head&&e.target.closest('button')))return;
  ignoreTap=false;
  drag={id:e.pointerId,px:e.clientX,py:e.clientY,rect:box.getBoundingClientRect(),edge,handle,moved:false};
  if(edge)e.preventDefault();
  try{handle.setPointerCapture(e.pointerId)}catch{}
  window.addEventListener('pointermove',move,true);
  window.addEventListener('pointerup',finishDrag,true);
  window.addEventListener('pointercancel',finishDrag,true);
  window.addEventListener('blur',finishDrag);
  e.stopPropagation()
 });
 handle.addEventListener('lostpointercapture',finishDrag);
}
bindDrag(head);bindDrag(bubble);
for(const edge of ['n','s','w','e','nw','sw','ne','se']){
 const handle=el(box,'div','resize '+edge);
 handle.setAttribute('aria-hidden','true');bindDrag(handle,edge)
}
new ResizeObserver(()=>{
 if(!box.classList.contains('mini')&&input.value)fitQuestion()
}).observe(box);
addEventListener('resize',()=>{finishDrag();place()});
