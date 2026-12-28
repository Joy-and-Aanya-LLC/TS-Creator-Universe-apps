# Dec 28, 2026 (Joy): sign-up asks for three things only: first name, birth year and a parent's mobile
# number, as a "Grown-up step" with an "I agree" tick (same wording as creator-studio-v9-ready).
# Runs after patch_dec27.py in build.py on the finished page `s`. Uses once() from there.
# Books already on a device keep what they had (last name, title, parent email, favorite color).
def cut(a,z,new):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); i=s.index(a); j=s.index(z,i)+len(z); s=s[:i]+new+s[j:]

# the published page also has this tag (test period: no search engines)
once('<html><head><meta charset=utf8>','<html><head><meta name="robots" content="noindex"><meta charset=utf8>')

# 1. The form. "Edit" (a book that is already started) also shows the book title, so it can be changed.
cut('<form class="paper stack" id="setup"><h2>Welcome, young author!</h2>','Reply STOP to stop.</label></div>\n',
'''<form class="paper stack" id="setup"><p class="grownstep">👨‍👩‍👧 Grown-up step</p><h2>Sign up with a grown-up</h2><p class="sub">A parent or guardian fills this in with the young author.</p>
    <div class="field"><label for="nm">First name</label><input id="nm" maxlength="20" autocomplete="off" placeholder="Mira" required></div>
    <div class="field"><label for="by">Birth year</label><input id="by" maxlength="4" inputmode="numeric" autocomplete="off" placeholder="2018" required></div>
    ${S.editing?'<div class="field"><label for="tl">Book title</label><input id="tl" maxlength="80" autocomplete="off" placeholder="My Book"></div>':''}
    <div class="field"><label for="pph">Parent mobile</label><input id="pph" type="tel" maxlength="20" autocomplete="tel" inputmode="tel" placeholder="(617) 555-0123" required></div>
    <label class="agreebox"><input id="pagree" type="checkbox" required> <span><b>I agree.</b> I'm this child's parent or guardian. My child may record their voice in this app, and Tiny Star may keep the pages and recordings to make this book.</span></label>
''')
once('.kdpbody{display:flex;','''.grownstep{margin:0;align-self:flex-start;background:#2f6fe0;color:#fff;font:800 14px "Baloo 2",sans-serif;border-radius:999px;padding:4px 12px}
.agreebox{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.35;background:#fff6d6;border:2px solid #ffc93c;border-radius:12px;padding:10px;color:#1b2559}
.agreebox input{color-scheme:light;accent-color:#2f6fe0;width:24px;height:24px;flex:none;margin-top:1px}
.askveil{position:fixed;inset:0;z-index:140;background:rgba(11,20,70,.88);display:flex;align-items:center;justify-content:center;padding:20px}
.askcard{width:min(100%,360px);display:flex;flex-direction:column;gap:14px;text-align:center;padding:26px 20px;border-radius:26px;background:#fffaf0;border:4px solid #ffc93c;color:#1b2559}
.askcard label{font:800 24px/1.2 "Baloo 2",sans-serif}
.askcard input{width:100%;box-sizing:border-box;min-height:56px;padding:0 14px;border:3px solid #ffc93c;border-radius:18px;background:#fff;color:#14206b;font:700 20px "Baloo 2",sans-serif;text-align:center}
.kdpbody{display:flex;''')

