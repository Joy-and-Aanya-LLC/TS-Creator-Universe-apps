# hero_layout.py index.html : hero = left (slogan, big Try it free, 3 formats) | right (kids+bunny picture, mirrored)
import re, sys
p = sys.argv[1]; t = open(p, encoding='utf-8').read()
# 1 take the three formats out of the strip (and the "=")
i = t.index('<span class="ts-op ts-eq" aria-hidden="true">=</span>')
j = t.index('<div class="ts-trio">', i); k = t.index('</div>', j) + 6
trio = t[j:k]
t = t[:i] + t[k:]
trio = trio.replace('<div class="ts-trio">', '<div class="ts-htrio" aria-label="One story, three book formats">')
# 2 slogan block gets the button and the trio
s = '<div class="h2-headline h2-title2 ts-slogan">'
a = t.index(s); b = t.index('</div>', a) + 6
t = t[:b] + '\n        <a class="hd-ob lg ts-tryfree" href="/creator-studio">Try it free</a>\n        ' + trio + t[b:]
# 3 homepage header: no button there now (the big one is in the hero)
t = t.replace('<div class="hd-acct"><a href="/creator-studio" class="hd-ob lg hd-try">Try it free</a></div>', '', 1)
css = ('<style>\n'
 '.h2-main{grid-template-columns:minmax(0,46fr) minmax(0,54fr)!important;align-items:center!important}\n'
 '.h2-main .h2-words{order:-1;justify-content:center!important;gap:clamp(14px,1.6vw,26px);padding:clamp(8px,1.5vw,24px) 0;margin-top:0!important}\n'
 '.h2-main .h2-kidsbox img.h2-kids{transform:scaleX(-1)}\n'
 '.ts-tryfree.hd-ob{min-height:clamp(60px,5.2vw,84px);border-width:0 32px;border-image-width:0 32px;padding:0 18px 4px;font-size:clamp(26px,2.6vw,42px);font-weight:900}\n'
 '.ts-htrio{display:flex;align-items:center;justify-content:center;gap:clamp(4px,.8vw,12px)}\n'
 '.ts-htrio img{height:clamp(80px,8.2vw,140px);width:auto;margin:0;flex:none;filter:drop-shadow(0 3px 6px rgba(0,0,0,.3))}\n'
 '.ts-htrio .ts-op{font:900 clamp(24px,2.4vw,40px)/1 Grandstander,Nunito,sans-serif;color:#ffd23a;padding:0 2px}\n'
 '.ts-strip .ts-strip-row{justify-content:center}\n'
 '.hd-head .hd-nav{margin-left:auto}\n'
 '@media (max-width:760px){.h2-main{grid-template-columns:1fr!important}.ts-htrio img{height:min(22vw,92px)}.ts-tryfree.hd-ob{font-size:26px;min-height:58px}}\n'
 '</style>\n')
t = t.replace('</body>', css + '</body>', 1)
open(p, 'w', encoding='utf-8').write(t); print('ok')
