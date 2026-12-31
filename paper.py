"""Build a bounded manuscript from a user-provided UTF-8 source tree, without running TeX."""
import base64
import io
import posixpath
import re
import stat
import zipfile

MAX_ZIP = 22*1024*1024
MAX_TEX = 8*1024*1024
MAX_FILES = 400
MAX_TEXT = 180000
TOKENS = re.compile(
    r'\\(?:begin\s*\{(?P<literal>verbatim\*?|lstlisting|minted|comment)\}.*?\\end\s*\{(?P=literal)\}'
    r'|verb\*?(?P<delim>[^\w\s]).*?(?P=delim)|[%\\])'
    r'|(?P<note>%[^\n]*(?:\n[ \t]*)?)'
    r'|(?P<end>\\end\s*\{document\})'
    r'|\\(?P<cmd>input|include|subfile|import|subimport)(?![A-Za-z@])\s*'
    r'(?:(?:\{(?P<arg>[^{}\r\n]*)\})|(?P<path>[^\s%{}\\]+))?', re.S)
IMPORT_ARG = re.compile(r'\s*\{([^{}\r\n]*)\}')
DOC = re.compile(r'(?m)^\s*\\(?:documentclass\b|begin\s*\{document\})')

class PaperError(ValueError):
    pass

def clean(path):
    if not isinstance(path,str) or not path or len(path)>480 or any(ord(c)<32 for c in path):
        raise PaperError('文件名无效。')
    path=path.replace('\\','/')
    if path.startswith('/') or ':' in path or '..' in path.split('/'):
        raise PaperError('项目内出现不安全的文件路径。')
    return posixpath.normpath(path)

def read_sources(message):
    files={}
    total=0
    def add(name,data):
        nonlocal total
        name=clean(name)
        if not name.lower().endswith('.tex') or any(p.startswith('.') or p=='__MACOSX' for p in name.split('/')):
            return
        if name in files:raise PaperError('存在重复文件路径，请检查项目包。')
        total+=len(data)
        if len(files)>=MAX_FILES or total>MAX_TEX:raise PaperError('项目超过 400 个 TeX 文件或 8 MB 源码。')
        files[name]=data
    if 'archive' in message:
        raw=base64.b64decode(message['archive'],validate=True)
        if len(raw)>MAX_ZIP:raise PaperError('ZIP 超过 22 MB，请解压后选文件夹。')
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            if len(z.infolist())>8000:raise PaperError('ZIP 条目过多，请选择正文文件夹。')
            for entry in z.infolist():
                if entry.is_dir() or not entry.filename.lower().endswith('.tex'):continue
                if stat.S_ISLNK(entry.external_attr>>16) or entry.flag_bits&1:
                    raise PaperError('项目中的 TeX 文件是链接或已加密。')
                if entry.file_size>MAX_TEX-total:raise PaperError('TeX 源码大于 8 MB。')
                add(entry.filename,z.read(entry))
    else:
        for entry in message.get('files',[]):
            add(entry['name'],entry['text'].encode('utf8'))
    if not files:raise PaperError('没有找到 .tex 源文件。请选择项目源码或 ZIP。')
    return files