# 2. Read, check and keep the answers
cut("  const pem=g('pem').toLowerCase(),","document.getElementById('ag')?.focus();return}\n",
'''  const year=new Date().getFullYear(),n=g('nm'),by=g('by').replace(/\\D/g,''),pph=g('pph');
  const bad=(id,m)=>{toast(m);document.getElementById(id)?.focus()};
  if(!n)return bad('nm','Please type the first name');
  if(by.length!=4||year-by<3||year-by>18)return bad('by','Please check the birth year');
  if(pph.replace(/\\D/g,'').length<10)return bad('pph','Please check the mobile number');
  if(!(document.getElementById('pagree')||{}).checked)return bad('pagree','A grown-up needs to tick "I agree"');
  const l=S.last||'',ag=String(year-by);
''')
cut("  S.name=n.split(/\\s+/)[0].slice(0,20);S.last=l.slice(0,30);","S.uid=S.uid||newBookId();\n",
'''  S.name=n.split(/\\s+/)[0].slice(0,20);S.byear=by;S.age=ag;S.pphone=pph.slice(0,20);S.pagree=S.pagree||{at:new Date().toISOString(),v:'2026-12-28'};S.uid=S.uid||newBookId();
  if(document.getElementById('tl'))S.title=g('tl').slice(0,80);S.editing=false;S._prev=null;
''')
cut("const v={nm:S.name,ln:S.last,","setTownSchool(S.city,S.school);",
"const v={nm:S.name,by:S.byear||(S.age?String(new Date().getFullYear()-S.age):''),tl:S.title,pph:S.pphone};S.name='';render(false);for(const id in v){const f=document.getElementById(id);if(f)f.value=v[id]||''}{const c=document.getElementById('pagree');if(c)c.checked=!!S.pagree}")
# leaving the Edit form without saving
once("S.title=S._prev.tl}S._prev=null;","S.title=S._prev.tl}S._prev=null;S.editing=false;")
once("if(all.meta){S.pemail=","if(all.meta){S.byear=all.meta.byear||'';S.pagree=all.meta.pagree||null;S.pemail=")
once("put('meta',{name:S.name,","put('meta',{byear:S.byear||'',pagree:S.pagree||null,name:S.name,")
# the town and school lists are not used any more
cut("/* ---------- Town and school dropdowns ---------- */","document.getElementById('schOther')?.focus()}});\n","")

# 3. An age worked out from the birth year alone can be one year off, so the child's page doesn't show it
once("${S.age?' · Age '+esc(S.age):''}","${S.age&&!S.byear?' · Age '+esc(S.age):''}")
once("${row('Favorite color',v(S.fav))}","${S.fav?row('Favorite color',v(S.fav)):''}")
once("['Favorite color',f(S.fav)],","...(S.fav?[['Favorite color',f(S.fav)]]:[]),")

# 4. Without a last name two children called Mira would share one Drive folder, and the second book would
#    replace the first. New books get a folder of their own: first name + 6 letters of the Book ID.
once("function logExtra(part)","function folderAuthor(A){return S.last?A:A+' '+bookId().replace(/[^a-z0-9]/gi,'').slice(-6)}\nfunction logExtra(part)")
assert s.count("tsStart',{author:A,")==3; s=s.replace("tsStart',{author:A,","tsStart',{author:folderAuthor(A),")

# 5. The book title is asked the first time it is needed (publish, PDF, audiobook, animation book)
once("/* ---------- router ---------- */",'''/* ---------- the book title, asked the first time a book is made or sent ---------- */
const TITLE_ACTS=['publish','pdf','kdpdrive','abmake','absend','animmake'];
function askTitle(then){const el=document.createElement('div');el.className='askveil';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Book title');
  el.innerHTML='<form class="askcard"><label for="askTtl">What is your book called?</label><input id="askTtl" maxlength="80" autocomplete="off" placeholder="My Book"><button class="btn btn-gold">OK</button><button type="button" class="btn btn-ghost btn-sm" id="askBack">Not now</button></form>';
  document.body.appendChild(el);const f=el.querySelector('input');f.focus();
  el.querySelector('#askBack').onclick=()=>el.remove();
  el.querySelector('form').onsubmit=e=>{e.preventDefault();const t=f.value.trim().slice(0,80);if(!t){f.focus();return}S.title=t;saveMeta();saveBookEntry();el.remove();render(false);then()}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a||a.disabled||S.title||!S.name||!TITLE_ACTS.includes(a.dataset.act))return;
  const act=a.dataset.act;if(['publish','pdf'].includes(act)&&CH.some(k=>!S.pages[k]))return;
  e.stopImmediatePropagation();askTitle(()=>{const b=document.querySelector(`[data-act="${act}"]`);if(b)b.click()})},true);
/* ---------- router ---------- */''')
