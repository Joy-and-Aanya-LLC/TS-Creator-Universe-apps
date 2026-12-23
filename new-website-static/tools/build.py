#!/usr/bin/env python3
"""Build the Tiny Star static site from the design source files.
Usage: python3 build.py <src_project_dir> <blobs_dir> <assets.json> <out_dir>
"""
import sys, re, json, os, shutil, hashlib

SRC, BLOBS, ASSETS, OUT = sys.argv[1:5]
A = json.load(open(ASSETS))
EXT = {'image/webp': '.webp', 'image/jpeg': '.jpg', 'image/png': '.png', 'video/mp4': '.mp4',
       'font/woff2': '.woff2', 'image/gif': '.gif', 'image/svg+xml': '.svg'}

# design file -> site page (phase 1 pages are built, the rest are future pages)
PAGES = {
    'Explore.dc.html': 'index.html',
    'Programs.dc.html': 'create.html',
    'CreatorStudio.dc.html': 'creator-studio.html',
    'SchoolProgram.dc.html': 'school-program.html',
    'HomeProgram.dc.html': 'home-program.html',
    'OnlineProgram.dc.html': 'online-program.html',
    'CreatorStudioRegister.dc.html': 'creator-studio-register.html',
    'SchoolProgramRegister.dc.html': 'school-program-register.html',
    'HomeProgramRegister.dc.html': 'home-program-register.html',
    'OnlineProgramRegister.dc.html': 'online-program-register.html',
    'About.dc.html': 'about.html',
    'PrivacyPolicy.dc.html': 'privacy-policy.html',
    'ParentsPrivacyNotice.dc.html': 'parents-privacy-notice.html',
}
# clean URL for every design file that pages link to
URL = {
    'Explore.dc.html': '/', 'Main.dc.html': '/', 'CreatorStudio.dc.html': '/creator-studio', 'About.dc.html': '/about',
    'PrivacyPolicy.dc.html': '/privacy-policy', 'ParentsPrivacyNotice.dc.html': '/parents-privacy-notice',
    # later pages (temporary redirects in firebase.json until they are added)
    'Programs.dc.html': '/create', 'SchoolProgram.dc.html': '/school-program', 'HomeProgram.dc.html': '/home-program',
    'OnlineProgram.dc.html': '/online-program', 'CreatorStudioRegister.dc.html': '/creator-studio-register',
    'SchoolProgramRegister.dc.html': '/school-program-register', 'HomeProgramRegister.dc.html': '/home-program-register',
    'OnlineProgramRegister.dc.html': '/online-program-register', 'ParentAccount.dc.html': '/parent-account',
    'ParentPermissions.dc.html': '/parent-permissions', 'PublishingAgreement.dc.html': '/publishing-agreement',
    'Plans.dc.html': '/plans', 'PlansRegister.dc.html': '/plans-register', 'AuthorVera.dc.html': '/author-vera',
    'AuthorKiaan.dc.html': '/author-kiaan', 'MeetYoungCreators.dc.html': '/meet-young-creators',
}

used = set()

# Smaller copies of big pictures, so phones are not overloaded: book covers at most 900 px,
# other pictures at most 1600 px. Flipbook strips (tall, 800 px wide) stay as they are.
# A smaller copy gets its own file name (<id>-m.webp), so browsers never mix it up with the old file.
from PIL import Image
SMALL = {}
def plan_small():
    covers = set()
    ex = open(os.path.join(SRC, 'Explore.dc.html'), encoding='utf-8').read()
    covers.update(re.findall(r"\['([0-9a-f]{32})', '[^']*', '[^']*', '[^']*'\]", ex))
    ids = set()
    for src in PAGES:
        ids.update(re.findall(r'[0-9a-f]{32}', open(os.path.join(SRC, src), encoding='utf-8').read()))
    for i in sorted(ids):
        if i not in A or A[i]['content_type'] not in ('image/webp', 'image/png', 'image/jpeg'): continue
        f = os.path.join(BLOBS, i)
        if not os.path.exists(f): continue
        w, h = Image.open(f).size
        if h > 3 * w: continue
        limit = 900 if i in covers else 1600
        if max(w, h) > limit * 1.15: SMALL[i] = limit
        elif A[i]['content_type'] != 'image/webp' and os.path.getsize(f) > 300000: SMALL[i] = max(w, h)  # same size, as a lighter webp

def asset_ext(i):
    return '-m.webp' if i in SMALL else EXT[A[i]['content_type']]

def asset_url(i):
    used.add(i)
    return 'assets/' + i + asset_ext(i)

def rewrite_literal_blobs(s):
    return re.sub(r'/_blob/([0-9a-f]{32})', lambda m: asset_url(m.group(1)), s)

