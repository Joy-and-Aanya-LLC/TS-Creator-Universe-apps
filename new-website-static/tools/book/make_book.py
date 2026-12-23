# Build public/book.html from the approved mock-up (index.html of the artifact).
import re, json, sys, os
MOCK, SITE_INDEX, OUT, PAGES_JSON = sys.argv[1:5]
s = open(MOCK, encoding='utf-8').read()
site = open(SITE_INDEX, encoding='utf-8').read()

def rep(old, new, count=1):
    global s
    n = s.count(old)
    assert n == count, (old[:80], n)
    s = s.replace(old, new)

# --- page shell
s = re.sub(r'<title>.*?</title>', '<title>Tiny Star · Books</title>\n<link rel="icon" href="assets/698cbd7ade69afe1ebf265c07af95d49.png">', s, count=1)
s = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', s)
s = re.sub(r'<p class="note">.*?</p>\n', '', s, count=1)
rep('<a class="brand" href="#the-new-member" aria-label="Tiny Star home">', '<a class="brand" href="/" aria-label="Tiny Star home">')
rep('<p class="crumb"><a href="#the-new-member">Books</a>', '<p class="crumb"><a href="/#books">Books</a>')

# --- images: hashed site files live in /assets, the rest in /book-img
rep("const img = f => 'img/' + f;",
    "const img = f => /^(r\\/)?[0-9a-f]{32}/.test(f) ? '/assets/' + f.replace(/^r\\//, '') : '/book-img/' + f;")
s = s.replace("url(img/night-sky-banner.webp)", "url(/book-img/night-sky-2.webp)")
s = s.replace("url(img/night-sky-banner-s.webp)", "url(/book-img/night-sky-banner-s.webp)")
s = s.replace("url(img/avatar-bunny-blue.webp)", "url(/book-img/avatar-bunny-blue.webp)")
s = re.sub(r'src="img/([0-9a-f]{32}[^"]*)"', r'src="/assets/\1"', s)
s = s.replace('src="img/', 'src="/book-img/')
s = s.replace("url(img/paper.webp)", "url(/book-img/paper.webp)")
assert "img/" not in re.sub(r"book-img/|'img/'|/img/", '', s.split('<script>')[0]), 'leftover img/ in markup'

# --- the author page is only for the logged-in young author: not on the public site
rep("if (h === 'vera-m') {", "if (false) {")


SHUF = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>'
# --- logo tile: logo + a row of icons (account, find a book, create), like Poki
old_ic = s[s.find('<div class="ic">'):s.find('</div>', s.find('<div class="ic">')) + 6]
new_ic = ('<div class="ic">\n'
  '        <button type="button" id="pop" aria-label="Popular books"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12.5 2c.6 3-1.2 4.6-2.7 6.2C8.3 9.8 7 11.4 7 14a5 5 0 0 0 10 0c0-1.6-.6-3-1.4-4.1-.2 1.3-.9 2.3-2 2.6.8-3.4-.3-7.3-1.1-10.5z"/></svg></button>\n'
  '        <button type="button" id="find" aria-label="Find a book"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg></button>\n'
  '        <button type="button" id="acct" aria-label="Register or log in" aria-controls="acctp" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg></button>\n'
  '      </div>')
