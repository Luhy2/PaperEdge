// Sources remain in tab memory. No file handles or excerpts are written to history.
const mat=$('materials'),MiB=1024*1024;
let linked=null,draft=null,extras=[],reading=false;
const asFile=async f=>f.getFile?await f.getFile():f;
const readUtf=async f=>new TextDecoder('utf-8',{fatal:true}).decode(await f.arrayBuffer());
const maxBytes=22*MiB;
function syncControls(){
 const locked=busy||reading;
 for(const b of mat.querySelectorAll('button,select'))b.disabled=locked;
 $('fullButton').disabled=locked;$('attach').disabled=locked;
 $('fullButton').classList.toggle('linked',!!linked);
 $('fullButton').textContent=linked?'全文 ✓':'材料';
 const chips=$('chips');chips.replaceChildren();
 if(linked){
  const b=el(chips,'button','',linked.doc.used.length+' 个文件 · '+linked.doc.length.toLocaleString()+' 字符');
  b.onclick=()=>showMaterials(true)
 }
 for(const a of extras){
  const b=el(chips,'button','',a.name+' ×');b.title='移除 '+a.name;
  b.disabled=locked;b.onclick=()=>{if(!busy&&!reading){extras=extras.filter(v=>v!==a);syncControls();queueFigure(true)}}
 }
}
function showMaterials(show){
 if(busy||reading)return;
 hideMath();mat.hidden=!show;
 feed.inert=show;$('bottom').inert=show;
 for(const id of ['gear','pastBtn'])$(id).disabled=show;
 if(show){
  draft=linked;paintMaterials();$('materialScroll').scrollTop=0;
  if(linked)$('assembly').scrollIntoView({block:'nearest'})
 }
 else{draft=null;syncControls();input.focus({preventScroll:true});scope();readScope()}
}
function paintMaterials(){
 const out=$('assembly');out.replaceChildren();
 if(draft){
  const info=draft.doc,card=el(out,'div','file');
  el(card,'strong','',draft.source.name+' · '+info.length.toLocaleString()+' 字符');
  const roots=el(card,'select');roots.setAttribute('aria-label','主 TeX 文件');
  for(const root of info.roots)roots.add(new Option(root,root));
  roots.value=info.main;
  roots.onchange=()=>loading(async()=>{draft=await assemble(draft.source,roots.value)});
  details(card,'正文预览 · '+info.used.length+' 个文件',info.used.join('\n')+'\n\n'+info.text);
  if(info.warnings.length)el(card,'div','warn','部分内容未展开\n'+info.warnings.join('\n'));
  const bar=el(card,'div','row');
  el(bar,'button','primary',draft===linked?'已关联 · 返回':info.warnings.length?'使用已读部分':'关联全文').onclick=()=>{
    linked=draft;showMaterials(false)
  };
  el(bar,'button','','重新读取').onclick=()=>loading(async()=>{draft=await assemble(draft.source,info.main)});
  el(bar,'button','','移除').onclick=()=>{draft=linked=null;paintMaterials()}
 }
 const fs=$('files');fs.replaceChildren();
 for(const item of extras){
   const card=el(fs,'div','file');
   details(card,item.name+' · '+item.note+(item.text?' · '+item.text.length+' 字符':''),item.text,item.image);
   el(card,'button','','移除').onclick=()=>{extras=extras.filter(v=>v!==item);paintMaterials();queueFigure(true)}
 }
 $('materialError').textContent='';syncControls()
}
async function loading(fn){
 if(busy||reading||demo)return;
 if(mat.hidden)showMaterials(true);
 const previous=draft;
 reading=true;syncControls();$('materialError').textContent='本机读取中…';
 let err='';
 try{await fn()}catch(e){err=e.message||'无法读取文件。'}
 finally{
  reading=false;paintMaterials();
  if(err){$('materialError').textContent=err;$('materialScroll').scrollTop=$('materialScroll').scrollHeight}
  else if(draft!==previous)$('assembly').scrollIntoView({block:'nearest'});
  else if(extras.length)$('files').scrollIntoView({block:'nearest'})
 }
}
async function folderFiles(source){
 const items=[];let bytes=0,seen=0;
 async function one(f,name){
  if(!/\.tex$/i.test(name)||/(?:^|\/)\./.test(name))return;
  bytes+=f.size;
  if(bytes>8*MiB||items.length>=400)throw Error('请选择更小的正文目录。');
  items.push({name,text:await readUtf(f)})
 }
 async function walk(folder,pre,depth){
  if(depth>24)throw Error('目录层级太深。');
  for await(const [n,h] of folder.entries()){
   if(n.startsWith('.')||n==='node_modules')continue;
   if(++seen>8000)throw Error('文件过多，请选择论文子目录。');
   if(h.kind==='directory')await walk(h,pre+n+'/',depth+1);
   else if(/\.tex$/i.test(n))await one(await h.getFile(),pre+n)
  }
 }
 if(source.folder)await walk(source.folder,'',0);
 else for(const f of source.list)await one(f,f.webkitRelativePath.split('/').slice(1).join('/'));
 return items
}
async function assemble(source,main=''){
 let payload={op:'paper',main};
 if(source.editor){
   const a=await askHost({op:'excerpt',whole:true});
   if(!a.source)throw Error('请重新加载扩展并打开主稿的源码编辑器。');
   payload.files=[{name:'current.tex',text:a.source}];
 }else if(source.folder||source.list)payload.files=await folderFiles(source);
 else{
   const f=await asFile(source.file);
   if(f.size>maxBytes)throw Error('文件超过 22 MB，请解压后选文件夹。');
   if(/\.zip$/i.test(f.name))payload.archive=(await fileURL(f)).split(',')[1];
   else if(/\.tex$/i.test(f.name))payload.files=[{name:f.name,text:await readUtf(f)}];
   else throw Error('请选择 .tex 或 .zip');
 }
 const doc=await askHost(payload);
 return {source,doc}
}
async function chooseFiles(accept,multi,dir=false){
 const type=accept.split(',');
 if(dir&&window.showDirectoryPicker){
  try{const folder=await window.showDirectoryPicker({mode:'read'});return {folder,name:folder.name}}
  catch(e){if(e.name==='AbortError')return null}
 }
 if(!dir&&window.showOpenFilePicker){
  try{return await window.showOpenFilePicker({multiple:multi,types:[{description:'PaperEdge',accept:{'application/octet-stream':type}}]})}
  catch(e){if(e.name==='AbortError')return null}
 }
 return new Promise(resolve=>{
  const f=document.createElement('input');f.type='file';f.multiple=multi;f.accept=accept;
  if(dir)f.webkitdirectory=true;
  f.oncancel=()=>resolve(null);
  f.onchange=()=>resolve(dir?{list:[...f.files],name:f.files[0]?.webkitRelativePath?.split('/')[0]||'目录'}:[...f.files]);
  f.click()
 })
}
async function pickProject(dir){
 const files=await chooseFiles('.tex,.zip',false,dir);if(!files)return;
 const source=dir?files:{file:files[0],name:files[0].name};
 await loading(async()=>{draft=await assemble(source)})
}
async function addFile(handle){
 const f=await asFile(handle);
 if(extras.length>=6)throw Error('本次最多选 6 份附件。');
 if(!f.size||f.size>maxBytes)throw Error('文件为空或超过 22 MB。');
 const ext=f.name.toLowerCase().split('.').pop(),name=f.name.slice(0,180);
 let item={name};
 if(ext==='zip'){
  draft=await assemble({name,file:handle});return
 }else if(['jpg','png','jpeg','webp'].includes(ext)){
   if(f.size>5*MiB||extras.filter(a=>a.image).length>=4)throw Error('每张图最多 5 MB，合计最多 4 张。');
   item.image=await fileURL(f);item.note='图片';
 }else if(['pdf','docx'].includes(ext)){
   const a=await askHost({op:'attachment',format:ext,data:(await fileURL(f)).split(',')[1]});
   item.text=a.text;item.note=a.note;if(ext==='pdf')item.pdf=f;
 }else if(['tex','txt','bib','md','csv','log'].includes(ext)){
   if(f.size>400000)throw Error('文本过大，请选择节选。');
   item.text=await readUtf(f);item.note='原始文字';
   if(!item.text.trim()||item.text.includes('\0')||item.text.length>90000)throw Error('请使用非空 UTF-8 文本，每份最多 9 万字符。')
 }else throw Error('不支持此格式。');
 extras.push(item);if(item.pdf)queueFigure(true)
}
function attachmentPdf(){
 const papers=extras.filter(f=>f.pdf);
 if(papers.length>1&&!cachedPDF)throw Error('本轮有多份 PDF，请点“按图号查 PDF”指定一份。');
 return cachedPDF||papers[0]?.pdf
}
async function addFiles(){
 const files=await chooseFiles('.txt,.tex,.md,.bib,.csv,.log,.pdf,.docx,.png,.jpg,.jpeg,.webp,.zip',true);
 if(!files?.length)return;
 await loading(async()=>{
   const errors=[];
   for(const item of files){
    try{await addFile(item)}catch(e){errors.push(item.name+' · '+e.message)}
   }
   if(errors.length)throw Error(errors.join(' / '))
 });
}
function resetMaterials(){
 selected=baseline=changed='';texFile=null;extras=[];linked=draft=null;pendingImage=null;cachedPDF=null;figRequest=null;preview=null;notice='';
 syncControls();scope()
}
async function checkDocument(){
 if(!linked)return null;
 let latest;
 try{latest=await assemble(linked.source,linked.doc.main)}
 catch(e){throw Error('全文读取失败，请重新关联或移除。'+e.message)}
 const prev=linked.doc;
 if(latest.doc.text!==prev.text||JSON.stringify(latest.doc.used)!==JSON.stringify(prev.used)||JSON.stringify(latest.doc.warnings)!==JSON.stringify(prev.warnings)){
  linked=latest;throw Error('正文已更新。请点「全文 ✓」查看新版本，确认后再次发送。')
 }
 return {text:prev.text,partial:!!prev.warnings.length}
}
$('fullButton').onclick=e=>{if(trusted(e))showMaterials(true)};
$('doneMat').onclick=()=>showMaterials(false);
$('filePaper').onclick=e=>{if(trusted(e))pickProject(false)};
$('folderPaper').onclick=e=>{if(trusted(e))pickProject(true)};
$('addMore').onclick=$('attach').onclick=e=>{if(trusted(e))addFiles()};
$('linkPDF').onclick=async e=>{
 if(!trusted(e))return;
 const files=await chooseFiles('.pdf',false);
 if(files?.length){cachedPDF=await asFile(files[0]);showMaterials(false);queueFigure(true)}
};
mat.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')showMaterials(false)};
if(demo){$('attach').hidden=true;$('fullButton').hidden=true}
