import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const excerpt=new Function('txt','caption',readFileSync(new URL('../match.js',import.meta.url),'utf8')+';return matchCaption(txt,caption)');
const caption='Fig. 3: Reduced model and mean temperature profiles for a heated jet';
const src=String.raw`\begin{figure*}[t]
  \includegraphics[width=.71\textwidth]{figures/not_a_number.pdf}
  \caption{Reduced model and mean temperature profiles for a heated jet}
  \label{fig:comparison}
\end{figure*}`;
let doc='% '+src+'\n'+src;
assert.equal(excerpt(doc,caption),src);
assert.equal(excerpt(doc,'Fig. 3: Another figure entirely.'),'');
assert.equal(excerpt(doc+'\n'+src,caption),'');
console.log('Unique figure caption matching OK');