assert old_ic.count('id="acct"') == 1
s = s.replace(old_ic, new_ic, 1)
css = ('.logo .ic{grid-template-columns:1fr 1fr 1fr}'
  '#pop{color:var(--orange)}'
  '.logo .ic svg{width:21px;height:21px}'
  
  '.acctp{position:fixed;inset:0;z-index:40;display:none}.acctp.on{display:block}'
  '.acctp .sh{position:absolute;inset:0;background:rgba(10,20,70,.45)}'
  '.acctp .pn{position:absolute;top:0;bottom:0;left:0;width:min(86vw,340px);padding:22px 20px;background:#fff;box-shadow:6px 0 24px rgba(10,20,70,.25);transform:translateX(-100%);transition:transform .25s ease-out;display:flex;flex-direction:column;gap:12px;overflow:auto}'
  '.acctp.on .pn{transform:none}'
  '.acctp .x{align-self:flex-end;width:40px;height:40px;border:0;border-radius:50%;background:#eef2fb;color:var(--navy);font:900 18px Nunito,sans-serif;cursor:pointer}'
  '.acctp h2{margin:0;font-size:26px;color:var(--navy)}.acctp p{margin:0;font-weight:700;color:var(--soft)}'
  '.acctp .btn{margin-top:4px}.acctp .soon2{margin-top:-4px;font-size:14px;text-align:center}'
  '.avrow{display:flex;align-items:center;justify-content:center;gap:14px;margin:8px 0}.avrow img{width:150px;height:150px;object-fit:contain;border-radius:50%;background:#e3f0ff;border:5px solid var(--gold)}''.shuf{flex:none;width:48px;height:48px;border-radius:50%;border:3px solid var(--gold);background:linear-gradient(#ff9a2e,#ea5a0c);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}.shuf svg{width:24px;height:24px}''.avlab{margin-top:6px!important;font-size:14px}.avname{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 8px 8px 16px;border-radius:999px;background:#f3f8ff;border:2px solid #e3ecfb}.avname b{font:900 20px Grandstander,sans-serif;color:var(--navy);overflow-wrap:anywhere}''.skip{display:block;margin:8px auto 0;font-size:16px}#acct img{width:30px;height:30px;border-radius:50%;object-fit:contain;background:#e3f0ff}''@media (prefers-reduced-motion:reduce){.acctp .pn{transition:none}}\n')
s = s.replace('</style>', css + '</style>', 1)
panel = ('<div class="acctp" id="acctp" aria-hidden="true"><div class="sh" data-close></div>'
  '<div class="pn" role="dialog" aria-modal="true" aria-labelledby="acctt"><button type="button" class="x" data-close aria-label="Close">✕</button>'
  '<div id="av0"><img src="/book-img/logo-bunny.webp" alt="" style="display:block;width:96px;margin:0 auto 6px">'
  '<h2 id="acctt">Join Tiny Star</h2><p>Make your own book and keep your favorite books in one place.</p>'
  '<button type="button" class="btn" id="reg">Register</button>'
  '<button type="button" class="btn alt" id="login">Log in</button><p class="soon2" id="loginsoon" role="status"></p></div>'
  '<div id="av1" hidden><h2 tabindex="-1" id="avt">Meet your avatar</h2>'
  '<div class="avrow"><img id="avimg" src="/book-img/av/bunny-01-512.webp" alt="Your bunny avatar"><button type="button" class="shuf" id="avb" aria-label="Show another bunny">' + SHUF + '</button></div>'
  '<p class="avlab">Your name</p><div class="avname"><b id="avn">HoppingRabbit27</b><button type="button" class="shuf" id="avnb" aria-label="Show another name">' + SHUF + '</button></div>'
  '<button type="button" class="btn" id="keep">Keep it</button><button type="button" class="more skip" id="skip">Skip</button></div>'
  '<div id="av2" class="welc" hidden><img id="wimg" src="/book-img/av/bunny-01-512.webp" alt=""><h2 tabindex="-1" id="wt">You\'re all set!</h2>'
  '<ul><li><i aria-hidden="true">📖</i>Pick up where you left off</li><li><i aria-hidden="true">✏️</i>Change your name anytime</li></ul>'
  '<a class="btn" href="#me" id="seeme">See my profile</a><button type="button" class="btn alt" id="startread">Start reading</button></div>'
  '</div></div>\n')
s = s.replace('<div id="dlg"></div>', '<div id="dlg"></div>\n' + panel, 1)


