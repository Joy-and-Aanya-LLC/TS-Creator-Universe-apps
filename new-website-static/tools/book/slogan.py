# slogan.py index.html : new slogan in text (cute rounded font), numbers strip removed
import sys
p = sys.argv[1]; t = open(p, encoding='utf-8').read()
i = t.index('<div class="h2-headline h2-title2" role="img" aria-label="One Story. Endless Possibilities.">'); j = t.index('</div>', i) + 6
t = t[:i] + '<div class="h2-headline h2-title2 ts-slogan"><span class="l1">Kids\u2019 Stories</span><span class="l2">Light Up the World</span></div>' + t[j:]
i = t.index('<ul class="h2-facts"'); j = t.index('</ul>', i) + 5
t = t[:i] + t[j:]
css = ('<style>\n.ts-slogan{display:flex!important;flex-direction:column;align-items:center;justify-content:center!important;gap:.12em;text-align:center;font-family:Grandstander,Nunito,sans-serif;font-weight:900;line-height:1.05;height:auto!important}\n'
       '.ts-slogan span{display:block;paint-order:stroke fill;-webkit-text-stroke:.1em #a8650f;text-shadow:0 .07em 0 #7a4508,0 .14em .22em rgba(0,0,0,.35);letter-spacing:.01em}\n'
       '.ts-slogan .l1{font-size:clamp(36px,4.8vw,80px);color:#fff4e0}\n.ts-slogan .l2{font-size:clamp(28px,3.7vw,62px);color:#ffd23a}\n</style>\n')
t = t.replace('</body>', css + '</body>', 1)
assert 'Endless Possibilities' not in t
open(p, 'w', encoding='utf-8').write(t); print('ok')
