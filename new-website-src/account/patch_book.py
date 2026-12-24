# Wires book.html (the static site's book + profile page) to the family account (ts-account.js).
# Run: python3 patch_book.py <path to public/book.html>. Each change must match exactly once; nothing else is touched.
import sys, re
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
if 'ts-account.js' in s:
    sys.exit('already wired')
def rep(o, n):
    global s
    c = s.count(o)
    if c != 1: sys.exit(f'COUNT {c}: {o[:100]}')
    s = s.replace(o, n)

# 1. load the account script in <head>, before the page's router reads the address
rep('</head>', '<script src="/js/qrcode.js"></script>\n<script src="/js/ts-account.js"></script>\n</head>')

# 2. Register / Log in: the grown-up's email link
rep("$('reg').onclick = () => { $('av0').hidden = true; $('av1').hidden = false; avDraw(); $('avt').focus(); };",
    "$('reg').onclick = () => { acct(false); TSAcct.open('register'); };")
rep("$('login').onclick = () => { $('loginsoon').innerHTML = 'Log in is coming soon. Tap <b>Register</b> to get your bunny now.'; };",
    "$('login').onclick = () => { acct(false); TSAcct.open('login'); };")
rep('<p class="acfine">For now, your bunny and reading list stay on this device.</p>',
    '<p class="acfine">Reading is free for everyone. A grown-up\'s account keeps your bunny, your reading record and your own books.</p>')

# 3. reading record: also to the account
rep("const saveReading = () => { try { localStorage.setItem(RL, JSON.stringify(reading)); } catch (e) {} };",
    "const saveReading = () => { try { localStorage.setItem(RL, JSON.stringify(reading)); } catch (e) {} if (window.TSAcct) TSAcct.saveReading(reading); };")
rep("addEventListener('pagehide', saveReading);",
    "addEventListener('pagehide', () => { saveReading(); if (window.TSAcct) TSAcct.flushReading(); });")

# 4. choosing the bunny also saves it to the young author
rep("function welcome() { av = { b: pickB, n: pickN }; try { localStorage.setItem('tsAvatar', JSON.stringify(av)); } catch (e) {} avIcon();",
    "function welcome() { av = { b: pickB, n: pickN }; try { localStorage.setItem('tsAvatar', JSON.stringify(av)); } catch (e) {} avIcon(); if (window.TSAcct) TSAcct.setAvatar(av.b, av.n);")

# 5. after the sign-in link: the young author, the bunny, then the reading record and My creations
rep("$('seeme').onclick = () => acct(false);\n$('startread').onclick = () => acct(false);\navIcon();",
    r"""$('seeme').onclick = () => acct(false);
$('startread').onclick = () => acct(false);
avIcon();
let meTab = 'read', meStats = null;
function syncAcct() {
  TSAcct.loadReading(reading).then(r => { if (r && r !== reading) { reading = r; try { localStorage.setItem(RL, JSON.stringify(reading)); } catch (e) {} } if (location.hash === '#me') profile(); });
  TSAcct.loadCreations().then(list => { if (list) { try { localStorage.setItem('tsCreations', JSON.stringify(list)); } catch (e) {} if (location.hash === '#me') profile(); } });
  TSAcct.loadStats().then(st => { meStats = st; if (location.hash === '#me') profile(); });
}
if (TSAcct.linkError()) TSAcct.open('login');
TSAcct.ready.then(() => {
  if (!TSAcct.signedIn()) return;
  TSAcct.needChild(c => {
    if (c.avatar && c.nickname) { av = { b: c.avatar, n: c.nickname }; try { localStorage.setItem('tsAvatar', JSON.stringify(av)); } catch (e) {} avIcon(); syncAcct(); if (TSAcct.justSignedIn() || location.hash === '#me') profile(); }
    else { pickB = av.b || 1 + Math.floor(Math.random() * AVN); pickN = av.n || avName(); acct(true); $('av0').hidden = true; $('av1').hidden = false; avDraw(); $('avt').focus(); syncAcct(); }
  });
});""")