# --- young reader profile (#me) and welcome step
pjs = open(os.path.join(os.path.dirname(__file__), 'profile_js.txt'), encoding='utf-8').read()
pcss = open(os.path.join(os.path.dirname(__file__), 'profile_css.txt'), encoding='utf-8').read()
s = s.replace('</style>', pcss + '</style>', 1)
rep("let rt; addEventListener('resize'", "const SHUF = '" + SHUF + "';\n" + pjs + "let rt; addEventListener('resize'")
i0 = s.find('function author() {'); i1 = s.find('\nfunction route()', i0)
assert i0 > 0 and i1 > i0
s = s[:i0] + 'function author() {}\n' + s[i1:]
rep("  else { const b = byH[h] || byH['the-new-member'];", "  else if (h.startsWith('cat-') && CATS.some(c => c[0] === h.slice(4))) { cat = h.slice(4); const b = BOOKS.find(x => x.g.includes(cat)) || byH['the-new-member']; if (b !== cur) { cur = b; turn = null; pg = 0; showMore = false; showRep = false; } book(b); document.title = b.t + ' · Tiny Star'; setTimeout(() => $('shelf').scrollIntoView({ block: 'start' }), 60); return; }\n  else { const b = byH[h] || byH['the-new-member'];")
rep("  if (false) {", "  if (h === 'me') { cur = null; profile(); document.title = 'My profile · Tiny Star'; }\n  else if (false) {")
rep("if (b !== cur) { cur = b; pg = 0;", "if (b !== cur) { cur = b; pg = reading[b.h] && reading[b.h].p <= b.n - 1 ? reading[b.h].p : 0;")
rep("  const b = cur, f = $('frame'); if (!f) return;\n", "  const b = cur, f = $('frame'); if (!f) return;\n  if (pg > 0) noteRead(b, pg);\n")
rep('          <button type="button" class="act sndb" data-snd></button>', '          <div class="act tmr" role="timer" aria-label="Reading time"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg><small id="tmrv">${typeof sessSec !== "undefined" && sessBook === b.h ? fmt(sessSec) : "0:00"}</small></div>\n          <button type="button" class="act sndb" data-snd></button>')

# --- preview-only words
rep("<p style=\"margin:10px 0 0;font-size:13px;color:#7a84b8\">In this preview you can search all ${BOOKS.length} books.</p>",
    "<p style=\"margin:10px 0 0;font-size:13px;color:#7a84b8\">Search all ${BOOKS.length} books.</p>")
s, nacct = re.subn(r"\$\('acct'\)\.onclick = \(\) => dialog\(.*?\);\n", ("function acct(on) { const p = $('acctp'); p.classList.toggle('on', on); p.setAttribute('aria-hidden', String(!on)); $('acct').setAttribute('aria-expanded', String(on)); if (on) { $('av0').hidden = false; $('av1').hidden = true; $('av2').hidden = true; p.querySelector('.x').focus(); } else $('acct').focus(); }\n"
  "$('acct').onclick = () => { if (av.n) location.hash = 'me'; else acct(true); };\n"
  "$('pop').onclick = () => { if (!cur) { location.hash = ''; } setTimeout(() => { if (!cur) return; cat = 'picks'; book(cur); $('shelf').scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }); }, 30); };\n"
  "$('acctp').addEventListener('click', e => { if (e.target.closest('[data-close]')) acct(false); });\n"
  "addEventListener('keydown', e => { if (e.key === 'Escape' && $('acctp').classList.contains('on')) acct(false); });\n"
  "$('login').onclick = () => { $('loginsoon').textContent = 'Log in is coming soon.'; };\n"
  "const AVW = ['Jumping', 'Hopping', 'Dancing', 'Sweet', 'Happy', 'Sunny', 'Sparkly', 'Bouncy', 'Cozy', 'Brave', 'Giggly', 'Fluffy', 'Starry', 'Snuggly', 'Twinkly', 'Cheery'];\n"
  "let av = { b: 1, n: '' }; try { av = Object.assign(av, JSON.parse(localStorage.getItem('tsAvatar') || '{}')); } catch (e) {}\n"
  "const avName = () => AVW[Math.floor(Math.random() * AVW.length)] + 'Rabbit' + (10 + Math.floor(Math.random() * 90));\n"
  "// Bunny avatar pictures live in /book-img/av/bunny-NN-256.webp and -512.webp. To add more, just put the next numbers there: the page counts them.\n"
  "let AVN = 22;\n"
  "(function probe(n) { const im = new Image(); im.onload = () => { AVN = Math.max(AVN, n); probe(n + 1); }; im.onerror = () => {}; im.src = '/book-img/av/bunny-' + String(n).padStart(2, '0') + '-256.webp'; })(23);\n"
  "const avSrc = (b, big) => '/book-img/av/bunny-' + String(((b - 1) % AVN + AVN) % AVN + 1).padStart(2, '0') + (big === false ? '-256' : '-512') + '.webp';\n"
  "let pickB = av.b, pickN = av.n || avName();\n"
  "function avDraw() { $('avimg').src = avSrc(pickB); $('avn').textContent = pickN; }\n"
  "function avIcon() { if (av.n) { $('acct').innerHTML = '<img src=\"' + avSrc(av.b, false) + '\" alt=\"\">'; $('acct').setAttribute('aria-label', av.n + ': account'); } }\n"
  "$('reg').onclick = () => { $('av0').hidden = true; $('av1').hidden = false; avDraw(); $('avt').focus(); };\n"
  "$('avb').onclick = () => { let b; do { b = 1 + Math.floor(Math.random() * AVN); } while (b === pickB && AVN > 1); pickB = b; avDraw(); };\n"
  "$('avnb').onclick = () => { let n; do { n = avName(); } while (n === pickN); pickN = n; avDraw(); };\n"
  "function welcome() { av = { b: pickB, n: pickN }; try { localStorage.setItem('tsAvatar', JSON.stringify(av)); } catch (e) {} avIcon(); $('av1').hidden = true; $('av2').hidden = false; $('wimg').src = avSrc(av.b); $('wt').textContent = 'You\u2019re all set, ' + av.n + '!'; $('wt').focus(); }\n"
  "$('keep').onclick = welcome;\n"
  "$('skip').onclick = () => { pickB = 1 + Math.floor(Math.random() * AVN); welcome(); };\n"
  "$('seeme').onclick = () => acct(false);\n"
  "$('startread').onclick = () => acct(false);\n"
  "avIcon();\n"), s, count=1)
