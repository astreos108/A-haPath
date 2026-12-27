"""Local only. Read one bounded document at a time. No network relationships."""
import base64, hashlib, io, json, os, posixpath, subprocess, sys, tempfile, zipfile
from pathlib import Path
from defusedxml.ElementTree import fromstring
import resource
resource.setrlimit(resource.RLIMIT_FSIZE,(16000000,16000000))
resource.setrlimit(resource.RLIMIT_CPU,(20,22))
def slides(data):
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        if len(z.infolist())>2000 or sum(f.file_size for f in z.infolist())>40000000:
            raise ValueError()
        def xml(name):
            if z.getinfo(name).file_size>3000000: raise ValueError()
            return fromstring(z.read(name))
        def relations(name):
            folder,file=posixpath.split(name)
            target=folder+'/_rels/'+file+'.rels'
            return {r.get('Id'):posixpath.normpath(posixpath.join(folder,r.get('Target'))).lstrip('/')
                    for r in xml(target) if r.get('TargetMode')!='External'} if target in z.namelist() else {}
        def content(path):
            return ' '.join(n.text or '' for n in xml(path).iter() if n.tag.split('}')[-1]=='t')
        pres='ppt/presentation.xml'
        links=relations(pres)
        ids=xml(pres).findall('./{*}sldIdLst/{*}sldId')
        if not 1<=len(ids)<=60: raise ValueError()
        for node in ids:
            path=links[next(v for k,v in node.attrib.items() if k.endswith('}id'))]
            notes=[content(n) for n in relations(path).values() if n.startswith('ppt/notesSlides/')]
            yield content(path)+('\nNotes: '+' '.join(notes) if notes else ''),None
def pdf(data):
    with tempfile.TemporaryDirectory() as tmp:
        file=Path(tmp)/'input.pdf'
        file.write_bytes(data)
        def run(*args):
            return subprocess.check_output(args,stderr=subprocess.DEVNULL,timeout=5)
        info=run('pdfinfo',str(file)).decode()
        count=int(info.split('Pages:')[1].split()[0])
        if not 1<=count<=60 or 'Encrypted:      yes' in info: raise ValueError()
        for i in range(1,count+1):
            pages=['-f',str(i),'-l',str(i)]
            out=Path(tmp)/'page.txt'
            run('pdftotext',*pages,str(file),str(out))
            if out.stat().st_size>100000: raise ValueError()
            run('pdftoppm',*pages,'-scale-to','900','-singlefile','-jpeg',str(file),tmp+'/render')
            yield out.read_text().strip(),base64.b64encode(Path(tmp+'/render.jpg').read_bytes()).decode()
def inspect(data,kind):
    if len(data)>12000000 or kind not in ('pdf','pptx'): raise ValueError()
    pages=[]
    size=0
    for text,image in (pdf if kind=='pdf' else slides)(data):
        size+=len(text.encode())+len(image or '')
        if size>13000000: raise ValueError()
        pages.append(dict(page=len(pages)+1,text=text,image=image,status='extracted' if text.strip() else 'no text',visual='pending' if image else 'PDF export needed'))
    return dict(digest=hashlib.sha256(data).hexdigest(),pages=pages)
if __name__=='__main__':
    if sys.argv[1]=='--stdin':
        print(json.dumps(inspect(sys.stdin.buffer.read(12000001),sys.argv[2]),ensure_ascii=False))
    else:
        for arg in sys.argv[1:]:
            root=Path(arg)
            for f in (root.rglob('*') if root.is_dir() else [root]):
                if f.is_symlink() or f.suffix.lower() not in ['.pdf','.ppt','.pptx'] and root.is_dir(): continue
                try:
                    if f.stat().st_size>12000000: raise ValueError()
                    report=inspect(f.read_bytes(),f.suffix.lower()[1:])
                    for p in report['pages']: p.pop('image')
                    print(json.dumps(dict(name=f.name,**report)))
                except Exception:
                    print(json.dumps(dict(name=f.name,status='Convert to PPTX' if f.suffix.lower()=='.ppt' else 'failed')))
