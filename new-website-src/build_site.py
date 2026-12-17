"""Turn the Tiny Star design pages (*.dc.html) into a plain website that runs on GitHub Pages
with the small dc-lite.js runtime.  Usage: python3 build_site.py SRC_DIR OUT_DIR BLOBMAP.json"""
import json, re, sys, os

SRC, OUT, BLOBMAP = sys.argv[1], sys.argv[2], sys.argv[3]
blobs = json.load(open(BLOBMAP))

PAGES = {  # design page -> website file
    'Explore': 'index.html',
    'About': 'about.html',
    'AuthorKiaan': 'author-kiaan.html',
    'AuthorVera': 'author-vera.html',
    'CreatorStudio': 'creator-studio.html',
    'CreatorStudioRegister': 'creator-studio-register.html',
    'HomeProgram': 'home-program.html',
    'HomeProgramRegister': 'home-program-register.html',
    'MeetYoungCreators': 'meet-young-creators.html',
    'OnlineProgram': 'online-program.html',
    'OnlineProgramRegister': 'online-program-register.html',
    'ParentAccount': 'account.html',
    'ParentPermissions': 'parent-permissions.html',
    'ParentsPrivacyNotice': 'parents-privacy-notice.html',
    'Plans': 'plans.html',
    'PlansRegister': 'plans-register.html',
    'PrivacyPolicy': 'privacy-policy.html',
    'Programs': 'programs.html',
    'PublishingAgreement': 'publishing-agreement.html',
    'SchoolProgram': 'school-program.html',
    'SchoolProgramRegister': 'school-program-register.html',
}
ALIASES = {'Main': 'index.html'}  # the design's "Home" link


def link(m):
    name, rest = m.group(1), m.group(2) or ''
    target = PAGES.get(name) or ALIASES.get(name)
    if not target:
        raise SystemExit('unknown page link: ' + name)
    return target + rest


def blob(m):
    i = m.group(1)
    if i not in blobs:
        raise SystemExit('missing image ' + i)
    return 'assets/' + blobs[i]


def path_of(v):
    v = v.strip()
    m = re.fullmatch(r'\{\{?\s*([A-Za-z_$][\w.$]*)\s*\}?\}', v)
    if not m:
        raise SystemExit('odd template value: ' + v)
    return m.group(1)


def wrap_concat(code):
    """'/_blob/' + EXPR  ->  __A(EXPR), so pictures picked in scripts find their file."""
    out, i, key = [], 0, "'/_blob/' + "
    while True:
        j = code.find(key, i)
        if j < 0:
            out.append(code[i:]); break
        out.append(code[i:j]); k = j + len(key); depth = 0; q = None; s = k
        while k < len(code):
            c = code[k]
            if q:
                if c == '\\': k += 1
                elif c == q: q = None
            elif c in '\'"`': q = c
            elif c in '([{': depth += 1
            elif c in ')]}':
                if depth == 0: break
                depth -= 1
            elif c in ',;\n' and depth == 0: break
            k += 1
        out.append('__A(' + code[s:k].strip() + ')'); i = k
    return ''.join(out)


NO_RAIN = {'Programs', 'About'}  # Joy (Dec 16): no falling bunnies on the Create and About pages only
RAIN = ['<div class="tsr-rain"', '<div class="bn-layer bn-drops', '<div class="bn-pagefall"', '<div class="ftb-fall"', '<div class="bn-catchspot"']


