# Run from the repo root: python3 tools/build-library-pages.py docs/new-website
"""Builds library.html and book.html from the shared look of about.html (style, header, footer)."""
import re, sys
SITE = sys.argv[1]
src = open(f'{SITE}/about.html', encoding='utf8').read()

style = src[src.find('<style>'):src.find('</style>') + 8]
head_links = src[src.find('<link rel="preconnect"'):src.find('<style>')]
header = src[src.find('<!-- HEADER -->'):src.find('</section>', src.find('<!-- HEADER -->')) + 10]
# Make "Read" the current page and point it at the library.
header = header.replace(
    '<a href="about.html" style="color: #e0520a; text-decoration: underline; text-decoration-color: #ffb020; text-decoration-thickness: 3px; text-underline-offset: 6px" aria-current="page">About</a>',
    '<a href="about.html" style="color: #1b2a6b; text-decoration: none">About</a>')
header = header.replace(
    '<a href="index.html#read" style="color: #1b2a6b; text-decoration: none">Read</a>',
    '<a href="library.html" style="color: #e0520a; text-decoration: underline; text-decoration-color: #ffb020; text-decoration-thickness: 3px; text-underline-offset: 6px" aria-current="page">Read</a>')
assert 'library.html' in header and 'aria-current' in header
footer = src[src.find('<footer'):src.find('</footer>') + 9]
star_div = '<div class="ts-div" aria-hidden="true"><i></i><svg viewBox="0 0 24 24" style="width: 30px; height: 30px; flex: none"><path d="M12 2l2.9 6.3 6.9.7-5.2 4.6 1.5 6.8L12 17l-6.1 3.4 1.5-6.8L2.2 9l6.9-.7z" fill="#ffc928" stroke="#e39b00" stroke-width="1.2" stroke-linejoin="round"/></svg><i style="transform: scaleX(-1)"></i></div>'

EXTRA_CSS = """
<style>
.ts-h2{margin:0;font-weight:900;font-size:clamp(26px,3vw,40px);color:#16236b}
.ts-lead{margin:10px 0 0;font-weight:700;font-size:18px;line-height:1.55;color:#2c3a85}
.ts-pill{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:52px;padding:0 26px;border-radius:999px;background:linear-gradient(180deg,#ff9a2e 0%,#ff6a00 60%,#f55a00 100%);border:1.5px solid #ffd45c;color:#fff!important;font:900 19px 'Nunito',sans-serif;text-decoration:none;box-shadow:0 3px 0 rgba(214,90,0,.45),0 0 18px rgba(255,160,50,.45);cursor:pointer;text-shadow:0 1px 2px rgba(150,45,0,.5)}
.ts-pill.ts-ghost{background:#fff;color:#d9480a!important;border:2px solid #ff7a1a;box-shadow:none;text-shadow:none}
.ts-pill[disabled]{opacity:.45;cursor:not-allowed}
.ts-shelf{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:26px;margin-top:26px}
.ts-bookcard{display:block;text-decoration:none;color:#16236b;background:#fff;border-radius:22px;padding:12px 12px 16px;box-shadow:0 0 0 2px #ffe3a0,0 10px 26px rgba(220,160,60,.18);transition:transform .2s}
.ts-bookcard:hover{transform:translateY(-4px)}
.ts-bookcard img{display:block;width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;box-shadow:0 4px 12px rgba(0,0,0,.18)}
.ts-bookcard b{display:block;margin-top:12px;font:900 18px 'Fraunces',Georgia,serif;line-height:1.2}
.ts-bookcard span{display:block;margin-top:4px;font-weight:800;font-size:15px;color:#e0520a}
.ts-search{font:700 17px 'Nunito',sans-serif;color:#16236b;min-height:50px;padding:0 18px;border:2px solid #f3cf6a;border-radius:999px;background:#fff;width:min(420px,100%);box-sizing:border-box}
/* reader */
.ts-reader{position:relative;background:#fff;border-radius:26px;padding:22px;box-shadow:0 0 0 2px #ffe3a0,0 10px 26px rgba(220,160,60,.18)}
.ts-spread{display:flex;justify-content:center;align-items:stretch;gap:0;perspective:2200px;min-height:200px}
.ts-page{flex:0 1 46%;max-width:520px;aspect-ratio:1;background:#fafafa;box-shadow:0 6px 18px rgba(0,0,0,.18);overflow:hidden;position:relative}
.ts-page img{display:block;width:100%;height:100%;object-fit:contain;background:#fff}
.ts-page.left{border-radius:10px 2px 2px 10px}.ts-page.right{border-radius:2px 10px 10px 2px}
.ts-page.single{flex-basis:92%;border-radius:10px}
.ts-page.blank{background:linear-gradient(135deg,#fff6d8,#ffe6a0)}
.ts-turn{animation:tsTurn .45s ease}
@keyframes tsTurn{from{transform:rotateY(-14deg);opacity:.35}to{transform:none;opacity:1}}
.ts-endcard{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:12px;padding:22px;height:100%;box-sizing:border-box;background:linear-gradient(180deg,#fffbea,#ffeebd)}
.ts-endcard b{font:900 clamp(20px,2.2vw,28px) 'Fraunces',Georgia,serif;color:#16236b}
.ts-endcard p{margin:0;font-weight:700;color:#2c3a85;font-size:16px}
.ts-controls{display:flex;align-items:center;justify-content:center;gap:16px;margin-top:18px;flex-wrap:wrap}
.ts-arrow{width:58px;height:58px;border-radius:50%;border:2px solid #ff7a1a;background:#fff;color:#d9480a;font:900 26px 'Nunito',sans-serif;cursor:pointer}
.ts-arrow[disabled]{opacity:.35;cursor:default}
.ts-count{font-weight:900;font-size:17px;color:#16236b;min-width:150px;text-align:center}
.ts-badge{display:inline-block;padding:4px 12px;border-radius:999px;background:#6b3fd1;color:#ffd84a;font-weight:900;font-size:14px}
.ts-buy{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start}
.ts-qty{display:inline-flex;align-items:center;border:2px solid #f3cf6a;border-radius:999px;background:#fff;overflow:hidden}
.ts-qty button{width:48px;height:48px;border:0;background:#fff7dc;font:900 22px 'Nunito',sans-serif;color:#d9480a;cursor:pointer}
.ts-qty output{min-width:48px;text-align:center;font:900 20px 'Nunito',sans-serif;color:#16236b}
.ts-note{font-weight:700;font-size:14px;color:#55608f;line-height:1.5}
@media (max-width:700px){.ts-reader{padding:12px}.ts-count{min-width:0;font-size:15px}.ts-controls{gap:10px;flex-wrap:nowrap}.ts-shelf{grid-template-columns:repeat(2,1fr);gap:14px}.ts-bookcard b{font-size:15px}}
@media (prefers-reduced-motion:reduce){.ts-turn{animation:none}}
</style>
"""

