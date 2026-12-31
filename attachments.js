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
