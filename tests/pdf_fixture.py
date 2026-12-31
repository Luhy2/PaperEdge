"""Tiny standalone, two-caption PDF made from synthetic text only."""
def sample():
    stream=b'BT /F1 11 Tf 55 665 Td (Fig. 2 shows something else.) Tj 0 -120 Td (Fig. 1: First) Tj 0 -210 Td (Fig. 2: Second) Tj ET'
    objects=[b'<< /Type /Catalog /Pages 2 0 R >>',
             b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
             b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 500 720] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
             b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
             b'<< /Length %d >>\nstream\n'%len(stream)+stream+b'\nendstream']
    doc=b'%PDF-1.4\n'
    offsets=[]
    for i,item in enumerate(objects,1):
        offsets.append(len(doc))
        doc+=b'%d 0 obj\n'%i+item+b'\nendobj\n'
    offset=len(doc)
    doc+=b'xref\n0 6\n0000000000 65535 f \n'
    doc+=b''.join(b'%010d 00000 n \n'%pos for pos in offsets)
    return doc+b'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n'%offset
