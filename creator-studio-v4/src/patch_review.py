# Dec 4 2026: everything the Tiny Star review page needs from the Studio
# - a parent email and mobile number on the Info form (for "Send back" notices)
# - a permanent Book ID for each book, sent with every publish to the Publishing Log
# - which part of the book was published (Paper book / Audiobook / Animation book)

# 1. Info form: parent email, parent mobile and text-message consent, after Country
rep('<div class="field"><label for="cty">Country</label><input id="cty" maxlength="40" autocomplete="off" value="USA" required></div>',
    '<div class="field"><label for="cty">Country</label><input id="cty" maxlength="40" autocomplete="off" value="USA" required></div>'
    '\n    <div class="paper-note" style="border-top:2px dashed rgba(255,201,60,.5);padding-top:10px;display:flex;flex-direction:column;gap:10px"><p class="sub" style="margin:0">For a grown-up: where Tiny Star sends news about this book.</p>'
    '<div class="field"><label for="pem">Parent email</label><input id="pem" type="email" maxlength="120" autocomplete="email" inputmode="email" placeholder="parent@example.com" required></div>'
    '<div class="field"><label for="pph">Parent mobile <span class="sub">(for text messages)</span></label><input id="pph" type="tel" maxlength="20" autocomplete="tel" inputmode="tel" placeholder="(617) 555-0123"></div>'
    '<label style="display:flex;gap:10px;align-items:flex-start;font-weight:700;font-size:14px;line-height:1.35"><input id="psms" type="checkbox" style="width:22px;height:22px;flex:none;margin-top:1px"> '
    'Text me about this book (for example, if a page needs fixing). Message and data rates may apply. Reply STOP to stop.</label></div>')

# 2. Read and check the new fields when the form is sent
rep("[co,'country','cty'],[fav,'favorite color','fav']]",
    "[co,'country','cty'],[fav,'favorite color','fav'],[pem,'parent email','pem']]")
rep("const fav=g('fav'),", "const pem=g('pem').toLowerCase(),pph=g('pph'),psms=!!(document.getElementById('psms')||{}).checked,fav=g('fav'),")
rep("if(+ag<3||+ag>18){",
    "if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(pem)){toast('Please check the parent email');document.getElementById('pem')?.focus();return}"
    "if(pph&&pph.replace(/\\D/g,'').length<10){toast('Please check the mobile number');document.getElementById('pph')?.focus();return}"
    "if(+ag<3||+ag>18){")
rep("S.country=co.slice(0,40);S.fav=fav.slice(0,80);",
    "S.country=co.slice(0,40);S.fav=fav.slice(0,80);S.pemail=pem.slice(0,120);S.pphone=pph.slice(0,20);S.psms=psms&&!!pph;S.uid=S.uid||newBookId();")

# 3. Keep them with the book on the device
rep("country:S.country||'',zip:S.zip||'',fav:S.fav||''})}",
    "country:S.country||'',zip:S.zip||'',fav:S.fav||'',pemail:S.pemail||'',pphone:S.pphone||'',psms:!!S.psms,uid:S.uid||''})}"
    "\nfunction newBookId(){try{return crypto.randomUUID()}catch(_){return 'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,10)}}"
    "\nfunction bookId(){if(!S.uid){S.uid=newBookId();saveMeta()}return S.uid}"
    "\nfunction logExtra(part){advDone(part);return {bookId:bookId(),part:part,parentEmail:S.pemail||'',parentPhone:S.pphone||'',textOk:S.psms?'Yes':'No'}}"
    "\n/* Young Author Adventure: each published part of each book, read by ../adventure/ on this device */"
    "\nfunction advDone(part){try{const k='tsStudio.progress',all=JSON.parse(localStorage.getItem(k)||'{}'),id=bookId(),b=all[id]||{};"
    "b.title=titleText();b.pages=count();b[part=='Paper book'?'paper':part=='Audiobook'?'audio':'anim']=Date.now();"
    "if(part=='Animation book'&&!b.audio)b.audio=Date.now();"   # the animation pass also makes and sends the audiobook
    "all[id]=b;localStorage.setItem(k,JSON.stringify(all))}catch(_){}}")
rep("if(all.meta){S.name=all.meta.name||'';",
    "if(all.meta){S.pemail=all.meta.pemail||'';S.pphone=all.meta.pphone||'';S.psms=!!all.meta.psms;S.uid=all.meta.uid||'';S.name=all.meta.name||'';")

# 4. Editing the Info form shows the saved parent details
rep("fav:S.fav};S.name='';render(false);for(const id in v){const f=document.getElementById(id);if(f)f.value=v[id]||''}",
    "fav:S.fav,pem:S.pemail,pph:S.pphone};S.name='';render(false);for(const id in v){const f=document.getElementById(id);if(f)f.value=v[id]||''}"
    "{const c=document.getElementById('psms');if(c)c.checked=!!S.psms}")

# 5. Every publish sends the Book ID, the part published and the parent contact
import re as _re
_calls=[m.start() for m in _re.finditer(_re.escape("gsTry('tsLog',{"),s)]
if len(_calls)!=3: sys.exit('TSLOG COUNT %d'%len(_calls))
def _part(i):
    seg=s[i:i+700]
    if "saved:'Audiobook'" in seg: return "'Audiobook'"
    if "saved:saved.join(', ')" in seg: return "'Animation book'"
    return "'Paper book'"
for i in reversed(_calls):
    s=s[:i]+"gsTry('tsLog',{..."+"logExtra("+_part(i)+"),"+s[i+len("gsTry('tsLog',{"):]
