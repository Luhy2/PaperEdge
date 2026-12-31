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