def scan_expr(s, i):
    """return end index of a JS primary expression starting at s[i]"""
    n = len(s)
    while i < n:
        c = s[i]
        if c in '([':
            close = {'(': ')', '[': ']'}[c]
            depth = 0; q = None
            while i < n:
                ch = s[i]
                if q:
                    if ch == '\\': i += 2; continue
                    if ch == q: q = None
                elif ch in '\'"`': q = ch
                elif ch in '([{': depth += 1
                elif ch in ')]}':
                    depth -= 1
                    if depth == 0: i += 1; break
                i += 1
        elif re.match(r'[A-Za-z0-9_$.]', c):
            i += 1
        else:
            break
    return i

def rewrite_dynamic_blobs(js):
    out = []; pos = 0
    pat = re.compile(r"(['\"])/_blob/\1\s*\+\s*")
    count = 0
    while True:
        m = pat.search(js, pos)
        if not m: break
        start = m.end(); end = scan_expr(js, start)
        out.append(js[pos:m.start()]); out.append('__A(' + js[start:end] + ')')
        pos = end; count += 1
    out.append(js[pos:])
    js = ''.join(out)
    # every id that the script names is an asset that may be shown at runtime
    for i in set(re.findall(r'[0-9a-f]{32}', js)):
        if i in A: used.add(i)
    assert '/_blob/' not in rewrite_literal_blobs(js), 'unhandled /_blob/ in script'
    return js, count

def rewrite_links(html, page):
    def fix(m):
        target, frag = m.group(1), m.group(2) or ''
        if target not in URL: raise SystemExit('unknown link target ' + target)
        return 'href="' + URL[target] + frag + '"'
    # "Books" links and the reader's "Explore More Free Stories" go to the book list
    html = re.sub(r'href="Explore\.dc\.html"(?=[^>]*>\s*(Books|☆ Explore More))', 'href="/#books"', html)
    # on the two privacy pages the header's "Create" pointed at a missing Main.dc.html
    html = re.sub(r'href="Main\.dc\.html"(?=[^>]*>\s*Create\s*<)', 'href="/create"', html)
    return re.sub(r'href="([A-Za-z0-9_-]+\.dc\.html)(#[^"]*)?"', fix, html)


# Registration pages: the design's last step showed "registration complete" and a payment
# receipt without sending anything or taking payment. Until online sign-up and payment are
# connected, the last button emails the registration to Tiny Star instead, and the page says so.
REG_DONE = """<sc-if value="{{showDone}}" hint-placeholder-val="{{ false }}"><div class="ts-card" style="padding:26px 22px;margin:18px 0;text-align:center"><h2 class="serif" style="margin:0 0 10px;color:#16236b;font-size:clamp(24px,3vw,32px)">Almost done!</h2><p style="margin:0 0 10px;font-weight:700;font-size:18px;line-height:1.5">Your email app has opened with your registration details. Please press <b>Send</b> in that email.</p><p style="margin:0 0 10px;font-weight:700;font-size:17px;line-height:1.5">Tiny Star will reply to confirm your place and how to pay. No payment has been taken.</p><p style="margin:0;font-weight:700;font-size:16px;line-height:1.5">If no email opened, please write to <a href="mailto:joy@thetinystar.com">joy@thetinystar.com</a> or call <a href="tel:+18578328338">857-832-8338</a>.</p></div></sc-if>"""
REG_PAY = r"""pay: () => {
        const d = this.state.data || {};
        const prog = (document.title || 'Tiny Star').replace(/^Tiny Star\s*[—-]\s*/, '');
        const lines = Object.keys(d).filter((k) => d[k] && d[k] !== 'on').map((k) => k + ': ' + d[k]);
        if (this.state.town) lines.push('town: ' + this.state.town);
        if (this.state.school) lines.push('school: ' + this.state.school);
        const body = 'Hello Tiny Star, I would like to register.\n\nProgram: ' + prog + '\n' + lines.join('\n');
        try { window.location.href = 'mailto:joy@thetinystar.com?subject=' + encodeURIComponent('Registration: ' + prog) + '&body=' + encodeURIComponent(body); } catch (err) {}
        this.setState({ step: 'done' });
        try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (err) {}
      },"""

def sc_if_block(s, start):
    """end index of the <sc-if> element that opens at s[start]"""
    import re as _re
    depth = 0
    for m in _re.finditer(r'<sc-if\b|</sc-if>', s[start:]):
        depth += 1 if m.group(0) == '<sc-if' else -1
        if depth == 0: return start + m.end()
    raise SystemExit('unbalanced sc-if')

def fix_register(src_name, tpl, js):
    if not src_name.endswith('Register.dc.html'): return tpl, js
    i = tpl.index('<sc-if value="{{showDone}}"')
    tpl = tpl[:i] + REG_DONE + tpl[sc_if_block(tpl, i):]
    a = js.index('pay: () => {'); b = js.index('manage: () =>', a)
    js = js[:a] + REG_PAY + '\n      ' + js[b:]
    js = js.replace("payLabel: st.paying ? 'Processing…' : 'Continue'", "payLabel: 'Send my registration'")
    tpl = tpl.replace('[Calculated at checkout, if applicable]', 'If applicable')
    assert "payLabel: 'Send my registration'" in js and 'Total paid' not in tpl and 'Receipt [' not in tpl
    return tpl, js

