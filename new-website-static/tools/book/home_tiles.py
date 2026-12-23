# home_tiles.py index.html : homepage book grid in tiles (Poki style), left menu removed, logo tile in the first cell
import sys, re
p = sys.argv[1]; t = open(p, encoding='utf-8').read()
def rep(a, b, n=1):
    global t
    assert t.count(a) >= 1, a[:80]
    t = t.replace(a, b) if n == 0 else t.replace(a, b, n)

# 1. remove the left menu (desktop list and phone strip)
i = t.index('<nav class="hm-side"'); j = t.index('</nav>', i) + 6; t = t[:i] + t[j:]
i = t.index('<nav class="hm-mside"'); j = t.index('</nav>', i) + 6; t = t[:i] + t[j:]

# 2. new grid markup
ICON_POP = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.5 2c.6 3-1.2 4.6-2.7 6.2C8.3 9.8 7 11.4 7 14a5 5 0 0 0 10 0c0-1.6-.6-3-1.4-4.1-.2 1.3-.9 2.3-2 2.6.8-3.4-.3-7.3-1.1-10.5z"/></svg>'
ICON_FIND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>'
ICON_ACCT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>'
ICON_WAND = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20L15 9"/><path d="M14 4v3M18.5 5.5l-2 2M20 10h-3M12.5 4.5l1 1"/><path d="M6 6l.6 1.4L8 8l-1.4.6L6 10l-.6-1.4L4 8l1.4-.6z" fill="currentColor"/></svg>'
logo = ('<div class="hm-stick" id="hmStick"><div class="hm-logo">'
        '<a class="hm-brand" href="/" aria-label="Tiny Star home"><img src="assets/afbc383f5076c382d58bb0a312d05c83.webp" alt=""><img class="bun" src="book-img/logo-bunny.webp" alt=""></a>'
        '<span class="hm-div" aria-hidden="true"></span>'
        '<nav class="hm-lic" aria-label="Tiny Star">'
        '<a id="hmPop" href="/book#cat-picks" aria-label="Most popular books" title="Most popular">' + ICON_POP + '</a>'
        '<a id="hmMake" href="/create" aria-label="Create your own book" title="Create">' + ICON_WAND + '</a>'
        '<a id="hmFind" href="/book#find" aria-label="Find a book" title="Search">' + ICON_FIND + '</a>'
        '<a id="hmAcct" href="/book#join" aria-label="My account" title="My account"><span class="hm-av">' + ICON_ACCT + '</span></a></nav>'
        '</div></div>')
tile = ('<button type="button" class="hm-t" onClick="{{b.open}}" aria-label="{{b.openLabel}}">'
        '<img decoding="async" src="{{b.src}}" alt="" loading="lazy"><span>{{b.title}}</span></button>')
i = t.index('<div class="hm-grid">'); j = t.index('</section>', i)
grid = ('<div class="hm-tgrid" id="hmGrid"><div class="hm-slot" id="hmSlot" aria-hidden="true"></div>'
        '<sc-for list="{{list5}}" as="b" hint-placeholder-count="12">' + tile + '</sc-for>'
        '<sc-for list="{{listRest}}" as="b" hint-placeholder-count="12">' + tile + '</sc-for>'
        '</div>\n      ')
t = t[:i] + logo + grid + t[j:]

# 3. layout: one wide column, grid columns by screen width, some 2x2 tiles, logo tile sticks in the first column
rep('.hm-body{max-width:1320px;margin:0 auto;display:grid;grid-template-columns:220px minmax(0,1fr);gap:26px;padding:20px 24px 10px}',
    '.hm-body{max-width:2000px;margin:0 auto;display:block;padding:20px 24px 10px}')