assert nacct == 1

s = s.replace("'Free pages'", "'Pages'").replace("' free pages to read here'", "' pages to read here'")
# --- data from the site: Lulu links (hardcover, paperback) by book id
lulu = {a: [b, c] for a, b, c in re.findall(r"'([0-9a-f]{32})': \['(https://www\.lulu\.com[^']*)', '(https://www\.lulu\.com[^']*)'\]", site)}
lulu8 = {k[:8]: v for k, v in lulu.items()}
pages = json.load(open(PAGES_JSON)) if PAGES_JSON != '-' else {}
inject = ("const LULU8 = " + json.dumps(lulu8) + ";\n"
          "const PAGES = " + json.dumps(pages) + ";\n"
          "BOOKS.forEach(b => { const k = b.h.startsWith('b-') ? b.h.slice(2) : String(b.c).replace(/^c\\//, '').slice(0, 8); b.k = k;"
          " const L = LULU8[k]; if (L && !b.lulu) b.lulu = L[1] || L[0];"
          " const P = PAGES[k]; if (P) { b.P = P.p; b.n = P.p.length; b.ar = P.ar; b.s = b.s || 'pages';"
          " if (b.st) b.st = b.st.map(x => x[1] === 'Free pages' ? [x[0], 'Pages', String(b.n - 1), x[3]] : x);"
          " if (b.rows) b.rows = b.rows.map(r => r[0] === 'Flipbook' ? ['Flipbook', (b.n - 1) + ' pages to read here'] : r); } });\n"
          "BOOKS.forEach(b => { byH['b-' + b.k] = byH['b-' + b.k] || b; });\nwindow.TS_BOOKS = BOOKS;\n")
rep("const vera = BOOKS.filter(b => b.a === VERA);", "const vera = BOOKS.filter(b => b.a === VERA);\n" + inject)

# --- flipbook pages: one picture per page when the whole book is there, else the 12-page strip
rep("const ps = i => (i < 0 || i > last) ? 'background-image:none' : `background-image:url(${img(b.s)});background-size:100% ${b.n * 100}%;background-position:0 ${i / last * 100}%`;",
    "const ps = i => (i < 0 || i > last) ? 'background-image:none' : b.P ? `background-image:url(${img(b.P[i])});background-size:100% 100%` : `background-image:url(${img(b.s)});background-size:100% ${b.n * 100}%;background-position:0 ${i / last * 100}%`;")
# words: whole book now, not "free pages"
s = s.replace("' of ' + last + ' free pages'", "' of ' + last")
s = s.replace("'Free preview finished'", "'The end'")
s = s.replace('<h3>Free Preview Finished</h3>', '<h3>The End</h3>')
# preload the next pages so turning is smooth
rep("  $('prev').onclick = () => go(-1); $('next').onclick = () => go(1);",
    "  if (b.P) [p + 1, p + 2, p + 3].forEach(i => { if (b.P[i]) { const im = new Image(); im.src = img(b.P[i]); } });\n  $('prev').onclick = () => go(-1); $('next').onclick = () => go(1);")