TAP_BUNNY = """<style>
.tsr-b{pointer-events:auto!important;cursor:pointer;touch-action:manipulation}
.tsr-b.tsr-hop img{animation:tsrShake .9s ease-in-out}
@keyframes tsrShake{0%,100%{transform:none}10%{transform:translateX(-12px) rotate(-22deg) scale(1.15)}20%{transform:translateX(12px) rotate(22deg) scale(1.2)}30%{transform:translateX(-12px) rotate(-22deg) scale(1.2)}40%{transform:translateX(12px) rotate(22deg) scale(1.2)}50%{transform:translateY(-14px) rotate(-12deg) scale(1.25)}65%{transform:translateY(6px) rotate(10deg) scale(1.15)}80%{transform:translateX(-6px) rotate(-6deg)}}
</style>
<script>
/* Joy (Dec 16): tap a falling bunny -> it shakes hard and carries you down the page (never opens a link underneath) */
(function(){function hop(e){var b=e.target.closest&&e.target.closest('.tsr-b');if(!b)return;e.preventDefault();e.stopPropagation();
if(b.dataset.busy)return;b.dataset.busy='1';b.classList.remove('tsr-hop');void b.offsetWidth;b.classList.add('tsr-hop');
setTimeout(function(){window.scrollBy({top:Math.round(window.innerHeight*0.8),behavior:'smooth'})},350);
setTimeout(function(){b.classList.remove('tsr-hop');delete b.dataset.busy},950)}
document.addEventListener('click',hop,true)})();
</script>"""


RAIN_TUNE = """<style>
@media (max-width:700px){.tsr-rain .tsr-b:nth-child(n+4),.bn-drops:not(.bn-dyn)>.bn-fall:nth-child(n+4),.ftb-fall{display:none!important}}
</style>
<script>
/* Joy (Dec 17): phones show only 3 falling bunnies; on computers the home-page bunnies disappear below Meet Young Creators */
(function(){
  if(window.innerWidth<=700)return;
  var kf=null,ratio=0;
  function apply(){
    var stop=document.getElementById('creators'),layers=document.querySelectorAll('.bn-layer.bn-drops');
    if(!stop||!layers.length)return;
    if(!kf){kf=document.createElement('style');kf.textContent='@keyframes bnDropTS{from{top:-150px}to{top:100%}}';document.head.appendChild(kf);}
    var b=stop.getBoundingClientRect().bottom+scrollY;
    layers.forEach(function(l){
      var top=l.getBoundingClientRect().top+scrollY,h=Math.max(200,Math.round(b-top));
      if(!ratio&&!l.classList.contains('bn-dyn')&&l.offsetHeight>h)ratio=Math.max(.15,h/l.offsetHeight);
      if(l.style.height!==h+'px'){l.style.bottom='auto';l.style.height=h+'px';}
    });
    if(!ratio)return;
    document.querySelectorAll('.bn-drops .bn-fall').forEach(function(el){
      if(el.dataset.tsS)return;el.dataset.tsS='1';
      var n=(el.style.animationName||getComputedStyle(el).animationName).split(','),d=(el.style.animationDuration||getComputedStyle(el).animationDuration).split(',');
      var k=n.map(function(x){return x.trim()}).indexOf('bnDrop');if(k<0||!d[k])return;
      d[k]=Math.max(4,parseFloat(d[k])*ratio).toFixed(1)+'s';n[k]='bnDropTS';el.style.animationName=n.join(',');el.style.animationDuration=d.join(',');
    });
    var f=document.querySelector('.ftb-fall');
    if(f){var y=stop.getBoundingClientRect().bottom,cut=Math.max(0,innerHeight-Math.max(0,y));f.style.clipPath='inset(0 0 '+cut+'px 0)';}
  }
  setInterval(apply,400);addEventListener('scroll',apply,{passive:true});addEventListener('resize',apply);
})();
</script>"""


def strip_rain(html):
    """Joy asked (Dec 16): no falling bunnies on the website. Remove every <div class="tsr-rain"> block."""
    while True:
        hits = [html.find(k) for k in RAIN if html.find(k) >= 0]
        if not hits:
            return html
        i = min(hits)
        depth, k = 0, i
        for m in re.finditer(r'<div\b|</div>', html[i:]):
            depth += 1 if m.group(0) != '</div>' else -1
            if depth == 0:
                k = i + m.end(); break
        html = html[:i] + html[k:]


