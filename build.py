from pathlib import Path
import base64
base=Path(__file__).resolve().parent
js=(base/'panel.src.js').read_text().replace('/*STYLE*/',(base/'extension/ui.css').read_text())
js=js.replace('/*PREFERENCES*/',(base/'preferences.js').read_text()).replace('<!--SETTINGS-->',(base/'settings.html').read_text())
for part in ('agents','math','records','floating','snippets','match','attachments','sites'):
    js=js.replace('/*'+part.upper()+'*/',((base/'extension' if part=='sites' else base)/(part+'.js')).read_text())
logo=base64.b64encode((base/'extension/icons/48.png').read_bytes()).decode()
js=js.replace('/*MATERIALS*/',(base/'materials.js').read_text()).replace('<!--MATERIALS-->',(base/'materials.html').read_text()).replace('/*EXTRACSS*/',(base/'extension/materials.css').read_text())
js=js.replace('/*ACCENT*/',(base/'extension/accent.css').read_text()).replace('<!--HISTORY-->',(base/'history.html').read_text()).replace('PAPER_ICON_DATA',logo)
(base/'extension/panel.js').write_text(js)
vendor=(base/'extension/vendor/katex.min.js').read_text()
license_text=(base/'extension/vendor/KaTeX-LICENSE.txt').read_text()
assert '</script' not in vendor.lower()

svg=(base/'example.svg').read_bytes()
html=(base/'example.html').read_text().replace('<!--PANEL-->','<script>/*'+license_text+'*/\n'+vendor+'</script><script data-demo>'+js+'</script>').replace('FIGURE_DATA',base64.b64encode(svg).decode())
(base/'index.html').write_text(html)