s = s.replace('written for this preview', 'written for Tiny Star')
low = s.lower()
assert 'preview' not in low.replace('previous',''), [m.start() for m in re.finditer('preview', low)]
rep("addEventListener('hashchange', route);\nroute();", "addEventListener('hashchange', route);\nwindow.TS_IMG = img;\nroute();")

# logo tile: first cell of the left column, sticks inside that column while scrolling (desktop); phones keep the top bar
rep("/* logo tile stays in the top-left corner on the whole page (desktop); on phones it becomes a fixed top bar */\n.lhead{position:fixed;top:12px;left:max(20px,calc((100vw - 1420px) / 2 + 20px));z-index:25;display:flex;flex-direction:column;gap:10px;width:var(--t)}\naside.lcol{padding-top:calc(var(--t) + var(--g))}",
    "/* logo tile sits in the first cell of the left column and stays in that column track while the page scrolls, over the book tiles (desktop); on phones it becomes a fixed top bar */\n.wrap{position:relative}\n.lhead{position:sticky;top:12px;z-index:25;display:flex;flex-direction:column;gap:10px;width:var(--t);margin:20px 0 calc(-20px - var(--t)) max(20px,calc((100% - 1420px) / 2 + 20px))}\naside.lcol{padding-top:calc(var(--t) + var(--g))}\n.below .shelf{margin-left:calc(-1 * (var(--t) + var(--g)));grid-template-columns:repeat(auto-fill,var(--t));justify-content:start}")
# move the logo tile out of the left column so it can follow the whole page (books fill the left column below the big frame)
i0 = s.index('    <div class="lhead">'); i1 = s.index('    <div id="ltiles"')
LH = s[i0:i1]; s = s[:i0] + s[i1:]
rep('<div class="pg">', '<div class="wrap">\n' + LH + '<div class="pg">')
rep('<div id="below" class="below"></div>', '<div id="below" class="below"></div>\n</div>')
# Create (magic wand) in the logo tile too
rep('<button type="button" id="find"', '<a id="make" href="/create" aria-label="Create your own book" title="Create"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20L15 9"/><path d="M14 4v3M18.5 5.5l-2 2M20 10h-3M12.5 4.5l1 1"/><path d="M6 6l.6 1.4L8 8l-1.4.6L6 10l-.6-1.4L4 8l1.4-.6z" fill="currentColor"/></svg></a><button type="button" id="find"')
rep('.logo .ic{grid-template-columns:1fr 1fr 1fr}', '.logo .ic{grid-template-columns:repeat(4,1fr)}.logo .ic a{color:var(--blue);display:flex;align-items:center;justify-content:center;border-left:2px solid #e8eefc}@media (max-width:760px){.lhead .logo .ic a{width:48px;border-left:0}}')
rep("@media (max-width:760px){:root{--t:96px;--g:12px}.lhead{left:0;right:0;top:0;", "@media (max-width:760px){:root{--t:96px;--g:12px}.below .shelf{margin-left:0;grid-template-columns:repeat(auto-fill,minmax(var(--t),1fr))}.lhead{position:fixed;margin:0;left:0;right:0;top:0;")
rep(".lhead .logo{width:auto;height:52px;display:flex;", ".lhead .logo{width:auto;height:52px;aspect-ratio:auto;display:flex;")
# links from the homepage logo tile: /book#find opens search, /book#join opens Register (or the profile once a bunny is picked)
rep("addEventListener('hashchange', route);\nwindow.TS_IMG = img;\nroute();",
    "addEventListener('hashchange', route);\nwindow.TS_IMG = img;\nconst H0 = location.hash.slice(1);\nif (H0 === 'find' || H0 === 'join') history.replaceState(null, '', location.pathname);\nroute();\nif (H0 === 'find') setTimeout(() => $('find').click(), 60);\nif (H0 === 'join') setTimeout(() => { if (av.n) location.hash = 'me'; else acct(true); }, 60);")

open(OUT, 'w', encoding='utf-8').write(s)
print('ok', len(s))
