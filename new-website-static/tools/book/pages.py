# Usage: pages.py <outroot> <jsonfile> <id8> <pdf> <exclude comma list or -> [cover image]
import sys, subprocess, os, json, tempfile, shutil
from PIL import Image
outroot, jf, k, pdf, excl = sys.argv[1:6]
cover = sys.argv[6] if len(sys.argv) > 6 else None
info = subprocess.run(['pdfinfo', pdf], capture_output=True, text=True).stdout
n = int([l for l in info.splitlines() if l.startswith('Pages:')][0].split()[1])
w, h = [float(x) for x in [l for l in info.splitlines() if l.startswith('Page size:')][0].split(':')[1].split('pts')[0].split('x')]
ex = set() if excl == '-' else {int(x) for x in excl.split(',')}
keep = [p for p in range(1, n + 1) if p not in ex]
od = os.path.join(outroot, k); shutil.rmtree(od, ignore_errors=True); os.makedirs(od)
W = 720; H = round(W * h / w)
tmp = tempfile.mkdtemp(); files = []
def save(im, i):
    im = im.convert('RGB').resize((W, H), Image.LANCZOS)
    name = f'{i:02d}.webp'; im.save(os.path.join(od, name), 'WEBP', quality=68, method=6); files.append(f'p/{k}/{name}')
i = 0
if cover:
    save(Image.open(cover), i); i += 1
for p in keep:
    subprocess.run(['pdftoppm', '-f', str(p), '-l', str(p), '-scale-to-x', str(W), '-scale-to-y', '-1', '-png', pdf, f'{tmp}/x'], check=True)
    f = os.path.join(tmp, sorted(os.listdir(tmp))[0]); save(Image.open(f), i); os.remove(f); i += 1
d = json.load(open(jf)) if os.path.exists(jf) else {}
d[k] = {'p': files, 'ar': f'800 / {round(800 * h / w)}', 'src': os.path.basename(pdf), 'excluded': sorted(ex), 'pdf_pages': n}
json.dump(d, open(jf, 'w'), indent=1)
print(k, len(files), 'pages', sum(os.path.getsize(os.path.join(od, x)) for x in os.listdir(od)) // 1024, 'KB')
