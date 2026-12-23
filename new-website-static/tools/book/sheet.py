import sys,subprocess,os,tempfile
from PIL import Image,ImageDraw
pdf,out=sys.argv[1],sys.argv[2]
n=int([l for l in subprocess.run(['pdfinfo',pdf],capture_output=True,text=True).stdout.splitlines() if l.startswith('Pages:')][0].split()[1])
want=sorted(set([1,2,3,4,5]+list(range(max(1,n-3),n+1))))
d=tempfile.mkdtemp();ims=[]
for p in want:
    subprocess.run(['pdftoppm','-f',str(p),'-l',str(p),'-scale-to','260','-png',pdf,f'{d}/x'],check=True)
    f=sorted(os.listdir(d))[-1]; im=Image.open(f'{d}/{f}').convert('RGB'); os.remove(f'{d}/{f}')
    dr=ImageDraw.Draw(im); dr.rectangle([0,0,44,22],fill='red'); dr.text((4,4),str(p),fill='white'); ims.append(im)
w=max(i.size[0] for i in ims); h=max(i.size[1] for i in ims)
s=Image.new('RGB',(w*len(ims),h),'white')
for k,i in enumerate(ims): s.paste(i,(k*w,0))
s.save(out); print(n)
