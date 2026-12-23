/* Creator Studio v7: the young author's Tiny Star account (Dec 23, 2026)
   Opened from the website ("Publish your book" or the Scan to Create QR) with ?link=<one-time code>:
   the code is swapped for a sign-in to the same family account (edge function studio-link), so the
   grown-up does not type an email again, and the Info form only asks what the account doesn't know.
   When the book is published it is also saved to the account: page pictures go to the family's
   PRIVATE folder and the book appears in My creations on the website, waiting for Tiny Star.
   Opened on its own (no code), the app works as before. Nothing here logs names or emails. */
(function(){
const CFG={url:'https://tcapttqgrawicidacnnn.supabase.co',key:'sb_publishable_OocJHcxJFy6SRFe1tCOzqQ_IGJRO3Vl'};
const KEY='tsStudio.acct';
let A=null;try{A=JSON.parse(localStorage.getItem(KEY)||'null')}catch(_){}
const keep=()=>{try{A?localStorage.setItem(KEY,JSON.stringify(A)):localStorage.removeItem(KEY)}catch(_){}};
function sync(){ACCT.on=!!(A&&A.access_token&&A.child);ACCT.email=A&&A.email||'';ACCT.child=A&&A.child||null}

async function j(r){let b={};try{b=await r.json()}catch(_){}if(!r.ok){const e=new Error(b.error||b.msg||b.message||('HTTP '+r.status));e.status=r.status;throw e}return b}
function session(t){A=Object.assign(A||{},{access_token:t.access_token,refresh_token:t.refresh_token,expires_at:Date.now()+(+t.expires_in||3600)*1000,uid:t.user&&t.user.id||A&&A.uid,email:t.user&&t.user.email||A&&A.email});keep()}
async function fresh(){if(!A||!A.refresh_token)throw new Error('signed out');if(A.expires_at>Date.now()+60000)return;
  try{session(await j(await fetch(CFG.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:A.refresh_token})})))}
  catch(e){if(e.status==400||e.status==401){A=null;keep();sync()}throw e}}
async function api(path,opt={}){await fresh();const h=Object.assign({apikey:CFG.key,Authorization:'Bearer '+A.access_token,'Content-Type':'application/json'},opt.headers||{});
  const r=await fetch(CFG.url+'/rest/v1/'+path,{method:opt.method||'GET',headers:h,body:opt.body?JSON.stringify(opt.body):undefined});
  if(r.status==204||(r.status==201&&!/representation/.test(h.Prefer||'')))return null;return j(r)}
const COLS='id,first_name,last_name,display_name,birth_year,birth_month';
async function loadChild(id){const q=id?'children?select='+COLS+'&id=eq.'+id:'children?select='+COLS+'&order=created_at&limit=1';const rows=await api(q);return rows&&rows[0]||null}

/* the hand-off: ?link=<code> */
async function linkIn(code){
  const veil=document.createElement('div');veil.className='acctveil';veil.innerHTML='<div class="acctcard"><div class="acctspin"></div><b>Connecting to your Tiny Star account…</b></div>';document.body.appendChild(veil);
  try{
    const r=await j(await fetch(CFG.url+'/functions/v1/studio-link',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify({code})}));
    A=null;session(await j(await fetch(CFG.url+'/auth/v1/verify',{method:'POST',headers:{apikey:CFG.key,'Content-Type':'application/json'},body:JSON.stringify({type:'magiclink',token_hash:r.token_hash})})));
    A.child=await loadChild(r.child_id);keep();sync();
    veil.innerHTML='<div class="acctcard"><span class="acctok">✓</span><b>You\'re connected!</b><span>Your book will be saved to your Tiny Star account.</span></div>';
    setTimeout(()=>veil.remove(),1600);
  }catch(e){veil.innerHTML='<div class="acctcard"><b>'+(e.status==410||e.status==400?'This code has run out.':'We could not connect just now.')+'</b><span>Please go back to the computer and scan the new code. You can still make your book here.</span><button class="btn btn-gold" type="button">OK</button></div>';veil.querySelector('button').onclick=()=>veil.remove()}
  if(typeof render=='function'&&typeof S!='undefined'&&S.screen=='home')render(false);
}

