from pathlib import Path
import tempfile,json,subprocess,re
from pdf_fixture import sample
import pypdfium2 as pdfium
ROOT=Path(__file__).resolve().parents[1]
js=(ROOT/'panel.src.js').read_text()
snippets=(ROOT/'snippets.js').read_text()
source=js[js.index('function fake('):js.index('async function stage(')]
program=source+'\n'+snippets+r"""
const assert=require('node:assert/strict');
const row={replaceChildren(){}},pieces=[];function formatProse(){}
function el(p,tag,cls,text){return {setAttribute(){}}}
snippet=(row,code,lang,title)=>pieces.push(code);
const latex=String.raw`\begin{align}
  y &= \frac{a}{b} \\
  z &= x \quad (5\%) % <test>
\end{align}`;
renderReply(row,'描述\n```latex 公式\n'+latex+'\n```\n另一个\n```text 正文\n正文\n```');
assert.deepEqual(pieces,[latex,'正文']);
renderReply(row,'```latex\nunfinished');assert.equal(pieces.length,2);
pieces.length=0;
for(const q of ['Fig. 3','公式','正文'])renderReply(row,fake('cx',q,{}));
assert.equal(pieces.length,5);
console.log(JSON.stringify(pieces));
"""
parts=json.loads(subprocess.check_output(['node','-e',program]))
with tempfile.TemporaryDirectory() as folder:
 d=Path(folder);(d/'figures').mkdir()
 (d/'figures/profiles.pdf').write_bytes(sample())
 src=r'''\documentclass{article}
\usepackage{amsmath,graphicx}
\begin{document}
'''+'\n\n'.join(parts)+r'''
\end{document}'''
 (d/'example.tex').write_text(src)
 r=subprocess.run(['tectonic','--only-cached','--keep-logs','example.tex'],cwd=d,capture_output=True,text=True,timeout=22)
 if r.returncode: print((r.stdout+r.stderr)[-550:]);r.check_returncode()
 doc=pdfium.PdfDocument(d/'example.pdf'); txt=' '.join(p.get_textpage().get_text_bounded() for p in doc)
 assert '??' not in txt
 print('5 demo blocks compiled, references resolved. LaTeX code preserved including escapes, indentation and math.')
