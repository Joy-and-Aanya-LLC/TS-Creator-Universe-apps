/* ========== Dec 16 2026: Lessons — the Tiny Star 8-Lesson Creator Journey ==========
   Star Bunny guides each lesson. Lessons 2-7: finish the pages on paper, then Scan, Record, Animate them here.
   Everything is saved on this device with the book (key 'lessons'), like the pages and recordings. */
const LES_CORE=()=>['fc','ti','de',...STORY,'au','bc'];
const LES_PAGES=[[],STORY.slice(0,3),['de',...STORY.slice(3,6)],['ti',...STORY.slice(6,9)],['fc',...STORY.slice(9,12)],['au',...STORY.slice(12,15)],['bc',...STORY.slice(15,18)],[]];
const LES_GOAL=[0,3,7,11,15,19,23,23];
const LES_COL=['#f4b52e','#ff9330','#f477a6','#a88bea','#5fb3ef','#86c784','#f7826e','#ffb31a'];
/* what Star Bunny says on each lesson page (the lines are in BUN_SAY, recorded clips 13-27) */
const lesKey=n=>lesDone(n)?'ok'+(n+1):n==0?'lesson1':'les'+(n+1);
const LES_SHOW={lesson1:"Let's make Lesson 1!"};
const LES_SHORT={fc:'Front cover',ti:'Title page',de:'Dedication',au:'About me',bc:'Back cover'};
const lesLab=k=>LES_SHORT[k]||String(STORY.indexOf(k)+1);
const LS=()=>S.les||(S.les={t:{},yay:{}});
const lesTick=id=>{const L=LS();L.t=L.t||{};if(!L.t[id]){L.t[id]=Date.now();put('lessons',L)}};
const lesTicked=id=>!!(LS().t||{})[id];
const lesBookCount=()=>LES_CORE().filter(k=>S.pages[k]).length;
let LES_N=0,LES_BACK=null; // the open lesson (0-7); after a grown-up signs up: {n, to:'save'|'audio'|'anim'}
/* Save to my profile, Create audio page and Create animation page need a grown-up to sign up first */
/* ?preview=1 lets Joy open any lesson and every button without signing up (add &lesson=3 to open Lesson 3) */
const LES_PREVIEW=/[?&]preview=1\b/.test(location.search);
function lesNeedSign(n,to){if(S.name)return false;if(LES_PREVIEW){toast('Preview: sign-up skipped');return false}LES_BACK={n,to};toast('First, a grown-up signs up!');go('home');return true}
function lesAfterSign(b){if(b.to=='audio'||b.to=='anim')return b.to;
  lesTick('save'+b.n);setTimeout(()=>toast('Saved to your author profile!'),300);LES_N=b.n==0?1:b.n;return 'lesson'}

function lesTasks(n){
  const P=LES_PAGES[n];
  if(n==0)return [
    {id:'l1map',e:'🗺️',t:'Story Map',done:lesTicked('l1map'),act:'lesmap'}];
  if(n==7)return [
    {id:'l8review',e:'📖',t:'Review my book',done:lesTicked('l8review'),act:'lesgo',to:'read'},
    {id:'l8check',e:'🎧',t:'Check audio & animation',done:lesTicked('l8check'),act:'lesgo',to:'anim'},
    {id:'l8pub',e:'🚀',t:'Publish my book',done:lesTicked('l8pub'),act:'lesgo',to:'map'},
    {id:'l8talk',e:'🎤',t:'Practice my author talk',done:lesTicked('l8talk'),act:'lessheet',sheet:'talk'},
    {id:'l8photo',e:'📸',t:'Photo with Star Bunny',done:lesTicked('l8photo'),act:'lesphoto'}];
  const sc=P.filter(k=>S.pages[k]);
  return [
    {id:'scan',e:'📷',t:'Scan',done:sc.length==P.length,act:'lesscan'},
    {id:'save',e:'💾',t:'Save to author profile',done:!!S.name&&lesTicked('save'+n),act:'lesprof'},
    {id:'rec',e:'🎤',t:'Create audio page',done:sc.length==P.length&&P.every(k=>recOf(k)),act:'lesrec',off:!sc.length},
    {id:'anim',e:'✨',t:'Create animation page',done:P.some(k=>S.pages[k]&&mvOf(k).length),act:'lesanim',off:!sc.length}];
}
const lesDone=n=>lesTasks(n).every(t=>t.done);
const lesNow=()=>{for(let n=0;n<8;n++)if(!lesDone(n))return n;return 7};

