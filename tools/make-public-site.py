#!/usr/bin/env python3
"""Public site, first opening (Joy, Jan 1, 2027): people can read the books and learn about Tiny Star;
signing up, logging in, creating and registering say "Coming Soon".
Makes a copy of docs/website-2.0; the trial site itself is not changed.
Usage: python3 tools/make-public-site.py OUT_FOLDER PUBLIC_ADDRESS [--index]
  PUBLIC_ADDRESS ends with /, for example https://www.thetinystar.com/
  --share-pictures: take the big book pictures (x/, 160 MB) from the trial site next door, so the GitHub address stays small
  --index: let search engines list it (use it only on the real address)"""
import re,shutil,sys
from pathlib import Path
root=Path(__file__).resolve().parent.parent;src=root/'docs/website-2.0';out=Path(sys.argv[1]).resolve();base=sys.argv[2];index='--index' in sys.argv;share='--share-pictures' in sys.argv
assert base.endswith('/') and out!=src and src not in out.parents
if out.exists():shutil.rmtree(out)
# the studios, the admin page and unfinished samples stay on the trial site
shutil.copytree(src,out,ignore=shutil.ignore_patterns('creator-studio-art','creator-studio-draw','creator-studio-v9-ready','admin.html','parents-example.html'))
nw=out/'new-website'
# one Coming Soon page, in the look of the log-in page (yellow for parents, blue for kids)
acc=(nw/'account.html').read_text()
def cut(s,a,b,new,keep_b=False):
    i=s.index(a);j=s.index(b,i);return s[:i]+new+s[j if keep_b else j+len(b):]
soon=acc.replace('<title>Log In · Tiny Star</title>','<title>Coming Soon · Tiny Star</title>')
soon=re.sub(r'<script src="js/ts-account\.js[^"]*"></script>\n?','',soon,count=1)
soon=cut(soon,'<script>function face()','</script>','')
soon=cut(soon,'<main>','</main>','''<main>
  <p class="slo">%SLO%</p>
  <h1>Coming Soon!</h1>
  <div class="card"><img src="../book-img/bun/bunny-13.webp" alt=""><p>%TXT%</p><a class="go" href="../book.html#cat-all" target="_top">Read Books</a></div>
  <p class="new">For grown-ups: <a href="mailto:joy@thetinystar.com">joy@thetinystar.com</a></p>
</main>''')
soon=cut(soon,'<script>face();','</script>','')
i=soon.index('</section>')+len('</section>');soon=soon[:i]+'\n</body>\n</html>\n'
soon=soon.replace('</style>','''.card{display:grid;justify-items:center;gap:10px;padding:18px;border:4px solid #fff;border-radius:28px;background:linear-gradient(180deg,#fffef6,#fff6d6);box-shadow:0 10px 24px rgba(160,95,0,.24);color:#13246e}.card img{width:120px;height:120px;object-fit:contain}.card p{margin:0;font-size:19px}a.go{display:grid;place-items:center;width:100%;text-decoration:none}
</style>''',1).replace('<a href="../index.html"','<a href="../index.html" target="_top"')
def page(kids,slo,txt):
    s=soon.replace('%SLO%',slo).replace('%TXT%',txt)
    return s.replace('<html lang="en">','<html lang="en" class="kids">') if kids else s
K=page(1,'Create My Book','Soon you can make your own book here.')
P=page(0,'Collect My Kids’ Art','Soon you can save your kids’ art here.')
A=page(0,'Sign Up &amp; Log In','Accounts open soon.')
R=page(0,'Register','Registration opens soon.')
for n,h in {'my-page':K,'parents':P,'family':P,'app':P,'account':A}.items():(nw/f'{n}.html').write_text(h)
for f in nw.glob('*-register.html'):
    if f.stat().st_size>1000:f.write_text(R)
# small "Coming Soon" tags on the two big buttons, in the book page's panel and menus
css='''<style>/* public opening: Coming Soon */.mb-btn,.nb-btn{overflow:visible!important}.mb-btn::after,.nb-btn::after,.mec::after,.ab-go::after{content:"Coming Soon";position:absolute;right:6px;top:-13px;z-index:3;padding:3px 11px 4px;border:2px solid #fff;border-radius:99px;background:#1a55d3;color:#fff;font:900 13px/1.3 TSText,system-ui,sans-serif;white-space:nowrap;transform:rotate(3deg);box-shadow:0 3px 6px rgba(10,20,90,.3);pointer-events:none}.nb-btn,.mec,.ab-go{position:relative}.mec::after{top:8px;right:8px}.melogin{display:none!important}</style>'''
for n in('index.html','book.html'):
    f=out/n;s=f.read_text();i=s.rindex('</head>') if s.count('</head>')==1 else s.index('</head>');f.write_text(s[:i]+css+s[i:])
# this page is for everyone: the old contact page goes away with the old site
old='https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/website-2.0/'
for f in [*out.rglob('*.html'),*out.rglob('*.js')]:
    s=t=f.read_text();t=t.replace(old,base).replace('https://thetinystar.com/contact','mailto:joy@thetinystar.com')
    if index and f.parent!=nw or index and f.name in('about.html','programs.html','school-program.html','home-program.html','online-program.html','creator-studio.html'):t=re.sub(r'<meta name="robots" content="noindex[^"]*">','',t)
    if t!=s:f.write_text(t)
f=nw/'school-program.html';s=f.read_text();t=s.replace('Register by Dec. 13 for the January 2027 session!','Registration opens soon!');assert s!=t;f.write_text(t)
# a signed-in phone from the trial must not open the account panel
f=out/'js/ts-panel.js';s=f.read_text();a='function signedIn(){try{';assert s.count(a)==1;f.write_text(s.replace(a,'function signedIn(){return false;try{'))
if share:
    f=out/'book.html';s=f.read_text();n=s.count('"x/');assert n>100;f.write_text(s.replace('"x/','"../website-2.0/x/'));shutil.rmtree(out/'x');print('shared pictures:',n)
left=[str(f.relative_to(out)) for f in out.rglob('*.html') if re.search(r'creator-studio-(v9|draw|art)|ts-account\.js',f.read_text())]
print('pages that still load accounts or the studio:',left)
