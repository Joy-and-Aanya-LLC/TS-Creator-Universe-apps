# Adds Joy's "Star creator page" (Dec 24, 2026) to the website profile in public/book.html:
# the bunny picker (the Star page's 6 crayon bunnies are bunny-01..06) and background colours, a tap-to-change avatar,
# the two big tiles "Publish my drawing" / "Publish my book", and the book screen
# ("My book is ready" / "Help me get my 23+ pages ready" with the pages video).
# Run: python3 patch_creator.py <path to public/book.html>. Each change must match exactly once.
import sys
p = sys.argv[1]
s = open(p, encoding='utf-8').read()
if 'ts-creator-css' in s:
    sys.exit('already patched')
def rep(o, n):
    global s
    c = s.count(o)
    if c != 1: sys.exit(f'COUNT {c}: {o[:100]}')
    s = s.replace(o, n)

STARS = "radial-gradient(circle at 18% 30%,rgba(255,255,255,.9) 0 1.5px,transparent 2.5px),radial-gradient(circle at 62% 22%,rgba(255,236,150,.95) 0 2px,transparent 3px),radial-gradient(circle at 82% 64%,rgba(255,255,255,.8) 0 1.5px,transparent 2.5px),radial-gradient(circle at 36% 72%,rgba(255,236,150,.9) 0 2px,transparent 3px)"
CSS = """<style id="ts-creator-css">
.me4ava{position:relative;flex:none;padding:0;border:0;background:none;border-radius:50%;cursor:pointer}
.me4ava:focus-visible{outline:4px solid #ff8a00;outline-offset:4px}
.me4pen{position:absolute;right:6px;bottom:8px;width:46px;height:46px;border-radius:50%;background:#2f5bd8;border:3px solid #ff8a00;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.me4pen svg{width:22px;height:22px}
.me3ban.mebg{background:""" + STARS + """,var(--mebg)}
.me4pick{margin:4px 0 6px;padding:18px 20px;border-radius:24px;background:#f3f7ff;border:4px solid #c9dcff}
.me4pick h2{margin:0 0 10px;font:900 20px/1.2 Grandstander,Nunito,sans-serif;color:#13246e}
.me4avs{display:grid;grid-template-columns:repeat(auto-fill,minmax(70px,1fr));gap:10px;max-height:252px;overflow:auto;padding:4px;margin-bottom:16px}
.me4av{aspect-ratio:1;border-radius:50%;border:4px solid transparent;background:#fff;padding:0;overflow:hidden;cursor:pointer}
.me4av img{width:100%;height:100%;object-fit:cover;display:block}
.me4av.on{border-color:#ff8a00}
.me4bgs{display:flex;flex-wrap:wrap;gap:12px}
.me4sw{width:54px;height:54px;border-radius:14px;border:4px solid #fff;cursor:pointer;box-shadow:0 0 0 2px #c9d6f5;padding:0}
.me4sw.on{border-color:#ffd23f;box-shadow:0 0 0 3px #13246e}
.me4tiles{display:grid;grid-template-columns:repeat(2,minmax(0,250px));gap:20px;margin:2px 0 22px}
.me4t{border-radius:26px;padding:14px 12px 16px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:10px;aspect-ratio:1;box-shadow:0 6px 0 rgba(0,0,0,.12);box-sizing:border-box}
.me4d{background:#bcd9fb;border:5px solid #3b5bd6}
.me4b{background:#fbe39a;border:5px solid #f47a1c}
.me4t img{width:100%;max-width:170px;flex:1;min-height:0;object-fit:contain}
.me4btn{display:flex;align-items:center;justify-content:center;width:100%;min-height:58px;border:4px solid #1d2a7a;border-radius:999px;background:#fff8e4;color:#1d2a7a;font:900 17px/1.1 Grandstander,Nunito,sans-serif;padding:4px 12px;cursor:pointer;box-shadow:0 4px 0 #1d2a7a;text-align:center;box-sizing:border-box}
.me4btn:active{transform:translateY(3px);box-shadow:0 1px 0 #1d2a7a}
.me4btn:focus-visible,.me4av:focus-visible,.me4sw:focus-visible{outline:3px solid #ff8a00;outline-offset:3px}
.me4scr{max-width:560px;padding:20px;border-radius:26px;background:#fbe39a;border:5px solid #f47a1c;box-shadow:0 6px 0 rgba(0,0,0,.12);display:flex;flex-direction:column;gap:14px;margin:2px 0 20px;box-sizing:border-box}
.me4scr h2{margin:0;font:900 26px/1.15 Grandstander,Nunito,sans-serif;color:#1d2a7a}
.me4scr .me4back{width:auto;align-self:flex-start;min-height:46px;font-size:16px;padding:0 20px}
.me4bkhead{display:flex;align-items:center;gap:16px}
.me4bkhead img{width:120px;flex:none}
.me4scr .me4go{background:#ff8a00;color:#fff;border-color:#b84a00;box-shadow:0 4px 0 #b84a00;min-height:64px;font-size:20px}
.me4vid{width:100%;border-radius:18px;background:#000;aspect-ratio:16/9;display:block}
@media (max-width:640px){.me4tiles{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.me4btn{font-size:15px;min-height:52px;padding:4px 8px}.me4pen{width:38px;height:38px;right:2px;bottom:4px}.me4bkhead img{width:84px}}
</style>
"""
rep('</head>', CSS + '</head>')

# 2. state: signed-in creators open on My creations; book screen; avatar picker; background colour (device only, like the Star page)
rep("let meTab = 'read', meStats = null;",
    "let meTab = '', meStats = null, meBook = 0, mePick = false;\n"
    "let meBg = (() => { try { return (JSON.parse(localStorage.getItem('starMe') || '{}') || {}).bg || ''; } catch (e) { return ''; } })();\n"
    "const MEBGS = ['', '#c9dcff', '#13246e', '#0a1640', '#ffd58a'];")