# 6. the profile page, laid out like a channel page: banner, bunny + name, one line of numbers, two tabs
a = s.index('function profile() {')
b = s.index("  meMsg = '';\n", a)
s = s[:a] + r"""function profile() {
  if (!av.n) { location.hash = ''; return; }
  const acc = window.TSAcct && TSAcct.signedIn(), kid = acc ? TSAcct.child() : null;
  const list = Object.entries(reading).filter(([h]) => byH[h]).sort((a, b) => b[1].t - a[1].t);
  const mins = Math.round(list.reduce((s, [, r]) => s + (r.s || 0), 0) / 60);
  let crea = []; try { crea = JSON.parse(localStorage.getItem('tsCreations') || '[]') || []; } catch (e) {} if (!Array.isArray(crea) || !acc) crea = [];
  const hm = m => m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min';
  const pubB = crea.filter(c => c.type === 'book' && c.status !== 'private').length, pubD = crea.filter(c => c.type === 'drawing' && c.status !== 'private').length;
  const cmin = meStats ? Math.round(meStats.createSec / 60) : 0;
  const shown = kid ? TSAcct.authorName(kid) : av.n;
  const picks = BOOKS.filter(x => !reading[x.h] && x.a !== VERA).slice(0, 6);
  const stat = (n, t) => `<span><b>${n}</b> ${t}</span>`;
  const st = [stat(list.length, list.length === 1 ? 'book read' : 'books read'), stat(hm(mins), 'reading')].concat(acc ? [stat(pubB, pubB === 1 ? 'book published' : 'books published'), stat(pubD, pubD === 1 ? 'drawing published' : 'drawings published'), stat(hm(cmin), 'creating')] : []).join('<i aria-hidden="true">·</i>');
  const studio = `<div class="mestudio2"><button type="button" class="msc msc1" id="mepubb"><span class="mscart"><img src="/game/img/book.webp" alt=""></span><b class="mscrib">Publish your book</b><small>23+ pages</small><span class="msteps"><i>Scan</i><i>Read aloud</i><i>Animate</i><i>Publish</i></span><span class="mgo">Start</span></button><button type="button" class="msc msc2" id="mepubd"><span class="mscart"><img src="/book-img/logo-bunny.webp" alt=""></span><b class="mscrib">Publish your drawing</b><small>1 page</small><span class="msteps"><i>Scan</i><i>Read aloud</i><i>Animate</i><i>Share</i></span><span class="mgo">Start</span></button></div>`;
  const STAT = { submitted: 'Waiting for Tiny Star', approved: 'Published', rejected: 'Needs a fix', private: 'Only us' };
  const readGrid = list.length ? `<div class="me3grid">${list.map(([h, r]) => `<button type="button" class="me2bk" data-go="${h}" aria-label="Read ${esc(byH[h].t)}"><span class="me2im"><img src="${img(byH[h].c)}" alt="" loading="lazy"><span class="tag">${CLOCKI}${ago(r.t)}</span></span><b>${esc(byH[h].t)}</b></button>`).join('')}</div>`
    : `<div class="me2empty"><img src="/book-img/logo-bunny.webp" alt=""><div><b>No books yet!</b><span>Pick a book and start reading.</span></div></div><div class="me3grid">${picks.map(b => `<button type="button" class="me2bk" data-go="${b.h}" aria-label="Read ${esc(b.t)}"><span class="me2im"><img src="${img(b.c)}" alt="" loading="lazy"></span><b>${esc(b.t)}</b></button>`).join('')}</div>`;
  const creaGrid = !acc ? `<div class="me2empty"><img src="/book-img/logo-bunny.webp" alt=""><div><b>Ready to create?</b><span>A grown-up signs up once, then you can publish your own books and drawings.</span></div></div><button type="button" class="btn" id="mesign">Sign up with a grown-up</button>`
    : (crea.length ? `<div class="me3grid">${crea.map(c => `<a class="me2bk" href="${esc(c.url || '#')}" target="_blank" rel="noopener"><span class="me2im"><img src="${esc(c.img || '')}" alt="" loading="lazy"><span class="tag">${c.type === 'book' ? 'Book' : 'Drawing'}</span></span><b>${esc(c.title || '')}</b><small class="me3st">${esc(STAT[c.status] || '')}</small></a>`).join('')}</div>`
      : `<div class="me2empty"><img src="/book-img/logo-bunny.webp" alt=""><div><b>Nothing here yet!</b><span>Publish a drawing or a book, and it will show up here.</span></div></div>`) + studio;
  $('mepn').innerHTML = `
  <section class="me3" aria-labelledby="men">
    <div class="me3ban" aria-hidden="true"><img src="/book-img/logo-bunny.webp" alt=""></div>
    <div class="me3head">
      <img class="me3ava" src="${avSrc(av.b)}" alt="Your bunny">
      <div class="me3who">
        ${renaming ? `<div class="avname"><b id="men">${esc(pendName)}</b><button type="button" class="shuf" id="menb" aria-label="Show another name">${SHUF}</button></div>
          <div class="merow"><button type="button" class="btn" id="mesave">Save name</button><button type="button" class="btn alt" id="mecancel">Cancel</button></div>`
        : `<h1 id="men">${esc(shown)}</h1><p class="me3handle">${kid ? '@' + esc(av.n) : 'Your bunny is saved on this device'}${acc && TSAcct.kids().length > 1 ? ' · <button type="button" class="me3sw" id="mesw">Switch author</button>' : ''}</p>`}
        <p class="me3stats">${st}</p>
      </div>
      <button type="button" class="me2dots" id="medots" aria-label="Profile options" aria-expanded="${meMenu}">${DOTS}</button>
      ${meMenu ? `<div class="me2menu"><button type="button" id="meedit">${EDIT}<span>Change my bunny name</span></button>${acc ? `<button type="button" id="meout">${OUTI}<span>Log out</span></button><button type="button" id="medel" class="del">${BINI}<span>Delete account</span></button>` : `<button type="button" id="mein">${OUTI}<span>Log in with a grown-up</span></button>`}</div>` : ''}
    </div>
    <p class="memsg" id="memsg" role="status">${esc(meMsg)}</p>
    <div class="me3tabs" role="tablist"><button type="button" role="tab" id="metr" aria-selected="${meTab === 'read'}">Books I read <span>${list.length}</span></button><button type="button" role="tab" id="metc" aria-selected="${meTab === 'crea'}">My creations <span>${crea.length}</span></button></div>
    <div class="me3pane" role="tabpanel">${meTab === 'read' ? readGrid : creaGrid}</div>
  </section>`;
"""+ s[b:]
rep("""  $('medots').onclick = () => { meMenu = !meMenu; profile(); };""",
    """  $('medots').onclick = () => { meMenu = !meMenu; profile(); };
  $('metr').onclick = () => { meTab = 'read'; profile(); }; $('metc').onclick = () => { meTab = 'crea'; profile(); };
  if ($('mepubb')) $('mepubb').onclick = () => TSAcct.publishBook();
  if ($('mepubd')) $('mepubd').onclick = () => TSAcct.publishDrawing();
  if ($('mesign')) $('mesign').onclick = () => TSAcct.open('register');
  if ($('mesw')) $('mesw').onclick = () => TSAcct.switchKid(c => { av = { b: c.avatar || 1, n: c.nickname || avName() }; try { localStorage.setItem('tsAvatar', JSON.stringify(av)); localStorage.removeItem(RL); localStorage.removeItem('tsCreations'); } catch (e) {} reading = {}; meStats = null; avIcon(); syncAcct(); profile(); });""")