/* fill the Info form from the account; hide what the account already knows */
window.v7Fill=function(){const f=document.getElementById('setup');if(!f)return;const v=(id,x)=>{const el=document.getElementById(id);if(el&&x!=null&&x!=='')el.value=x};
  const c=ACCT.on?ACCT.child:null,ed=!!S._prev;
  const pen=ed?!!S.pen:!!(c&&c.display_name);
  const r=f.querySelector('input[name="nmk"][value="'+(pen?'pen':'real')+'"]');if(r)r.checked=true;
  if(ed){const nm=S._prev.nm||S.name;v('nm',S.pen?'':nm);v('ln',S.pen?'':(S.last||'').slice(0,1));v('pn',S.pen?nm:'');v('by',S.by);v('bm',S.bm)}
  else if(c){v('nm',c.display_name?'':c.first_name);v('ln',(c.last_name||'').slice(0,1));v('pn',c.display_name||'');v('by',c.birth_year);v('bm',c.birth_month)}
  v7Name();
  const known=c&&!ed&&(c.display_name||c.first_name&&c.last_name)&&c.birth_year&&c.birth_month;
  const nb=document.getElementById('nameBlock'),who=document.getElementById('acctWho');
  if(nb)nb.hidden=!!known;
  if(who){who.hidden=!ACCT.on;who.querySelector('b').textContent=c?(c.display_name||((c.first_name||'')+(c.last_name?' '+c.last_name.slice(0,1)+'.':''))):''}
};
window.v7Name=function(){const pen=(document.querySelector('input[name="nmk"]:checked')||{}).value=='pen';const a=document.getElementById('realWrap'),b=document.getElementById('penWrap');if(a)a.hidden=pen;if(b)b.hidden=!pen};
document.addEventListener('change',e=>{if(e.target.name=='nmk')v7Name()});

/* the first book from the website also fills in what the account didn't know yet */
window.acctSaveProfile=async function(){if(!ACCT.on)return;const c=ACCT.child,b={};
  if(!c.birth_year&&S.by)b.birth_year=+S.by;if(!c.birth_month&&S.bm)b.birth_month=+S.bm;
  if(!c.last_name&&!c.display_name&&!S.pen&&S.last)b.last_name=S.last.slice(0,1);
  if(!Object.keys(b).length)return;
  try{await api('children?id=eq.'+c.id,{method:'PATCH',headers:{Prefer:'return=minimal'},body:b});Object.assign(c,b);A.child=c;keep()}catch(_){}};

/* save the published paper book to My creations */
function jpeg(url,max){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(i,0,0,c.width,c.height);c.toBlob(b=>b?res(b):rej(new Error('jpeg')),'image/jpeg',.82)};i.onerror=rej;i.src=url})}
async function up(path,blob){await fresh();const r=await fetch(CFG.url+'/storage/v1/object/creations/'+path,{method:'POST',headers:{apikey:CFG.key,Authorization:'Bearer '+A.access_token,'x-upsert':'true','Content-Type':'image/jpeg'},body:blob});await j(r)}
let SAVING=false;
window.acctSaveBook=async function(){if(!ACCT.on||SAVING)return;if(CH.some(k=>!S.pages[k]))return;
  SAVING=true;const id=bookId(),keys=CH.filter(k=>S.pages[k]),dir=A.uid+'/'+id+'/',files=[];
  const bar=document.createElement('div');bar.className='acctbar';bar.setAttribute('role','status');document.body.appendChild(bar);
  const say=t=>bar.textContent=t;
  try{
    for(let n=0;n<keys.length;n++){say('Saving to My creations… '+(n+1)+' / '+keys.length);const name=String(n+1).padStart(2,'0')+'-'+keys[n]+'.jpg';await up(dir+name,await jpeg(S.pages[keys[n]],1500));files.push(name)}
    const cov='cover.jpg';await up(dir+cov,await jpeg(S.pages.fc,600));
    const row={title:(S.title||'My Book').slice(0,80),page_count:files.length,cover_path:dir+cov,files,status:'submitted'};
    const old=await api('creations?select=id&source_id=eq.'+encodeURIComponent(id));
    if(old&&old.length)await api('creations?id=eq.'+old[0].id,{method:'PATCH',headers:{Prefer:'return=minimal'},body:row});
    else await api('creations',{method:'POST',headers:{Prefer:'return=minimal'},body:Object.assign({family_id:A.uid,child_id:ACCT.child.id,kind:'book',source_id:id},row)});
    say('✓ Saved to My creations');bar.classList.add('ok');setTimeout(()=>bar.remove(),3000);
  }catch(e){say(e.message=='signed out'?'Please open the app again from the Tiny Star website to save to My creations.':'We could not save to My creations just now. Tap Publish again to try again.');bar.classList.add('bad');setTimeout(()=>bar.remove(),6000)}
  SAVING=false};

/* A way back on every screen (Joy, Dec 23: "you can't find how to get out"):
   the round Back button goes to the screen before; on the first screen it goes home to the website.
   The house button always goes home to the Tiny Star website. */
