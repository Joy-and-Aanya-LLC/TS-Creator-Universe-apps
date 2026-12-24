"""Copy hand-written static pages (static/*.html) into the published site folder and check every local link resolves.
Usage: python3 copy_static.py OUT_DIR"""
import os, re, shutil, sys
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'static')
OUT = sys.argv[1]
pages = sorted(f for f in os.listdir(SRC) if f.endswith('.html'))
for f in pages:
    shutil.copy(os.path.join(SRC, f), os.path.join(OUT, f))
bad = []
for f in pages:
    text = open(os.path.join(OUT, f), encoding='utf-8').read()
    for ref in re.findall(r'(?:href|src)="([^"#?]+)', text):
        if ref.startswith(('http', 'mailto:')):
            continue
        if not os.path.exists(os.path.normpath(os.path.join(OUT, ref))):
            bad.append((f, ref))
print('copied', len(pages), 'pages; broken links:', bad or 'none')
sys.exit(1 if bad else 0)