def page(title, body, script):
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
{head_links}{style}
{EXTRA_CSS}
</head>
<body>
<div class="ts-outer" style="min-height: 100vh; font-family: 'Nunito', system-ui, sans-serif; color: #1b2a6b; padding: 0 14px; box-sizing: border-box">
<div class="ts-wrap ts-yellow ts-inner" style="padding: 0 16px; box-shadow: 0 0 60px rgba(150,200,255,.35)">

  {header}
{body}
  {footer}
</div>
<img class="ts-earth" src="assets/9d451dc3dba64bec39d59559b43ac6e3.webp" alt="" aria-hidden="true">
</div>
<script src="books/catalog.js"></script>
<script>
{script}
</script>
</body>
</html>
"""

library_body = f"""
  <section class="ts-sec" style="padding: 26px 24px 8px; text-align: center">
    <p style="margin: 0 0 8px; font-weight: 800; font-size: 17px; color: #e0520a">Tiny Star Library</p>
    <h1 class="serif" style="margin: 0; font-weight: 900; font-size: clamp(34px, 4.4vw, 58px); line-height: 1.08; color: #16236b">Books by Young Authors</h1>
    <p class="ts-lead" style="max-width: 760px; margin-left: auto; margin-right: auto">Every word and every drawing in these books was made by a child. Open any book to read the first pages free, then order the paperback.</p>
    <p style="margin: 20px 0 0"><label for="q" style="position:absolute;left:-9999px">Search books</label><input id="q" class="ts-search" type="search" placeholder="Search by title or author"></p>
  </section>
  {star_div}
  <section class="ts-sec" style="padding: 8px 24px 30px">
    <div id="shelf" class="ts-shelf"></div>
    <p id="empty" class="ts-lead" style="display:none;text-align:center">No books match your search.</p>
  </section>