rep("meMenu = false; renaming = false; }", "meMenu = false; renaming = false; meBook = 0; mePick = false; }")
rep("const acc = window.TSAcct && TSAcct.signedIn(), kid = acc ? TSAcct.child() : null;",
    "const acc = window.TSAcct && TSAcct.signedIn(), kid = acc ? TSAcct.child() : null;\n  if (!meTab) meTab = acc ? 'crea' : 'read';")

# 3. the two big tiles (from the Star page) replace the old studio cards, above the creations list
i = s.index("  const studio = `<div class=\"mestudio2\">"); j = s.index('\n', i)
s = s[:i] + """  const studio = acc ? `<div class="me4tiles"><div class="me4t me4d"><img src="/book-img/creator/card-drawing.webp" alt=""><button type="button" class="me4btn" id="mepubd">Publish my drawing</button></div><div class="me4t me4b"><img src="/book-img/creator/card-book.webp" alt=""><button type="button" class="me4btn" id="me4book">Publish my book</button></div></div>` : '';
  const bookScr = meBook === 2 ? `<div class="me4scr"><button type="button" class="me4btn me4back" id="me4back">← Back</button><h2>Get your 23+ pages ready</h2><video class="me4vid" id="me4vid" controls playsinline preload="metadata" src="/media/prepare-your-pages.mp4"></video><button type="button" class="me4btn me4go" id="mepubb">My pages are ready</button></div>`
    : `<div class="me4scr"><button type="button" class="me4btn me4back" id="me4back">← Back</button><div class="me4bkhead"><img src="/book-img/creator/card-book.webp" alt=""><h2>Publish my book</h2></div><button type="button" class="me4btn me4go" id="mepubb">My book is ready</button><button type="button" class="me4btn" id="me4help">Help me get my 23+ pages ready</button></div>`;
  const avOrder = []; for (let n = 1; n <= AVN; n++) avOrder.push(n);
  const pickCard = mePick ? `<div class="me4pick" id="mepick"><h2>Change my bunny</h2><div class="me4avs">${avOrder.map(n => `<button type="button" class="me4av${n === av.b ? ' on' : ''}" data-av="${n}" aria-label="Bunny ${n}" aria-pressed="${n === av.b}"><img src="${avSrc(n, false)}" alt="" loading="lazy"></button>`).join('')}</div><h2>Change my background</h2><div class="me4bgs">${MEBGS.map((c, k) => `<button type="button" class="me4sw${c === meBg ? ' on' : ''}" data-bg="${c}" aria-label="Background ${k + 1}" aria-pressed="${c === meBg}" style="background:${c || 'linear-gradient(160deg,#3d6fe0,#101c6b)'}"></button>`).join('')}</div></div>` : '';""" + s[j:]
rep(") + studio;", ");")
rep("${meTab === 'read' ? readGrid : creaGrid}", "${meTab === 'read' ? readGrid : meBook && acc ? bookScr : studio + creaGrid}")

# 4. tap the avatar to change it
rep('<div class="me3ban" aria-hidden="true">', '<div class="me3ban${meBg ? \' mebg\' : \'\'}" aria-hidden="true"${meBg ? ` style="--mebg:${meBg}"` : \'\'}>')
rep('<img class="me3ava" src="${avSrc(av.b)}" alt="Your bunny">',
    '<button type="button" class="me4ava" id="meava" aria-label="Change my bunny picture" aria-expanded="${mePick}"><img class="me3ava" src="${avSrc(av.b)}" alt="Your bunny"><span class="me4pen" aria-hidden="true">${EDIT}</span></button>')
rep('<p class="memsg" id="memsg" role="status">${esc(meMsg)}</p>', '<p class="memsg" id="memsg" role="status">${esc(meMsg)}</p>${pickCard}')

# 5. handlers
rep("$('metr').onclick = () => { meTab = 'read'; profile(); }; $('metc').onclick = () => { meTab = 'crea'; profile(); };",
    """$('metr').onclick = () => { meTab = 'read'; profile(); }; $('metc').onclick = () => { meTab = 'crea'; meBook = 0; profile(); };
  $('meava').onclick = () => { mePick = !mePick; profile(); if (mePick) { const k = $('mepick'); if (k) k.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } };
  document.querySelectorAll('#mepn [data-av]').forEach(b => { b.onclick = () => { av.b = +b.dataset.av; try { localStorage.setItem('tsAvatar', JSON.stringify(av)); } catch (e) {} if (window.TSAcct && TSAcct.signedIn()) TSAcct.setAvatar(av.b, av.n); avIcon(); meMsg = 'Your new bunny is saved.'; profile(); }; });
  document.querySelectorAll('#mepn [data-bg]').forEach(b => { b.onclick = () => { meBg = b.dataset.bg; try { const o = JSON.parse(localStorage.getItem('starMe') || '{}') || {}; o.bg = meBg; localStorage.setItem('starMe', JSON.stringify(o)); } catch (e) {} profile(); }; });
  if ($('me4book')) $('me4book').onclick = () => { meBook = 1; profile(); const sc = document.querySelector('#mepn .me4scr'); if (sc) sc.scrollIntoView({ block: 'nearest' }); };
  if ($('me4back')) $('me4back').onclick = () => { meBook = meBook === 2 ? 1 : 0; profile(); };
  if ($('me4help')) $('me4help').onclick = () => { meBook = 2; profile(); const v = $('me4vid'); if (v) { v.onplay = () => { if (typeof stopMusic === 'function') try { stopMusic(); } catch (e) {} }; v.play().catch(() => {}); } };""")

open(p, 'w', encoding='utf-8').write(s)
print('patched')