def convert(name):
    t = open(os.path.join(SRC, name + '.dc.html'), encoding='utf-8').read()
    title = re.search(r'<title>(.*?)</title>', t, re.S).group(1)
    helmet = re.search(r'<helmet>([\s\S]*?)</helmet>', t).group(1)
    body = re.search(r'</helmet>([\s\S]*?)</x-dc>', t).group(1)
    logic = re.search(r'<script type="text/x-dc"[^>]*?data-props=\'([^\']*)\'>([\s\S]*?)</script>', t)
    props, code = logic.group(1), wrap_concat(logic.group(2))
    code = code.replace(r".match(/\/_blob\/([0-9a-f]{32})/)", r".match(/([0-9a-f]{32})\./)")

    def sc_if(m):
        return '<template data-if="%s">' % path_of(re.search(r'value="([^"]*)"', m.group(0)).group(1))

    def sc_for(m):
        a = m.group(0)
        lst = path_of(re.search(r'list="([^"]*)"', a).group(1))
        as_ = re.search(r'as="([^"]*)"', a).group(1)
        return '<template data-for="%s" data-as="%s">' % (lst, as_)

    if name in NO_RAIN:
        body = strip_rain(body)
    body = re.sub(r'<sc-if\b[^>]*>', sc_if, body)
    body = re.sub(r'<sc-for\b[^>]*>', sc_for, body)
    body = body.replace('</sc-if>', '</template>').replace('</sc-for>', '</template>')
    if '<sc-' in body:
        raise SystemExit('leftover sc- tag in ' + name)

    page = ('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
            '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
            '<title>%s</title>\n<link rel="icon" href="assets/%s">\n%s\n</head>\n<body>\n'
            '<div id="dc-app"></div>\n<template id="dc-template">%s</template>\n'
            '<script id="dc-logic" type="text/x-dc" data-props=\'%s\'>%s</script>\n'
            '<script>window.DC_BLOBS=%s;window.__A=function(id){return "assets/"+(window.DC_BLOBS[id]||id)};</script>\n'
            '<script src="dc-lite.js"></script>\n<script src="ts-live.js"></script>\n</body>\n</html>\n') % (
                title, FAVICON, helmet.strip(), body, props, code, json.dumps(page_ids(t)))
    if 'tsr-rain"' in page:
        page = page.replace('</body>', TAP_BUNNY + '\n</body>')
    page = page.replace('</body>', RAIN_TUNE + '\n</body>')
    if name == 'PlansRegister':
        page = page.replace('</body>', PLAN_PICK + '\n</body>')
    page = re.sub(r'([A-Za-z][A-Za-z0-9]*)\.dc\.html(#[\w-]+)?', link, page)
    page = re.sub(r'/_blob/([a-f0-9]{32})', blob, page)
    return page


def page_ids(t):
    """ids this page's scripts can ask __A for (only those quoted as bare strings)."""
    ids = set(re.findall(r"'([a-f0-9]{32})'", t))
    return {i: blobs[i] for i in sorted(ids) if i in blobs}


PLAN_PICK = """<script>
(function(){
  function note(){var r=document.querySelector('input[name=plan]:checked'),n=document.getElementById('pl-note');
    if(n)n.textContent=(!r||r.value=='tiny')?'\u2B50 Free. No card needed.':'Payment comes next.';}
  function pick(){var m=(location.hash||'').match(/^#plan-(tiny|super|universal)$/);
    if(m){var r=document.querySelector('input[name=plan][value='+m[1]+']');if(r)r.checked=true;}note();}
  document.addEventListener('change',function(e){if(e.target&&e.target.name=='plan')note();});
  window.addEventListener('hashchange',pick);
  var tries=0;(function w(){if(document.querySelector('input[name=plan]'))pick();else if(tries++<50)setTimeout(w,100);})();
})();
</script>"""
# Joy (Dec 16): Free plan = just register, no payment; picked plan from the Plans page link


FAVICON = blobs.get('9345c40db1b815dc81231d9e70b89e78', '')  # wand bunny
os.makedirs(OUT, exist_ok=True)
for name, fn in PAGES.items():
    open(os.path.join(OUT, fn), 'w', encoding='utf-8').write(convert(name))
    print(name, '->', fn)
