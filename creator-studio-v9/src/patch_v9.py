# Creator Studio v9 (Dec 24, 2026). Runs at the end of build.py on the finished page `s`.
# Joy's final plan, Phase 1 (V9): simplify the app.
# - Bottom bar: four creating tabs (Lessons, Paper Book, Audio Book, Animation). Info is off the bar;
#   the parent step still lives in Lesson 1 (sign-up), and the Info screen is still reachable by code.
def v9(o, n, cnt=1):
    global s
    c = s.count(o)
    if c != cnt: sys.exit(f'V9 COUNT {c}: {o[:90]}')
    s = s.replace(o, n)

v9("const NAV=[['lessons','Lessons','les'],['home','Info','home'],['map','Paper Book','book'],['audio','Audio Book','mic'],['anim','Animation','film']];",
   "const NAV=[['lessons','Lessons','les'],['map','Paper Book','book'],['audio','Audio Book','mic'],['anim','Animation','film']];")
v9("repeat(5,minmax(0,1fr));gap:4px}", "repeat(4,minmax(0,1fr));gap:4px}")

# ---------- welcome animation: only the first time on this device (Joy's plan: V9) ----------
v9("function welcomeOpen(){tsOpen(",
   "function welcomeOpen(){if(localStorage.getItem('ts9Welcomed')){if(S.screen!=='lessons')go('lessons');lesIntroMaybe(true);return}try{localStorage.setItem('ts9Welcomed','1')}catch(e){}tsOpen(")

# ---------- install as an app, same look as the website (manifest + icons + head tags) ----------
v9('<head><meta charset=utf8>',
   '<head><meta charset=utf8><link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="pwa/apple-touch-icon.png"><meta name="theme-color" content="#1d3fae"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Creator Studio">')

# ---------- six fixed scan colours (Joy's plan, V9): the scan stage takes the page's colour ----------
# cover light yellow, title page light blue, dedication light pink, story pages mint green,
# about the author light orange; back cover is the child's own page, so no colour; never purple.
v9('<div class="stage">${body}</div>',
   '<div class="stage" style="background:${({fc:\'#fff1b8\',ti:\'#cfe6ff\',de:\'#ffd6e7\',au:\'#ffd9a8\'})[k]||(STORY.includes(k)?\'#c9f5dc\':\'\')}">${body}</div>')

# the scan tips sit on the coloured stage now: dark text so they can be read
CSS_V9 = ".stage .camwrap .tips{color:#1b2559 !important;font-weight:700}.stage .camwrap .tips .ico{color:#d98a00 !important}"
v9('</style>', CSS_V9 + '</style>', cnt=s.count('</style>'))
