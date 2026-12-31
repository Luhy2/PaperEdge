"""Extract one caption and a preview from a user-selected PDF. Coordinates in PDF points."""
import base64
import io
import re
from contextlib import closing

HEADING = re.compile(r'(?im)^[ \t]*((?:Fig(?:ure)?\.?|图)\s*([1-9]\d{0,2})(?!\d)(?:[ \t]*[:：]|\.[ \t]+|[ \t]+[—–-][ \t]+))')


def _captions(textpage):
    from pypdfium2 import raw
    text = textpage.get_text_bounded()
    for heading in HEADING.finditer(text):
        # The searcher reports PDFium character indices, which can differ from
        # Python string offsets because a single glyph may expand to several letters.
        label = heading.group(1).rstrip()
        with closing(textpage.search(label)) as search:
            found = search.get_next()
            if not found:
                continue
            repeated=bool(search.get_next())
        if repeated:
            # A prose reference may use the very same punctuation.
            prefix=text[heading.start(1):].splitlines()[0][:45].strip()
            with closing(textpage.search(prefix)) as search:
                found=search.get_next()
                if not found or search.get_next():
                    continue
        start = found[0]
        x, bottom, _, top = textpage.get_charbox(start)
        size = max(5.0, top-bottom)
        pieces = []
        prev = bottom
        newline = False
        for i in range(start, min(textpage.count_chars(), start+1300)):
            char = chr(raw.FPDFText_GetUnicode(textpage, i))
            if char in '\n\r':
                newline = True
                continue
            if newline and not char.isspace():
                left, low, _, high = textpage.get_charbox(i)
                if abs(x-left)>40 or prev-low>size*2.8 or low-prev>size or high-low>size*1.8:
                    break
                if HEADING.match(textpage.get_text_range(i, min(24,textpage.count_chars()-i))):
                    break
                bottom,prev=min(bottom,low),low
                pieces.append(' ')
                newline=False
            if char.isprintable():
                pieces.append(char)
        yield int(heading.group(2)),top,bottom,' '.join(''.join(pieces).split())


def extract_pdf(data,number):
    import pypdfium2 as pdf
    if len(data)>22*1024**2 or not data.startswith(b'%PDF-') or not 1<=number<=999:
        raise ValueError('请选可读的编译 PDF，最大 22 MB。')
    with closing(pdf.PdfDocument(data)) as doc:
        if len(doc)>300:
            raise ValueError('PDF 超过 300 页，请粘贴截图。')
        candidates=[]
        for index in range(len(doc)):
            with closing(doc[index]) as page, closing(page.get_textpage()) as tp:
                w,h=page.get_size()
                if not (20<w<10000 and 20<h<10000) or page.get_rotation():
                    continue
                tags=list(_captions(tp))
                for num,top,low,caption in tags:
                    if num!=number:
                        continue
                    upper=min([bottom-4 for _,_,bottom,_ in tags if bottom>top]+[h])
                    lower=max(0,low-8)
                    if upper-lower>36:
                        candidates.append((index,lower,upper,caption))
        if len(candidates)!=1:
            raise ValueError(f'找不到唯一的 Fig. {number} 图注，请粘贴截图。')
        index,lower,upper,caption=candidates[0]
        with closing(doc[index]) as page:
            w,h=page.get_size()
            for side in (1680,1300,960,720):
                scale=min(side/max(w,upper-lower),2600/max(w,h))
                with closing(page.render(scale=scale,crop=(0,lower,0,max(h-upper,0)),
                                         draw_annots=False)) as bitmap:
                    with bitmap.to_pil() as image:
                        buffer=io.BytesIO()
                        image.convert('RGB').save(buffer,'JPEG',quality=90)
                        if buffer.tell()<640000:
                            enc=base64.b64encode(buffer.getvalue()).decode()
                            return dict(page=index+1,caption=caption,image='data:image/jpeg;base64,'+enc)
        raise ValueError('图太大，请粘贴截图。')
