# Creator Studio v7 (Dec 23, 2026): connected to the young author's Tiny Star account.
# Runs at the end of build.py on the finished page `s`.
# - Info form: author name = first name + last-name initial OR a pen name; birth year and month
#   (no age, town, state, school or country: Joy, Dec 23). Opened from the website, it fills these
#   from the account and hides them; the grown-up's email comes from the account too.
# - Publish my paper book also saves the book to My creations (account.js).
def v7(o, n, cnt=1):
    global s
    c = s.count(o)
    if c != cnt: sys.exit(f'V7 COUNT {c}: {o[:90]}')
    s = s.replace(o, n)

# ---------- the Info form ----------
a = s.index('<div class="row" style="gap:10px;align-items:flex-end"><div class="field" style="flex:1;min-width:130px"><label for="nm">First name</label>')
b = s.index('<div class="paper-note"', a)
assert s.count('<div class="paper-note"') == 1
YEARS = "${Array.from({length:16},(_,i)=>new Date().getFullYear()-3-i).map(y=>`<option>${y}</option>`).join('')}"
MONTHS = "${['January','February','March','April','May','June','July','August','September','October','November','December'].map((m,i)=>`<option value=\"${i+1}\">${m}</option>`).join('')}"
FAV = s[s.index('<select id="fav" required>', a):s.index('</select>', s.index('<select id="fav" required>', a)) + 9].replace('<select id="fav" required>', '<select id="fav">')
form = ('<p class="acctwho" id="acctWho" hidden>⭐ Author: <b></b></p>'
  '<div id="nameBlock" class="stack" style="gap:12px">'
  '<div class="field"><span class="flabel">My author name</span><div class="nmopt" role="radiogroup" aria-label="My author name">'
  '<label><input type="radio" name="nmk" value="real" checked><span>First name + last initial</span></label>'
  '<label><input type="radio" name="nmk" value="pen"><span>Pen name</span></label></div></div>'
  '<div class="row" id="realWrap" style="gap:10px;align-items:flex-end;flex-wrap:nowrap"><div class="field" style="flex:1;min-width:0"><label for="nm">First name</label><input id="nm" maxlength="20" autocomplete="off" placeholder="Mira"></div>'
  '<div class="field" style="flex:0 0 104px;width:104px;min-width:0"><label for="ln">Last initial</label><input id="ln" maxlength="1" autocomplete="off" placeholder="C" style="text-transform:uppercase"></div></div>'
  '<div class="field" id="penWrap" hidden><label for="pn">Pen name</label><input id="pn" maxlength="30" autocomplete="off" placeholder="Star Writer"></div>'
  '<div class="row" style="gap:10px;align-items:flex-end;flex-wrap:nowrap"><div class="field" style="flex:1;min-width:0"><label for="by">Birth year</label><select id="by"><option value="">Year</option>' + YEARS + '</select></div>'
  '<div class="field" style="flex:1.3;min-width:0"><label for="bm">Birth month</label><select id="bm"><option value="">Month</option>' + MONTHS + '</select></div></div>'
  '</div>'
  '<div class="field"><label for="fav">My favorite color</label>' + FAV + '</div>'
  '<div class="field"><label for="tl">Book title</label><input id="tl" maxlength="80" autocomplete="off" placeholder="A Little Girl in A Big Rock Scramble"></div>\n    ')
s = s[:a] + form + s[b:]
# the grown-up part: not shown when the account already gives the email
v7('<div class="paper-note"', '${ACCT.on?\'<p class="sub acctnote">✓ Signed in to your Tiny Star account. Your book will be saved to My creations.</p>\':\'\'}<div class="paper-note" ${ACCT.on?\'hidden\':\'\'}')
v7('placeholder="parent@example.com" required>', 'placeholder="parent@example.com">')

# ---------- Start my book ----------
a = s.index("document.addEventListener('submit',e=>{if(e.target.id!='setup')return;")
b = s.index("S.screen='map';render(false)});", a) + len("S.screen='map';render(false)});")
s = s[:a] + r"""document.addEventListener('submit',e=>{if(e.target.id!='setup')return;e.preventDefault();const g=id=>((document.getElementById(id)||{}).value||'').trim();
  const pen=(document.querySelector('input[name="nmk"]:checked')||{}).value=='pen';
  const pem=ACCT.on?ACCT.email:g('pem').toLowerCase(),pph=ACCT.on?'':g('pph'),psms=!ACCT.on&&!!(document.getElementById('psms')||{}).checked,fav=g('fav'),t=g('tl'),by=g('by'),bm=g('bm');
  const n=pen?g('pn').replace(/\s+/g,' '):g('nm'),l=pen?'':g('ln').replace(/[^A-Za-z]/g,'').slice(0,1).toUpperCase();
  const miss=[[n,pen?'pen name':'first name',pen?'pn':'nm'],[pen||l,'first letter of the last name','ln'],[by,'birth year','by'],[bm,'birth month','bm'],[fav,'favorite color','fav'],[pem,'parent email','pem']].find(x=>!x[0]);
  if(miss){const nb=document.getElementById('nameBlock');if(nb&&['nm','ln','pn','by','bm'].includes(miss[2]))nb.hidden=false;toast((['by','bm','fav'].includes(miss[2])?'Please choose the ':'Please type the ')+miss[1]);document.getElementById(miss[2])?.focus();return}
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(pem)){toast('Please check the parent email');document.getElementById('pem')?.focus();return}if(pph&&pph.replace(/\D/g,'').length<10){toast('Please check the mobile number');document.getElementById('pph')?.focus();return}
  const now=new Date();let ag=now.getFullYear()-(+by);if(now.getMonth()+1<(+bm))ag--;
  S.pen=pen;S.name=pen?n.slice(0,30):n.split(/\s+/)[0].slice(0,20);S.last=l;S.by=+by;S.bm=+bm;S.age=String(ag);S.title=t;S.city='';S.school='';S.state='';S.country='';S.fav=fav.slice(0,80);S.pemail=pem.slice(0,120);S.pphone=pph.slice(0,20);S.psms=psms&&!!pph;S.uid=S.uid||newBookId();
  S.kdp=S.kdp||{};const full=pen?S.name:(S.name+' '+l+'.');if(!S.kdp.author||S.kdp.author==S.kdp._autoAuthor){S.kdp.author=full;S.kdp._autoAuthor=full}S.kdp.age=String(ag);put('kdp',S.kdp);
  saveMeta();saveBookEntry();put('@cur',BID);S.screen='map';render(false);if(ACCT.on)acctSaveProfile()});""" + s[b:]