def build_page(src_name, out_name):
    s = open(os.path.join(SRC, src_name), encoding='utf-8').read()
    title = re.search(r'<title>(.*?)</title>', s, re.S).group(1)
    xs = s.index('<x-dc>') + len('<x-dc>'); xe = s.rindex('</x-dc>')
    body = s[xs:xe]
    hm = re.search(r'<helmet>(.*?)</helmet>', body, re.S)
    helmet = hm.group(1) if hm else ''
    tpl = body[:hm.start()] + body[hm.end():] if hm else body
    sm = re.search(r'(<script type="text/x-dc" data-dc-script[^>]*>)(.*?)</script>', s[xe:], re.S)
    script_open, js = sm.group(1), sm.group(2)
    js, ndyn = rewrite_dynamic_blobs(js)
    js = rewrite_literal_blobs(js)
    js = js.replace(r'\/_blob\/', r'assets\/')  # regex literals that read an asset id back from an img src
    helmet = rewrite_literal_blobs(helmet)
    tpl = rewrite_literal_blobs(tpl)
    tpl = rewrite_links(tpl, out_name)
    tpl, js = fix_register(src_name, tpl, js)
    # pictures decode off the main thread; pictures filled in by the page (book covers) load only when near the screen
    tpl = re.sub(r'<img(?![^>]*\bdecoding=)', '<img decoding="async"', tpl)
    tpl = re.sub(r'<img\b[^>]*>', lambda m: m.group(0).replace('<img', '<img loading="lazy"', 1) if 'src="{{' in m.group(0) and 'loading=' not in m.group(0) else m.group(0), tpl)
    if src_name == 'Explore.dc.html':
        # anchor for the "Books" links: the book search bar above the shelves
        tpl = tpl.replace('<form onSubmit="{{noSubmit}}" role="search"', '<form id="books" onSubmit="{{noSubmit}}" role="search"', 1)
        assert 'id="books"' in tpl
    for chk in (tpl, helmet, js):
        assert '_blob' not in chk, src_name
        assert 'support.js' not in chk
    page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<link rel="icon" href="assets/698cbd7ade69afe1ebf265c07af95d49.png">
{helmet.strip()}
<script>window.__TS_ASSET_EXT=__EXTMAP__;</script>
<script defer src="js/preact.min.js"></script>
<script defer src="js/ts-runtime.js"></script>
<link rel="stylesheet" href="css/site.css">
<script defer src="js/site.js"></script>
</head>
<body>
<div id="dc-root"></div>
<template id="dc-tpl">{tpl}</template>
{script_open}{js}</script>
</body>
</html>
'''
    return page, ndyn

os.makedirs(os.path.join(OUT, 'assets'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'js'), exist_ok=True)
os.makedirs(os.path.join(OUT, 'css'), exist_ok=True)
HERE = os.path.dirname(os.path.abspath(__file__))
shutil.copyfile(os.path.join(HERE, 'site', 'site.css'), os.path.join(OUT, 'css', 'site.css'))
shutil.copyfile(os.path.join(HERE, 'site', 'site.js'), os.path.join(OUT, 'js', 'site.js'))
for fn in sorted(os.listdir(os.path.join(HERE, 'site', 'footer-bunnies'))):
    shutil.copyfile(os.path.join(HERE, 'site', 'footer-bunnies', fn), os.path.join(OUT, 'assets', fn))
plan_small()
built = {}
for src, dst in PAGES.items():
    built[dst] = build_page(src, dst)
used.add('698cbd7ade69afe1ebf265c07af95d49')  # tab icon (Tiny Star coin)
extmap = json.dumps({i: asset_ext(i) for i in sorted(used)}, separators=(',', ':'))
for dst, (page, ndyn) in built.items():
    page = page.replace('__EXTMAP__', extmap)
    open(os.path.join(OUT, dst), 'w', encoding='utf-8').write(page)
    print(dst, len(page), 'dynamic asset paths:', ndyn)
missing = []
for i in sorted(used):
    src = os.path.join(BLOBS, i)
    if not os.path.exists(src): missing.append(i); continue
    dst = os.path.join(OUT, asset_url(i))
    if os.path.exists(dst): continue
    if i in SMALL:
        im = Image.open(src); im.load()
        im = im.convert('RGBA') if im.mode in ('P', 'LA', 'RGBA') or 'transparency' in im.info else im.convert('RGB')
        im.thumbnail((SMALL[i], SMALL[i]), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=82, method=6)
    else:
        shutil.copyfile(src, dst)
print('assets', len(used), 'missing', missing, 'made smaller', len(SMALL))
# same Programs page at /programs too, for anyone who saved that address
shutil.copyfile(os.path.join(OUT, 'create.html'), os.path.join(OUT, 'programs.html'))
