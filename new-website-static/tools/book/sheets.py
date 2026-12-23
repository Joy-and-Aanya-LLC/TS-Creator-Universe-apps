# sheets.py out.png id1 id2 ... : one row per book, first 4 + last 5 pages, small thumbnails
import sys,subprocess,os,tempfile
from PIL import Image,ImageDraw
out=sys.argv[1]; ids=sys.argv[2:]; rows=[]
for k in ids:
    pdf=f'/home/user/work/pdfs/{k}.pdf'
    n=int([l for l in subprocess.run(['pdfinfo',pdf],capture_output=True,text=True).stdout.splitlines() if l.startswith('Pages:')][0].split()[1])
    want=sorted(set([1,2,3,4,5]+list(range(max(1,n-4),n+1))))
    d=tempfile.mkdtemp(); ims=[]
    for p in want:
        subprocess.run(['pdftoppm','-f',str(p),'-l',str(p),'-scale-to','190','-png',pdf,f'{d}/x'],check=True)
        f=sorted(os.listdir(d))[-1]; im=Image.open(f'{d}/{f}').convert('RGB'); os.remove(f'{d}/{f}')
        im=im.resize((190,190)); dr=ImageDraw.Draw(im); dr.rectangle([0,0,40,16],fill='red'); dr.text((3,3),f'{p}/{n}',fill='white'); ims.append(im)
    row=Image.new('RGB',(190*len(ims)+120,190),'white'); dr=ImageDraw.Draw(row); dr.text((4,80),k,fill='black')
    for i,im in enumerate(ims): row.paste(im,(120+i*190,0))
    rows.append(row)
W=max(r.size[0] for r in rows); s=Image.new('RGB',(W,190*len(rows)+4*len(rows)),'white')
for i,r in enumerate(rows): s.paste(r,(0,i*194))
s.save(out)