"""

library_js = r"""
(function(){
  var shelf=document.getElementById('shelf'), q=document.getElementById('q'), empty=document.getElementById('empty');
  function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function draw(){
    var t=(q.value||'').toLowerCase().trim();
    var list=(window.TS_BOOKS||[]).filter(function(b){return !t||(b.title+' '+b.author).toLowerCase().indexOf(t)>=0;});
    shelf.innerHTML=list.map(function(b){
      return '<a class="ts-bookcard" href="book.html?b='+encodeURIComponent(b.slug)+'"><img src="books/'+b.slug+'/cover.jpg" alt="'+esc(b.title)+' cover" loading="lazy"><b>'+esc(b.title)+'</b><span>By '+esc(b.author)+'</span></a>';
    }).join('');
    empty.style.display=list.length?'none':'block';
  }
  q.addEventListener('input',draw); draw();
})();
"""

book_body = f"""
  <section class="ts-sec" style="padding: 18px 24px 6px">
    <p style="margin: 0"><a href="library.html" style="font-weight: 800">&larr; All books</a></p>
    <div id="notfound" style="display:none"><h1 class="serif ts-h2" style="margin-top:16px">We couldn't find that book.</h1><p class="ts-lead"><a href="library.html">Go back to the library</a></p></div>
    <div id="top" style="display:flex;flex-wrap:wrap;gap:22px 36px;align-items:center;margin-top:14px">
      <img id="cover" src="" alt="" style="width:min(230px,60vw);aspect-ratio:1;object-fit:cover;border-radius:14px;box-shadow:0 8px 22px rgba(0,0,0,.22)">
      <div style="flex:1 1 360px;min-width:0">
        <span class="ts-badge">Young Author</span>
        <h1 id="title" class="serif" style="margin: 10px 0 0; font-weight: 900; font-size: clamp(32px, 4vw, 52px); line-height: 1.08; color: #16236b"></h1>
        <p id="by" style="margin: 8px 0 0; font-weight: 900; font-size: 21px; color: #e0520a"></p>
        <p id="desc" class="ts-lead"></p>
        <p style="margin:18px 0 0;display:flex;gap:12px;flex-wrap:wrap"><a class="ts-pill" href="#read">Read the first pages</a><a class="ts-pill ts-ghost" href="#buy">Order the paperback</a></p>
      </div>
    </div>
  </section>
  {star_div}
  <section id="read" class="ts-sec" style="padding: 10px 24px 18px">
    <h2 class="serif ts-h2" style="text-align:center;margin-bottom:16px">Read the First Pages Free</h2>
    <div class="ts-reader">
      <div id="spread" class="ts-spread" aria-live="polite"></div>
      <div class="ts-controls">
        <button id="prev" class="ts-arrow" aria-label="Previous page">&#8592;</button>
        <span id="count" class="ts-count"></span>
        <button id="next" class="ts-arrow" aria-label="Next page">&#8594;</button>
      </div>
    </div>
  </section>
  {star_div}
  <section id="buy" class="ts-sec" style="padding: 10px 24px 30px">
    <div class="ts-card" style="padding: 26px">
      <div class="ts-buy">
        <img id="cover2" src="" alt="" style="width:150px;aspect-ratio:1;object-fit:cover;border-radius:10px;box-shadow:0 6px 16px rgba(0,0,0,.2)">
        <div style="flex:1 1 320px;min-width:0">
          <h2 class="serif ts-h2">Order the Paperback</h2>
          <p class="ts-lead" style="margin-top:6px">Full-color 8.5 × 8.5 inch paperback, printed and mailed to you.</p>
          <p style="margin:14px 0 0;font:900 30px 'Nunito',sans-serif;color:#16236b"><span id="price"></span> <span style="font-size:16px;color:#55608f">each</span></p>
          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-top:14px">
            <div class="ts-qty"><button id="minus" aria-label="One fewer copy">−</button><output id="qty" aria-live="polite">1</output><button id="plus" aria-label="One more copy">+</button></div>
            <span id="total" style="font-weight:900;font-size:18px;color:#16236b"></span>
          </div>
          <p style="margin:18px 0 0"><a id="order" class="ts-pill" href="#">Buy now</a></p>
          <p id="how" class="ts-note" style="margin-top:12px"></p>
        </div>
      </div>
    </div>
  </section>