rep("""    $('meout').onclick = () => { meMenu = false; meMsg = 'Log out is coming soon.'; profile(); };
    $('medel').onclick = () => { meMenu = false; meMsg = 'Delete account is coming soon.'; profile(); };""",
    """    if ($('meout')) $('meout').onclick = () => { meMenu = false; TSAcct.logOut(); };
    if ($('medel')) $('medel').onclick = () => { meMenu = false; profile(); TSAcct.deleteAccount(); };
    if ($('mein')) $('mein').onclick = () => { meMenu = false; profile(); TSAcct.open('login'); };""")
rep("""    $('mesave').onclick = () => { av.n = pendName; try { localStorage.setItem('tsAvatar', JSON.stringify(av)); } catch (e) {} renaming = false;""",
    """    $('mesave').onclick = () => { av.n = pendName; try { localStorage.setItem('tsAvatar', JSON.stringify(av)); } catch (e) {} if (window.TSAcct) TSAcct.setAvatar(av.b, av.n); renaming = false;""")

# 7. look for the channel-style profile (starry blue banner, warm yellow, Maya's bunny)
CSS = """
.me3{display:flex;flex-direction:column}
.me3ban{position:relative;height:190px;border-radius:26px;overflow:hidden;background:radial-gradient(circle at 18% 30%,rgba(255,255,255,.9) 0 1.5px,transparent 2.5px),radial-gradient(circle at 62% 22%,rgba(255,236,150,.95) 0 2px,transparent 3px),radial-gradient(circle at 82% 64%,rgba(255,255,255,.8) 0 1.5px,transparent 2.5px),radial-gradient(circle at 36% 72%,rgba(255,236,150,.9) 0 2px,transparent 3px),radial-gradient(circle at 50% 120%,#3d6fe0 0%,#1a2f9a 45%,#101c6b 100%);box-shadow:inset 0 -6px 0 rgba(255,200,60,.55)}
.me3ban img{position:absolute;right:24px;bottom:-6px;height:140px;filter:drop-shadow(0 6px 10px rgba(0,0,0,.25))}
.me3head{position:relative;display:flex;align-items:center;gap:28px;padding:0 10px;margin-top:-70px}
.me3ava{flex:none;width:184px;height:184px;border-radius:50%;object-fit:cover;border:6px solid #ffd23f;background:#fff;box-shadow:0 10px 0 -4px rgba(15,42,150,.15)}
.me3who{flex:1;min-width:0;padding-top:70px}
.me3who h1{margin:0;font:900 clamp(28px,3vw,40px)/1.1 Grandstander,sans-serif;color:#13246e;overflow-wrap:anywhere}
.me3handle{margin:4px 0 0;font-weight:800;color:#4a5ba8}
.me3sw{border:0;background:none;padding:0;font:inherit;color:#ea5a0c;text-decoration:underline;cursor:pointer}
.me3stats{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:10px 0 0;font-weight:700;color:#2b3a86}
.me3stats b{color:#13246e;font-weight:900}.me3stats i{font-style:normal;color:#f0a400;font-weight:900}
.me3head .me2dots{position:absolute;top:78px;right:4px}.me3head .me2menu{top:126px;right:4px}
.me3tabs{display:flex;gap:6px;margin:20px 0 16px;border-bottom:3px solid #ffe08a}
.me3tabs button{position:relative;padding:10px 18px 12px;border:0;background:none;font:900 19px Nunito,sans-serif;color:#4a5ba8;cursor:pointer}
.me3tabs button span{display:inline-block;min-width:26px;margin-left:6px;padding:1px 8px;border-radius:999px;background:#e6efff;color:#13246e;font-size:15px}
.me3tabs button[aria-selected=true]{color:#13246e}.me3tabs button[aria-selected=true]::after{content:'';position:absolute;left:10px;right:10px;bottom:-3px;height:5px;border-radius:5px;background:#ff8a00}
.me3tabs button[aria-selected=true] span{background:#ffd23f}
.me3grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:18px;margin-bottom:18px}
.me3st{font-weight:800;font-size:13px;color:#ea5a0c}
.me3pane a.me2bk .me2im{border:5px solid #ffc93c;box-shadow:0 8px 18px rgba(15,42,150,.2),0 0 0 3px #fff}
.me3pane a.me2bk:nth-child(3n+2) .me2im{border-color:#ff8a00}.me3pane a.me2bk:nth-child(3n) .me2im{border-color:#4f8cff}
.me3pane .mestudio2{margin-top:8px}.me3pane .msc{border:0;cursor:pointer;font:inherit;text-align:center}
.me3pane > .btn{align-self:flex-start}
@media (max-width:700px){.me3ban{height:120px}.me3ban img{height:100px}.me3head{flex-direction:column;align-items:center;text-align:center;gap:6px;margin-top:-64px}.me3ava{width:136px;height:136px}.me3who{padding-top:0}.me3stats{justify-content:center}.me3head .me2dots{top:66px}.me3grid{grid-template-columns:repeat(2,minmax(0,1fr))}.me3tabs button{flex:1;font-size:16px;padding:10px 6px}}
"""
i = s.index('</style>')
s = s[:i] + CSS + s[i:]
open(p, 'w', encoding='utf-8').write(s)
print('wired', len(s))