def assemble(message):
    files=read_sources(message)
    roots=sorted(files,key=lambda name:(
        not bool(DOC.search(files[name].decode('utf-8','replace'))),
        posixpath.basename(name).lower()!='main.tex',name.count('/'),name))
    main=message.get('main') or roots[0]
    if main not in files:raise PaperError('上次的主文件已不存在，请重新选择。')
    root=posixpath.dirname(main)
    used=[];notes=[];pieces=[];size=0;visits=0
    def emit(text):
        nonlocal size
        size+=len(text)
        if size>MAX_TEXT:raise PaperError('正文超过 18 万字符，请选择单章作为入口。未发送截断稿。')
        pieces.append(text)

    def resolve(path,current,subdir):
        if not path or path.startswith('/') or '\\' in path or ':' in path or '#' in path:return None
        parent=posixpath.dirname(current)
        search=[subdir] if subdir is not None else [root,parent]
        for directory in dict.fromkeys(search):
            name=posixpath.normpath(posixpath.join(directory,path))
            if name.startswith(('../','/')):continue
            if name in files:return name
            if name+'.tex' in files:return name+'.tex'
        return None

    def read(name,stack,subdir=None):
        nonlocal visits
        visits+=1
        if visits>800 or len(stack)>48:raise PaperError('引用过多或嵌套过深。')
        if name in stack:raise PaperError('检测到循环引用：'+' → '.join(stack+[name]))
        try:body=files[name].decode('utf-8-sig',errors='strict').replace('\r\n','\n').replace('\r','\n')
        except UnicodeDecodeError:raise PaperError('请将 '+name+' 转为 UTF-8 后重试。')
        if '\x00' in body:raise PaperError('源文件格式无效。')
        if name not in used:used.append(name)
        if stack:
            body=re.sub(r'(?s)^.*?\\begin\s*\{document\}', '',body,count=1) if re.search(r'(?m)^\s*\\documentclass\s*\[.*?\]\s*\{subfiles\}',body) else body
        includeonly=re.search(r'(?m)^[ \t]*\\includeonly\s*\{([^{}]*)\}',body)
        allowed={n.strip().removesuffix('.tex') for n in includeonly[1].split(',')} if includeonly else None
        pos=0
        for tok in TOKENS.finditer(body):
            if tok.start()<pos:continue
            emit(body[pos:tok.start()]);pos=tok.end()
            if tok['note'] or tok['literal']=='comment':continue
            if tok['end']:
                if not stack:emit(tok[0])
                return
            if not tok['cmd']:
                emit(tok[0]);continue
            cmd=tok['cmd'];ref=(tok['arg'] or tok['path'] or '').strip()
            if cmd=='include' and allowed is not None and ref.removesuffix('.tex') not in allowed:continue
            folder=subdir
            if cmd in ('import','subimport'):
                m=IMPORT_ARG.match(body,pos)
                if not m or ref.startswith('/') or '\\' in ref:
                    notes.append(name+' · 无法展开 '+tok[0][:100]);continue
                folder=posixpath.join(root if cmd=='import' else subdir or posixpath.dirname(name),ref)
                ref=m[1].strip();pos=m.end()
            target=resolve(ref,name,folder)
            if target is None:
                notes.append(name+' · 无法展开 '+tok[0][:100]);emit(body[tok.start():pos]);continue
            emit('\n');read(target,stack+[name],folder);emit('\n')
        emit(body[pos:])
    read(main,[])
    text=''.join(pieces).strip()
    if not text:raise PaperError('正文为空。')
    if not DOC.search(text):notes.append('所选入口没有文档声明，可能只是单章。')
    if re.search(r'\\(?:InputIfFileExists|includefrom|inputfrom|subincludefrom|subinputfrom|subfileinclude)\b',text):
        notes.append('存在非标准导入命令，请检查未展开的内容。')
    result={'main':main,'roots':roots,'used':used,'warnings':list(dict.fromkeys(notes))[:15],
            'text':text,'length':len(text)}
    return result

def attachment(message):
    """Read just PDF text or the main document of a docx. Do not open embedded content."""
    raw=base64.b64decode(message['data'],validate=True)
    if not raw or len(raw)>MAX_ZIP:raise PaperError('附件必须在 22 MB 以内。')
    if message.get('format')=='pdf':
        if not raw.startswith(b'%PDF-'):raise PaperError('PDF 文件格式不正确。')
        import pypdfium2 as pdf
        from contextlib import closing
        with closing(pdf.PdfDocument(raw)) as doc:
            if len(doc)>300:raise PaperError('PDF 超过 300 页。')
            pages=[];length=0;empty=0
            for i in range(len(doc)):
                with closing(doc[i]) as page,closing(page.get_textpage()) as tp:
                    if tp.count_chars()>90000:raise PaperError('PDF 单页文本过长。')
                    part=tp.get_text_bounded().strip()
                    if not part:
                        empty+=1;continue
                    length+=len(part)
                    if length>90000:raise PaperError('PDF 文本超过 9 万字符，请拆分。')
                    pages.append('[p. '+str(i+1)+']\n'+part)
        text='\n\n'.join(pages)
        note='PDF 文字，不含图片'+('，%d 页无文字'%empty if empty else '')
    elif message.get('format')=='docx':
        import xml.etree.ElementTree as xml
        with zipfile.ZipFile(io.BytesIO(raw)) as z:
            item=z.getinfo('word/document.xml')
            if item.file_size>8*1024**2:raise PaperError('Word 文档正文过大。')
            body=z.read(item)
        if b'<!' in body.replace(b'\0',b''):raise PaperError('文档带有不支持的 XML 声明。')
        tree=xml.fromstring(body)
        text='\n'.join(''.join(n.text or '' for n in par.iter() if n.tag.endswith('}t'))
                       for par in tree.iter() if par.tag.endswith('}p'))
        note='Word 正文文字，不含图片和批注'
    else:raise PaperError('此附件类型不支持。')
    if not text.strip():raise PaperError('未读到正文。扫描稿请改用截图。')
    if len(text)>90000:raise PaperError('附件正文超过 9 万字符，请拆分。')
    return {'text':text,'note':note}

def process(message):
    try:
        result=attachment(message) if message.get('op')=='attachment' else assemble(message)
        import json
        if len(json.dumps(result,ensure_ascii=False).encode('utf-8'))>930000:
            raise PaperError('项目清单或正文过大，请选择单章。')
        return result
    except PaperError as e:return {'error':str(e)[:450]}
    except ImportError:return {'error':'PDF 读图依赖未安装，请安装 requirements.txt。'}
    except Exception:return {'error':'无法读取此文件，请检查格式、密码或编码。'}
