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
 const content=el(pre,'code');
 const env=code.trim().match(/^\\begin\{(equation\*?|align\*?|gather\*?)\}([\s\S]+)\\end\{\1\}$/);
 if(env){
  const inner=env[2].replace(/\\label\{[^{}]+\}/g,'').trim();
  const mode=env[1].startsWith('align')?'aligned':env[1].startsWith('gather')?'gathered':'';
  mathTarget(content,code,mode?'\\begin{'+mode+'}'+inner+'\\end{'+mode+'}':inner)
 }else formatProse(content,code,0,true);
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
   const prose=text.join('\n').trim();if(prose)formatProse(el(row,'div','prose'),prose);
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