# ---------- keep pen name and birth month with the book ----------
v7("uid:S.uid||''})}", "uid:S.uid||'',pen:!!S.pen,by:S.by||'',bm:S.bm||''})}")
v7("S.uid=all.meta.uid||'';", "S.uid=all.meta.uid||'';S.pen=!!all.meta.pen;S.by=all.meta.by||'';S.bm=all.meta.bm||'';")
v7("setTownSchool(S.city,S.school);document.getElementById('nm')?.focus();S._prev=keep}", "v7Fill();document.getElementById(S.pen?'pn':'nm')?.focus();S._prev=keep}")
v7("app.innerHTML=({home,map,read,books,audio,anim})[S.screen]();", "app.innerHTML=({home,map,read,books,audio,anim})[S.screen]();if(document.getElementById('setup'))v7Fill();")

# ---------- Publish also saves to My creations ----------
v7("if(act=='publish'){publishBook(a);return}", "if(act=='publish'){publishBook(a);acctSaveBook();return}")

# ---------- look (website colours: starlight blue, warm yellow) ----------
CSS = """
.nmopt{display:flex;gap:8px;flex-wrap:wrap}
.nmopt label{flex:1;min-width:140px;display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:16px;border:2.5px solid #eadfb6;background:#fff;font-weight:800;font-size:15px;color:#1b2559;cursor:pointer}
.nmopt label:has(input:checked){border-color:#ffb000;background:#fff6d6;box-shadow:0 3px 0 rgba(214,140,0,.25)}
.nmopt input{width:20px;height:20px;accent-color:#ff8a00;flex:none}
.flabel{font-weight:800;font-size:15px;color:#3b4472}
.acctwho{margin:0;padding:10px 14px;border-radius:16px;background:#e6f0ff;border:2px solid #a9cdfb;font-weight:800;color:#1d3f8f}
.acctnote{margin:0;padding:10px 14px;border-radius:16px;background:#fff6d6;border:2px dashed #ffc93c;color:#6b4e00 !important;font-weight:700}
.acctveil{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:24px;background:radial-gradient(circle at 50% 30%,#2b4fb8 0%,#14206b 70%)}
.acctcard{max-width:340px;width:100%;display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center;padding:28px 22px;border-radius:28px;background:#fffaf0;border:4px solid #ffc93c;box-shadow:0 10px 0 rgba(0,0,0,.18);font-family:inherit;color:#1b2559}
.acctcard b{font-size:21px;line-height:1.25}.acctcard span{font-size:16px;line-height:1.4}
.acctok{display:flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:50%;background:#ffc93c;color:#14206b;font-size:36px !important;font-weight:900}
.acctspin{width:56px;height:56px;border-radius:50%;border:7px solid #ffe7a0;border-top-color:#ff8a00;animation:acctspin 1s linear infinite}
@keyframes acctspin{to{transform:rotate(360deg)}}
.acctbar{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:9998;max-width:calc(100% - 32px);padding:12px 20px;border-radius:999px;background:#14206b;color:#ffe08a;border:3px solid #ffc93c;font-weight:800;font-size:15px;box-shadow:0 6px 0 rgba(0,0,0,.2);text-align:center}
.acctbar.ok{background:#1f7a3a;color:#fff;border-color:#9fe0ad}.acctbar.bad{background:#fff3e6;color:#8a3b00;border-color:#ff9a4a;border-radius:20px}
"""
i = s.index('</style>'); s = s[:i] + CSS + s[i:]

# ---------- account.js: a stub before the app's script, the module after it ----------
i = s.index('<body>\n') + len('<body>\n')
s = s[:i] + '<script>var ACCT={on:false,email:"",child:null};</script>\n' + s[i:]
j = s.rindex('</body>')
s = s[:j] + '<script>\n' + open('account.js', encoding='utf-8').read() + '\n</script>\n' + s[j:]