function lesPill(){const c=lesBookCount();
  return `<div class="lespill" role="img" aria-label="My book: ${c} of 23 pages"><span aria-hidden="true">📖</span><b>${c}</b><span>/</span><b>23</b></div>`}
function lesDots(n){const C=LES_CORE(),mine=n==null?[]:LES_PAGES[n];
  return `<div class="lesdots" aria-hidden="true">${C.map(k=>`<i class="${S.pages[k]?'on':''}${mine.includes(k)?' mine':''}"></i>`).join('')}</div>`}

function lessons(){
  const cur=lesNow(),allDone=lesDone(7);
  return header('Lessons')+`<div class="stack lesbox">
  <div class="leshero">${bunHTML('les')}
    <div class="lesbubble"><p>${allDone?'You are an author!':`Let's go to Lesson ${cur+1}!`}</p>${lesPill()}</div>
    <button class="lesrep" data-act="lesintro" aria-label="Hear Star Bunny">${BUN_SPK}</button>
  </div>
  ${lesSteps()}
  ${!lesIntroDone()||LES_TALK?`${!lesIntroDone()?(setTimeout(()=>lesIntroMaybe(false),0),''):''}<button class="lesskip" data-act="lesskip">Skip ${I('right')}</button></div>`:`${lesDots(null)}
  <div class="lesgrid lesin">${LES_PAGES.map((_,n)=>{const d=lesDone(n),c=!allDone&&n==cur;
    return `<button class="lesbar${c?' now':''}" data-act="lesopen" data-n="${n}" aria-label="Lesson ${n+1}${d?', done':c?', next':''}"><img src="${LES_IMG['bar'+(n+1)]}" alt="">${d?`<span class="lesok">${I('check')}</span>`:c?'<span class="lesstar" aria-hidden="true">⭐</span>':''}<span class="lesgoal" aria-hidden="true">📖 ${LES_GOAL[n]}/23</span></button>`}).join('')}</div>
  </div>`}`}

function lesson(){
  const n=LES_N,P=LES_PAGES[n],T=lesTasks(n),done=T.every(t=>t.done),L=LS();
  if(done&&!(L.yay||{})[n]){L.yay=L.yay||{};L.yay[n]=Date.now();put('lessons',L);setTimeout(()=>celebrate(2600),250)}
  const say=LES_SHOW[lesKey(n)]||BUN_SAY[lesKey(n)];
  return header('Lesson '+(n+1))+`<div class="stack lesbox" style="--c:${LES_COL[n]}">
  <div class="lestop"><button class="closebtn lesback" data-go="lessons" aria-label="All lessons">${I('left')}</button><img class="lesbig" src="${LES_IMG['bar'+(n+1)]}" alt="Lesson ${n+1}"><span class="lessp"></span></div>
  <div class="lescard">
    <div class="lesbun les1bun">${bunHTML('l1')}</div>
    <div class="lesbubble"><p class="${say.length>60?'long':''}">${esc(say)}</p></div>
    <button class="lesrep les1rep" data-act="les1say" aria-label="Hear Star Bunny">${BUN_SPK}</button>
  </div>
  ${P.length?`<div class="lespages">${P.map(k=>{const im=S.pages[k],sp=!!LES_SHORT[k];
    return `<button class="lespage${im?' on':''}${sp?' sp':''}" data-act="lespage" data-k="${k}" aria-label="${esc(NAME[k])}${im?', scanned':', tap to scan'}">${im?`<img src="${im}" alt=""><span class="lesok sm">${I('check')}</span>`:`<span class="lesnum">${esc(lesLab(k))}</span>`}${im&&!sp?`<span class="lestag">${esc(lesLab(k))}</span>`:''}</button>`}).join('')}</div>`:''}
  <div class="lestasks">${T.map(t=>`<button class="lestask${t.done?' done':''}${t.off?' off':''}" data-act="${t.act}" ${t.to?`data-to="${t.to}"`:''} ${t.sheet?`data-sheet="${t.sheet}"`:''} data-id="${t.id}"><span class="lesemo" aria-hidden="true">${t.e}</span><span class="lestxt">${esc(t.t)}</span><span class="lescheck" aria-label="${t.done?'done':'not done yet'}">${t.done?I('check'):''}</span></button>`).join('')}</div>
  <div class="lesfoot">${lesPill()}${lesDots(n)}</div>
  ${done&&n<7?`<button class="btn btn-gold" data-act="lesopen" data-n="${n+1}">Lesson ${n+2} ${I('right')}</button>`:''}
  </div>`}

/* pop-up cards: Welcome, Story Map, author talk, video, photo */
function lesSheet(kind){
  const nm=S.name||'___',ag=S.age||'___',tl=S.title||'___';
  const lines=[`Hi, I'm ${nm}. I'm ${ag} years old.`,`My book is called ${tl}.`,"It's about ___.",'My favorite part is ___.','Read my book!'];
  const B={
    welcome:{b:'welcome',h:"Let's start creating!",body:`<p class="lesbig2">🌟 You are a creator! 🌟</p>`,ok:"Let's go!",id:'l1welcome'},
    map:{b:'storytelling',h:'Story Map',body:`<p class="lesnote">✏️ On your paper</p><div class="lesmap">${['WHO','WHEN','WHERE','WHAT ARE THEY DOING?','PROBLEM','TRY 1','TRY 2','TRY 3'].map((w,i)=>`<span style="--c:${LES_COL[i]}">${w}</span>`).join('')}</div>`,ok:'I did it!',id:'l1map'},
    talk:{b:'storytelling',h:'My author talk',body:`<ol class="leslines">${lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ol>`,ok:'I did it!',id:'l8talk'}
  }[kind];
  if(!B)return;
  const el=document.createElement('div');el.className='lessheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',B.h);
  el.innerHTML=`<div class="lessheetin" style="--c:${LES_COL[LES_N]}"><button class="closebtn lesx" data-act="lesclose" aria-label="Close">${I('x')}</button>
    <img class="lesbun big" src="${LES_IMG['bunny-'+B.b]}" alt="Star Bunny"><h2 class="lesh">${esc(B.h)}</h2>${B.body}
    <button class="btn btn-gold lesokbtn" data-act="lesyes" data-id="${B.id}">${I('check')} ${esc(B.ok)}</button></div>`;
  layer.appendChild(el);document.body.style.overflow='hidden'}
function lesCloseSheet(){layer.querySelector('.lessheet')?.remove();document.body.style.overflow=''}

/* Lesson 8 photo: the child with their own hand-drawn pages and Star Bunny in the corner.
   The photo is made on the phone and saved only to this device (share sheet / download). Nothing is sent anywhere. */
let LPH=null;
function lesPhotoOpen(){lesPhotoStop();LPH={facing:'user',stream:null,shot:null,url:null,err:''};lesPhotoDraw();lesPhotoStart()}
function lesPhotoStop(){if(LPH&&LPH.stream){LPH.stream.getTracks().forEach(t=>t.stop());LPH.stream=null}}
function lesPhotoClose(){lesPhotoStop();if(LPH&&LPH.url)URL.revokeObjectURL(LPH.url);LPH=null;layer.querySelector('.lesphoto')?.remove();document.body.style.overflow='';if(lesHere())render(false)}
async function lesPhotoStart(){if(!LPH)return;
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){LPH.err='nocam';lesPhotoDraw();return}
  try{lesPhotoStop();LPH.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:LPH.facing,width:{ideal:1440},height:{ideal:1920}},audio:false});
    if(!LPH){return}LPH.err='';lesPhotoDraw();const v=document.getElementById('lesVid');if(v){v.srcObject=LPH.stream;v.play().catch(()=>{})}}
  catch(e){if(LPH){LPH.err='nocam';lesPhotoDraw()}}}
function lesPhotoDraw(){
  let el=layer.querySelector('.lesphoto');
  if(!el){el=document.createElement('div');el.className='scan lesphoto';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Photo with Star Bunny');layer.appendChild(el)}
  document.body.style.overflow='hidden';const P=LPH;
  const top=`<div class="scan-head"><h2 class="lesh" style="flex:1;color:#fff;margin:0">📸 Me + my pages</h2><button class="closebtn" data-act="lesphclose" aria-label="Close">${I('x')}</button></div>`;
  let body;
  if(P.url)body=`<div class="lesphwrap"><div class="lesphstage"><img class="lesphshot" src="${P.url}" alt="My photo with Star Bunny"></div></div>
    <div class="lesphbtns"><button class="btn btn-white" data-act="lesphagain">${I('camera')} Again</button><button class="btn btn-gold" data-act="lesphsave">${I('download')} Save</button></div>`;
  else if(P.err)body=`<div class="lesphwrap"><div class="lesphstage lesphnocam"><img class="lesbun big" src="${LES_IMG['bunny-celebration']}" alt="Star Bunny"></div></div>
    <div class="lesphbtns"><label class="btn btn-gold filebtn" for="lesPhIn">${I('camera')} Open camera<input id="lesPhIn" type="file" accept="image/*" capture="user"></label></div>`;
  else body=`<div class="lesphwrap"><div class="lesphstage"><video id="lesVid" class="${P.facing=='user'?'mirror':''}" playsinline muted autoplay></video><div class="lesphguide" aria-hidden="true"><span>📖 My pages</span></div><img class="lesphbun" src="${LES_IMG['photo-bunny']}" alt=""></div></div>
    <div class="lesphctl"><button class="navarrow" data-act="lesphflip" aria-label="Switch camera">${I('rotate')}</button><button class="lesshutter" data-act="lesphsnap" aria-label="Take the photo"><span></span></button><span style="width:48px"></span></div>`;
  el.innerHTML=top+body;
  if(!P.url&&!P.err&&P.stream){const v=document.getElementById('lesVid');if(v){v.srcObject=P.stream;v.play().catch(()=>{})}}}
function lesPhotoMake(src,sw,sh){const bun=new Image();return new Promise(res=>{bun.onload=()=>{
  /* portrait 3:4, cropped from the middle, same as the preview */
  let cw=sw,ch=sh;if(sw/sh>.75)cw=sh*.75;else ch=sw/.75;const cx=(sw-cw)/2,cy=(sh-ch)/2;
  const sc=Math.min(1,1500/cw),w=Math.round(cw*sc),h=Math.round(ch*sc);
  const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.drawImage(src,cx,cy,cw,ch,0,0,w,h);
  /* Star Bunny in the top right corner, away from the face and the pages */
  let bh=Math.round(h*.24),bw=Math.round(bh*bun.width/bun.height);if(bw>w*.28){bw=Math.round(w*.28);bh=Math.round(bw*bun.height/bun.width)}
  const m=Math.round(w*.03);g.drawImage(bun,w-bw-m,m,bw,bh);c.toBlob(b=>res(b),'image/jpeg',.92)};bun.onerror=()=>res(null);bun.src=LES_IMG['photo-bunny']})}
async function lesPhotoShow(b){if(!LPH||!b){toast('Try again!');return}lesPhotoStop();LPH.shot=b;LPH.url=URL.createObjectURL(b);lesPhotoDraw()}
document.addEventListener('change',async e=>{if(e.target.id!='lesPhIn'||!e.target.files[0]||!LPH)return;
  try{const im=await loadImg(URL.createObjectURL(e.target.files[0]));lesPhotoShow(await lesPhotoMake(im,im.width,im.height))}catch(_){toast('Try again!')}});
document.addEventListener('click',async e=>{const a=e.target.closest('[data-act]');if(!a||!LPH)return;const act=a.dataset.act;
  if(act=='lesphclose')lesPhotoClose();
  if(act=='lesphflip'){LPH.facing=LPH.facing=='user'?'environment':'user';lesPhotoDraw();lesPhotoStart()}
  if(act=='lesphsnap'){const v=document.getElementById('lesVid');if(!v||!v.videoWidth){toast('Wait for the camera!');return}lesPhotoShow(await lesPhotoMake(v,v.videoWidth,v.videoHeight))}
  if(act=='lesphagain'){if(LPH.url)URL.revokeObjectURL(LPH.url);LPH.url=null;LPH.shot=null;lesPhotoDraw();if(!LPH.err)lesPhotoStart()}
  if(act=='lesphsave'&&LPH.shot){await saveBlob(LPH.shot,`${fileBase()} - author photo.jpg`);lesTick('l8photo')}});

/* from a lesson, the recorder and the move maker come back to the lesson */
const lesHere=()=>S.screen=='lesson'||S.screen=='lessons';
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a||!lesHere())return;const act=a.dataset.act;
  if(act=='recdone'){e.stopImmediatePropagation();closeRec();render(false)}
  if(act=='mvdone'){e.stopImmediatePropagation();closeMove();render(false)}},true);
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
  if((act=='recclose'||act=='mvclose')&&lesHere())render(false);
  if(act=='lesopen'){LES_N=+a.dataset.n;go('lesson');lesSay(true)}
  if(act=='leswel')tsOpen({name:'Welcome',steps:[{key:'welcome',btn:"Let's go!",color:LES_COL[0]}],done:()=>{lesTick('l1welcome');render(false)}});
  if(act=='lesphoto')lesPhotoOpen();
  if(act=='lesmap')storyMapOpen();
  if(act=='lessheet')lesSheet(a.dataset.sheet);
  if(act=='lesclose')lesCloseSheet();
  if(act=='lesyes'){lesTick(a.dataset.id);lesCloseSheet();render(false)}
  if(act=='lesprof'){if(lesNeedSign(LES_N,'save'))return;lesTick('save'+LES_N);render(false);toast('Saved to your author profile!')}
  if(act=='lesgo'){lesTick(a.dataset.id);go(a.dataset.to)}
  if(act=='lespage')openScanner(a.dataset.k);
  if(act=='lesscan'){const k=LES_PAGES[LES_N].find(x=>!S.pages[x]);if(k)openScanner(k);else toast('All scanned! Tap a page to scan it again.')}
  /* after a grown-up signs up, these go to the Audio Book and Animation pages */
  if(act=='lesrec'||act=='lesanim'){const P=LES_PAGES[LES_N],mine=P.filter(k=>S.pages[k]),to=act=='lesrec'?'audio':'anim';
    if(!mine.length){toast('Scan a page first!');return}
    if(lesNeedSign(LES_N,to))return;go(to)}
});
/* v6: the app opens on Lessons, so the first paint waits until the lesson code above is defined */
if(S.screen==='lessons')render();
/* v6: Star Bunny's Welcome screen every time the app opens (not when an Adventure link opens a step) */
{const m=location.search.match(/[?&]lesson=([1-8])\b/);
  if(LES_PREVIEW&&m){LES_N=+m[1]-1;HASH_GO='lesson';go('lesson')}
  else if(!/^#(info|paper|audio|anim)$/.test(location.hash))welcomeOpen()}