css = ('<style>\n'
 '#saved{--n:7;--gap:16px;--cw:170px;--pw:542px;position:relative}\n'
 '@media (max-width:1149px){#saved{--n:5}}\n@media (min-width:1500px){#saved{--n:8}}\n@media (min-width:1850px){#saved{--n:9}}\n'
 '@media (max-width:900px){#saved{--n:4;--gap:12px}}\n@media (max-width:560px){#saved{--n:3;--gap:10px}}\n'
 '.hm-tgrid{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));grid-auto-flow:dense;gap:var(--gap)}\n'
 '.hm-slot{grid-column:span 3;min-height:var(--cw)}\n'
 '.hm-t{position:relative;display:block;width:100%;aspect-ratio:1;padding:0;border:0;border-radius:18px;overflow:hidden;background:#fff;box-shadow:0 6px 16px rgba(15,42,150,.16);cursor:pointer;transition:transform .15s}\n'
 '.hm-t img{display:block;width:100%;height:100%;object-fit:cover}\n'
 '.hm-t span{position:absolute;left:0;right:0;bottom:0;padding:20px 8px 8px;background:linear-gradient(transparent,rgba(10,20,70,.82));color:#fff;font-family:Grandstander,Nunito,sans-serif;font-weight:800;font-size:14px;line-height:1.2;text-align:center;opacity:0;transition:opacity .15s}\n'
 '.hm-t:hover,.hm-t:focus-visible{transform:scale(1.04)}.hm-t:hover span,.hm-t:focus-visible span{opacity:1}\n'
 '.hm-t:nth-of-type(11n+4),.hm-t:nth-of-type(11n+10){grid-column:span 2;grid-row:span 2}\n'
 '.hm-t:nth-of-type(11n+4) span,.hm-t:nth-of-type(11n+10) span{opacity:1;font-size:18px}\n'
 '.hm-stick{position:sticky;top:12px;z-index:6;width:var(--pw);height:var(--cw);margin-bottom:calc(var(--cw) * -1);transition:width .2s}\n'
 '.hm-logo{height:100%;border-radius:22px;background:#fff;box-shadow:0 6px 18px rgba(15,42,150,.18);display:flex;align-items:center;overflow:hidden;padding:0 4%}\n'
 '.hm-brand{flex:none;display:flex;align-items:center;gap:6px;padding:0 10px 0 4px;text-decoration:none}\n'
 '.hm-brand img{height:calc(var(--cw) * .46);width:auto}.hm-brand img.bun{height:calc(var(--cw) * .56)}\n'
 '.hm-div{flex:none;align-self:stretch;width:2px;margin:16% 8px;background:#e3e8f5;border-radius:2px}\n'
 '.hm-lic{flex:1;display:flex;align-items:center;justify-content:space-around}\n'
 '.hm-lic a{display:flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:50%;color:#0f2a96}\n'
 '.hm-lic a:hover,.hm-lic a:focus-visible{background:#eef3ff}.hm-lic svg{width:30px;height:30px}\n'
 '.hm-av{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;background:#ffd9b0;overflow:hidden}.hm-av svg{width:26px;height:26px}.hm-av img{width:100%;height:100%;object-fit:cover}\n'
 '/* scrolled: the strip folds into one tile in the top-left cell, like Poki */\n'
 '.hm-stick.mini{width:var(--cw)}\n'
 '.hm-stick.mini .hm-logo{flex-direction:column;justify-content:space-between;padding:8% 4% 4%}\n'
 '.hm-stick.mini .hm-brand{padding:0}.hm-stick.mini .hm-brand img{height:calc(var(--cw) * .3)}.hm-stick.mini .hm-brand img.bun{height:calc(var(--cw) * .36)}\n'
 '.hm-stick.mini .hm-div{display:none}.hm-stick.mini .hm-lic{flex:none;width:100%;display:grid;grid-template-columns:repeat(4,1fr);border-top:2px solid #e8eefc;padding-top:4%}\n'
 '.hm-stick.mini .hm-lic a{width:auto;height:calc(var(--cw) * .26);border-radius:10px}.hm-stick.mini .hm-lic svg{width:58%;max-width:24px;height:auto}.hm-stick.mini .hm-av{width:calc(var(--cw) * .2);height:calc(var(--cw) * .2)}\n'
 '@media (max-width:560px){.hm-stick{position:relative;top:0}.hm-lic a{width:40px;height:40px}.hm-lic svg{width:24px;height:24px}.hm-av{width:34px;height:34px}.hm-brand img{height:calc(var(--cw) * .5)}}\n'
 '@media (prefers-reduced-motion:reduce){.hm-t,.hm-stick{transition:none}.hm-t:hover{transform:none}}\n'
 '</style>\n'
 '<script>\n'
 '/* homepage strip: same size as the grid cells; folds into one tile after the first row scrolls away; shows the child\'s bunny once they picked one */\n'
 '(function () { var tries = 0; (function start() { var st = document.getElementById("hmStick"), slot = document.getElementById("hmSlot"), sec = document.getElementById("saved"), a = document.getElementById("hmAcct");\n'
 '  if (!st || !slot || !a) { if (tries++ < 100) setTimeout(start, 100); return; }\n'
 '  function size() { var w = slot.getBoundingClientRect().width, n = parseFloat(getComputedStyle(sec).getPropertyValue("--n")) || 7, g = parseFloat(getComputedStyle(sec).getPropertyValue("--gap")) || 16, span = Math.min(3, n);\n'
 '    if (!w) return; var cw = (w - (span - 1) * g) / span; sec.style.setProperty("--cw", cw + "px"); sec.style.setProperty("--pw", w + "px"); fold(); }\n'
 '  function fold() { var small = innerWidth <= 560; var r = slot.getBoundingClientRect(); st.classList.toggle("mini", !small && r.bottom < 12); }\n'
 '  addEventListener("resize", size); addEventListener("scroll", fold, { passive: true }); size(); setTimeout(size, 600);\n'
 '  var av = {}; try { av = JSON.parse(localStorage.getItem("tsAvatar") || "{}"); } catch (e) {}\n'
 '  if (av && av.n) { var b = Math.max(1, parseInt(av.b, 10) || 1); a.href = "/book#me"; a.setAttribute("aria-label", av.n + ": my profile"); a.title = av.n; a.firstChild.innerHTML = "<img alt=\\"\\" src=\\"book-img/av/bunny-" + String(b).padStart(2, "0") + "-256.webp\\">"; }\n'
 '})(); })();\n'
 '</script>\n')
t = t.replace('</body>', css + '</body>', 1)
# covers: relative paths, so the page also works when opened from a folder
t = t.replace('"/book-img/c/', '"book-img/c/')
open(p, 'w', encoding='utf-8').write(t)
print('ok', len(t))