"""

book_js = r"""
(function(){
  var shop=window.TS_SHOP||{}, books=window.TS_BOOKS||[];
  var slug=new URLSearchParams(location.search).get('b');
  var b=books.filter(function(x){return x.slug===slug;})[0];
  if(!b){document.getElementById('top').style.display='none';document.getElementById('read').style.display='none';document.getElementById('buy').style.display='none';document.getElementById('notfound').style.display='block';return;}
  var base='books/'+b.slug+'/';
  document.title='Tiny Star — '+b.title+' by '+b.author;
  ['cover','cover2'].forEach(function(id){var im=document.getElementById(id);im.src=base+'cover.jpg';im.alt=b.title+' cover';});
  document.getElementById('title').textContent=b.title;
  document.getElementById('by').textContent='By '+b.author+(b.age?' · age '+b.age:'');
  document.getElementById('desc').textContent=b.description||'';

  /* ---- flip-book reader ---- */
  var n=b.previewPages, spread=document.getElementById('spread'), prev=document.getElementById('prev'), next=document.getElementById('next'), count=document.getElementById('count');
  // view 0 = cover alone, then pages in pairs; last view adds the "end of preview" card.
  function wide(){return window.matchMedia('(min-width: 760px)').matches;}
  function pageHtml(i,cls){
    if(i==='end') return '<div class="ts-page '+cls+'"><div class="ts-endcard"><b>That’s the free preview!</b><p>Find out what happens next in the paperback.</p><a class="ts-pill" href="#buy">Order the paperback</a></div></div>';
    if(i==='cover') return '<div class="ts-page single" style="max-width:520px"><img src="'+base+'cover.jpg" alt="'+b.title+' cover"></div>';
    var f=('0'+i).slice(-2);
    return '<div class="ts-page '+cls+'"><img src="'+base+'p'+f+'.jpg" alt="Page '+i+' of '+b.title+'"></div>';
  }
  function views(){
    var v=[['cover']], seq=[];
    for(var i=1;i<=n;i++)seq.push(i); seq.push('end');
    if(wide()){for(var k=0;k<seq.length;k+=2)v.push(seq.slice(k,k+2));}
    else seq.forEach(function(s){v.push([s]);});
    return v;
  }
  var at=0;
  function draw(anim){
    var v=views(); if(at>=v.length)at=v.length-1;
    var cur=v[at];
    spread.innerHTML=cur.length===1?(cur[0]==='cover'?pageHtml('cover'):pageHtml(cur[0],'single')):pageHtml(cur[0],'left')+pageHtml(cur[1],'right');
    if(anim)spread.firstChild&&spread.lastChild.classList.add('ts-turn');
    prev.disabled=at===0; next.disabled=at===v.length-1;
    var nums=cur.filter(function(x){return typeof x==='number';});
    count.textContent=cur[0]==='cover'?'Cover':(nums.length?('Page '+nums.join('–')+' of '+b.totalPages):'End of preview');
  }
  prev.onclick=function(){if(at>0){at--;draw(true);}};
  next.onclick=function(){at++;draw(true);};
  document.addEventListener('keydown',function(e){if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight'&&!next.disabled)next.onclick();if(e.key==='ArrowLeft'&&!prev.disabled)prev.onclick();});
  var sx=null;spread.addEventListener('touchstart',function(e){sx=e.touches[0].clientX;},{passive:true});
  spread.addEventListener('touchend',function(e){if(sx===null)return;var dx=e.changedTouches[0].clientX-sx;sx=null;if(dx<-40&&!next.disabled)next.onclick();if(dx>40&&!prev.disabled)prev.onclick();});
  window.addEventListener('resize',function(){draw(false);});
  draw(false);

  /* ---- order ---- */
  var price=shop.price||15.99, q=1, qty=document.getElementById('qty'), total=document.getElementById('total'), order=document.getElementById('order'), how=document.getElementById('how');
  function money(x){return '$'+x.toFixed(2);}
  document.getElementById('price').textContent=money(price);
  function upd(){
    qty.textContent=q; total.textContent='Total: '+money(q*price)+' + shipping';
    if(shop.stripePaymentLink){
      order.href=shop.stripePaymentLink+(shop.stripePaymentLink.indexOf('?')<0?'?':'&')+'client_reference_id='+encodeURIComponent(b.slug);
      order.textContent='Buy now';
      how.textContent='You’ll pay securely with Stripe. On the payment page, set the number of copies to '+q+'. We print your books and mail them to you.';
    } else {
      var subject='Paperback order: '+b.title+' by '+b.author+' ('+q+' '+(q===1?'copy':'copies')+')';
      var bodyTxt='Hello Tiny Star,\n\nI would like to order '+q+' paperback '+(q===1?'copy':'copies')+' of "'+b.title+'" by '+b.author+'.\n\nMy name:\nMailing address:\nPhone:\n\nThank you!';
      order.href='mailto:'+(shop.orderEmail||'joy@thetinystar.com')+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(bodyTxt);
      order.textContent='Order by email';
      how.textContent='Online payment is coming soon. For now, send us this order email and we’ll reply with payment details and a shipping date.';
    }
  }
  document.getElementById('minus').onclick=function(){if(q>1){q--;upd();}};
  document.getElementById('plus').onclick=function(){if(q<50){q++;upd();}};
  upd();
})();
"""

open(f'{SITE}/library.html', 'w', encoding='utf8').write(page('Tiny Star — Library', library_body, library_js))
open(f'{SITE}/book.html', 'w', encoding='utf8').write(page('Tiny Star — Book', book_body, book_js))
print('ok')
