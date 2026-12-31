from pathlib import Path
import base64
base=Path(__file__).resolve().parent
js=(base/'panel.src.js').read_text().replace('/*STYLE*/',(base/'extension/ui.css').read_text())
js=js.replace('/*PREFERENCES*/',(base/'preferences.js').read_text()).replace('<!--SETTINGS-->',(base/'settings.html').read_text())
for part in ('floating','snippets','match','attachments','sites'):
    js=js.replace('/*'+part.upper()+'*/',((base/'extension' if part=='sites' else base)/(part+'.js')).read_text())
(base/'extension/panel.js').write_text(js)
svg=(base/'example.svg').read_bytes()
html=(base/'example.html').read_text().replace('<!--PANEL-->','<script data-demo>'+js+'</script>').replace('FIGURE_DATA',base64.b64encode(svg).decode())
(base/'index.html').write_text(html)
