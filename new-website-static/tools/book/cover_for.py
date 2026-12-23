import sys,os
from PIL import Image
A='/mnt/project-files/new-website-static/public/assets'; k=sys.argv[1]
best=None
for f in os.listdir(A):
    if not f.startswith(k) or f.split('.')[-1] not in ('webp','jpg','png'): continue
    im=Image.open(os.path.join(A,f))
    if im.size[1]>2*im.size[0]: continue
    if best is None or im.size[0]>best[1]: best=(f,im.size[0])
print(os.path.join(A,best[0]) if best else '')