const SITE_DEFAULT='https://tiny-star-website.web.app/';
function siteHome(){try{const r=document.referrer?new URL(document.referrer):null;if(r&&/(^|\.)thetinystar\.com$|^tiny-star-website\.web\.app$/.test(r.hostname))localStorage.setItem('tsStudio.site',r.origin+'/')}catch(_){}
  let h='';try{h=localStorage.getItem('tsStudio.site')||''}catch(_){}return /^https:\/\/([a-z0-9-]+\.)*(thetinystar\.com|tiny-star-website\.web\.app)\/$/.test(h)?h:SITE_DEFAULT}
const HOME=siteHome();window.TS_HOME=HOME;
const HIST=[];let LAST=null,BACKING=false;
const _render=render;
render=function(scroll=true){if(LAST!==null&&S.screen!==LAST&&!BACKING){HIST.push(LAST);if(HIST.length>40)HIST.shift()}BACKING=false;_render(scroll);LAST=S.screen;addNav()};
function addNav(){const h=app.querySelector('header.top');if(!h)return;
  if(!h.querySelector('.backbtn'))h.insertAdjacentHTML('afterbegin',`<button class="backbtn" type="button" data-act="goback" aria-label="Back">${I('left')}</button>`);
  if(!h.querySelector('.homebtn')){const sp=h.querySelector('.sp');const html=`<a class="homebtn" href="${HOME}" aria-label="Back to the Tiny Star website">${I('home')}<span>Website</span></a>`;sp?sp.insertAdjacentHTML('afterend',html):h.insertAdjacentHTML('beforeend',html)}}
function goBack(){while(HIST.length&&HIST[HIST.length-1]===S.screen)HIST.pop();if(!HIST.length){location.href=HOME;return}BACKING=true;go(HIST.pop())}
document.addEventListener('click',e=>{if(e.target.closest('[data-act="goback"]')){e.preventDefault();e.stopPropagation();goBack()}},true);
addNav();

/* Minutes creating in the app (scanning, reading aloud, animating, lessons) go to the account:
   a second counts only while the app is on screen and was touched in the last 2 minutes. */
let SEC=0,ACT=Date.now();
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,()=>{ACT=Date.now()},{passive:true}));
setInterval(()=>{if(ACCT.on&&!document.hidden&&Date.now()-ACT<120000&&typeof S!='undefined'&&S.screen!='books')SEC++;if(SEC>=60)flushTime()},1000);
function flushTime(keep){if(!ACCT.on||SEC<5)return;const n=SEC;SEC=0;
  fresh().then(()=>fetch(CFG.url+'/rest/v1/rpc/add_studio_time',{method:'POST',keepalive:!!keep,headers:{apikey:CFG.key,Authorization:'Bearer '+A.access_token,'Content-Type':'application/json'},body:JSON.stringify({p_child:ACCT.child.id,p_seconds:n})})).catch(()=>{SEC+=n})}
addEventListener('pagehide',()=>flushTime(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)flushTime(true)});

/* Start of "Publish your book" (Joy, Dec 23): two ways in.
   "I don't know what to write yet" -> Star Bunny's lessons. "My pages are ready" -> skip the lessons and
   scan the book page by page with the Book Map (the Info step first if the book has no author yet). */
window.v7Start=function(){
  const v=document.createElement('div');v.className='acctveil v7start';
  v.innerHTML=`<div class="acctcard v7card"><img class="v7logo" src="${IMG.logo}" alt="Tiny Star"><b>Let's make your book!</b>
    <button type="button" class="v7pick" data-p="ready"><span class="v7ico">📖</span><span><b>My pages are ready</b><small>Scan my book page by page, then publish</small></span></button>
    <button type="button" class="v7pick v7b" data-p="learn"><span class="v7ico">🐰</span><span><b>I don't know what to write yet</b><small>Star Bunny teaches me, lesson by lesson</small></span></button>
    <a class="v7home" href="${HOME}">${I('left')} Back to the Tiny Star website</a></div>`;
  document.body.appendChild(v);setTimeout(()=>v.querySelector('.v7pick')?.focus(),50);
  v.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;v.remove();
    if(b.dataset.p=='learn'){welcomeOpen();return}
    go(S.name?'map':'home')});
};

sync();
const code=(location.search.match(/[?&]link=([0-9a-f]{36})\b/)||[])[1];
if(code){history.replaceState(null,'',location.pathname+location.hash);linkIn(code)}
else if(A&&A.refresh_token){fresh().then(()=>loadChild(A.child&&A.child.id)).then(c=>{if(c){A.child=c;keep()}sync()}).catch(()=>sync())}
})();
