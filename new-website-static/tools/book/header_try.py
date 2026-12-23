# header_try.py <public dir> : Log In / Sign Up -> big "Try it free"; homepage header also gets the Bring line
import re, os, sys, glob
pub = sys.argv[1]
BTN = '<div class="hd-acct"><a href="/creator-studio" class="hd-ob lg hd-try">Try it free</a></div>'
CSS = ('<style>\n.hd-acct .hd-ob.hd-try{min-height:58px;border-width:0 28px;border-image-width:0 28px;padding:0 14px 3px;font-size:clamp(20px,1.9vw,27px);font-weight:900;letter-spacing:.01em}\n'
       '@media (max-width:760px){.hd-acct .hd-ob.hd-try{min-height:46px;border-width:0 20px;border-image-width:0 20px;padding:0 8px 2px;font-size:18px}}\n</style>\n')
HOMECSS = ('<style>\n.hd-head .hd-bring{flex:1 1 260px;min-width:0;margin:0 0 0 6px;text-align:left;font-family:Grandstander,Nunito,sans-serif;font-weight:800;font-size:clamp(17px,1.65vw,26px);line-height:1.15;color:#1f3f8f}\n'
           '.hd-head .hd-bring em{font-style:normal;color:#f47a1c}\n.hd-head>.hd-brand{flex:none}\n.hd-head .hd-nav{margin-left:auto}\n'
           '@media (max-width:760px){.hd-head .hd-bring{order:4;flex:1 1 100%;margin:2px 0 4px;text-align:center;font-size:17px}.hd-head>.hd-brand{flex:1 1 0}}\n</style>\n')
for p in sorted(glob.glob(os.path.join(pub, '*.html'))):
    t = open(p, encoding='utf-8').read()
    n0 = len(t)
    t, k = re.subn(r'<div class="hd-acct">\s*<a href="/parent-account#login"[^<]*</a>\s*<a href="/parent-account#signup"[^<]*</a>\s*</div>', BTN, t)
    if not k: continue
    css = CSS
    if os.path.basename(p) == 'index.html':
        i = t.index('<nav aria-label="Main" class="hd-nav">')
        t = t[:i] + '<p class="hd-bring">Bring your children\u2019s drawings and writing <em>to life.</em></p>\n    ' + t[i:]
        t, k2 = re.subn(r'<img decoding="async" class="ts-bring ts-bring-desk"[^>]*><p class="ts-bring-txt">.*?</p>', '', t, flags=re.S)
        assert k2 == 1
        css += HOMECSS
    t = t.replace('</body>', css + '</body>', 1)
    open(p, 'w', encoding='utf-8').write(t); print(os.path.basename(p), 'ok')
