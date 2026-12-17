/* ========== Dec 16 2026: Lessons — the Tiny Star 8-Lesson Creator Journey ==========
   Star Bunny guides each lesson. Lessons 2-7: finish the pages on paper, then Scan, Record, Animate them here.
   Everything is saved on this device with the book (key 'lessons'), like the pages and recordings. */
const LES_CORE=()=>['fc','ti','de',...STORY,'au','bc'];
const LES_PAGES=[[],STORY.slice(0,3),['de',...STORY.slice(3,6)],['ti',...STORY.slice(6,9)],['fc',...STORY.slice(9,12)],['au',...STORY.slice(12,15)],['bc',...STORY.slice(15,18)],[]];
const LES_GOAL=[0,3,7,11,15,19,23,23];
const LES_COL=['#f4b52e','#ff9330','#f477a6','#a88bea','#5fb3ef','#86c784','#f7826e','#ffb31a'];
/* what Star Bunny says on each lesson page (the lines are in BUN_SAY, recorded clips 13-27) */
const lesKey=n=>lesDone(n)&&!(n==0&&DUO_REPLAY===0)?'ok'+(n+1):n==0?'lesson1':'les'+(n+1);
const LES_SHOW={lesson1:"Let's make Lesson 1!",les2:'Story pages: draw and write!',les3:'Dedication + 3 story pages!',les4:'Title page + 3 story pages!',
  les5:'Front cover + 3 story pages!',les6:'About the Author + 3 story pages!',les7:'Back cover + 3 story pages!',les8:'Publish my book!'};
const LES_SHORT={fc:'Front cover',ti:'Title page',de:'Dedication',au:'About me',bc:'Back cover'};
const lesLab=k=>LES_SHORT[k]||String(STORY.indexOf(k)+1);
const LS=()=>S.les||(S.les={t:{},yay:{}});
const lesTick=id=>{const L=LS();L.t=L.t||{};if(!L.t[id]){L.t[id]=Date.now();put('lessons',L)}};
const lesTicked=id=>!!(LS().t||{})[id];
const lesBookCount=()=>LES_CORE().filter(k=>S.pages[k]).length;
let LES_N=0,LES_BACK=null; // the open lesson (0-7); after a grown-up signs up: {n, to:'save'|'audio'|'anim'}
/* Save to my profile, Audio and Make my animation need a grown-up to sign up first */
/* ?preview=1 lets Joy open any lesson and every button without signing up (add &lesson=3 to open Lesson 3) */
const LES_PREVIEW=/[?&]preview=1\b/.test(location.search);
function lesNeedSign(n,to){if(S.name)return false;if(LES_PREVIEW){toast('Preview: sign-up skipped');return false}LES_BACK={n,to};toast('First, a grown-up signs up!');go('home');return true}
function lesAfterSign(b){if(b.to=='audio'||b.to=='anim'){LES_N=b.n;setTimeout(b.to=='audio'?lesRecOpen:lesAnimOpen,400);return 'lesson'}
  lesTick('save'+b.n);setTimeout(()=>toast('Saved to your author profile!'),300);LES_N=b.n<7?b.n+1:b.n;setTimeout(()=>lesTeach(LES_N),500);return 'lesson'}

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
    {id:'scan',e:'📷',t:`Scan my pages ${sc.length}/${P.length}`,done:sc.length==P.length,act:'lesscan'},
    {id:'rec',e:'🎤',t:'Audio',done:sc.length==P.length&&P.every(k=>recOf(k)),act:'lesrec',off:!sc.length},
    {id:'anim',e:'✨',t:'Make my animation',done:lesTicked('vid'+n)||P.some(k=>S.pages[k]&&mvOf(k).length),act:'lesanim',off:!sc.length}];
}
const lesDone=n=>lesTasks(n).every(t=>t.done);
const lesNow=()=>{for(let n=0;n<8;n++)if(!lesDone(n))return n;return 7};

function lesPill(){const c=lesBookCount();
  return `<div class="lespill" role="img" aria-label="My book: ${c} of 23 pages"><span aria-hidden="true">📖</span><b>${c}</b><span>/</span><b>23</b></div>`}
function lesDots(n){const C=LES_CORE(),mine=n==null?[]:LES_PAGES[n];
  return `<div class="lesdots" aria-hidden="true">${C.map(k=>`<i class="${S.pages[k]?'on':''}${mine.includes(k)?' mine':''}"></i>`).join('')}</div>`}

function lessons(){if(typeof lessonsDuo=='function')return lessonsDuo();
  const cur=lesNow(),allDone=lesDone(7);
  if(lesIntroDone()&&!LES_TALK)lesListSay(allDone?'lesauthor':'lesgo'+cur);
  return header('Lessons')+`<div class="stack lesbox">
  <div class="leshero">${bunHTML('les')}
    <div class="lesbubble"><p>${allDone?'You are an author!':`Let's go to Lesson ${cur+1}!`}</p></div>
    ${bunPPHTML('les','lesintro','lesrep')}
  </div>
  ${lesSteps()}
  ${!lesIntroDone()||LES_TALK?`${!lesIntroDone()?(setTimeout(()=>lesIntroMaybe(false),0),''):''}<button class="lesskip" data-act="lesskip">Skip ${I('right')}</button></div>`:`
  <div class="lesgrid lesin">${LES_PAGES.map((_,n)=>{const d=lesDone(n),c=!allDone&&n==cur;
    return `<button class="lesbar${c?' now':''}" data-act="lesopen" data-n="${n}" aria-label="Lesson ${n+1}${d?', done':c?', next':''}"><img src="${LES_IMG['bar'+(n+1)]}" alt="">${d?`<span class="lesok">${I('check')}</span>`:c?'<span class="lesstar" aria-hidden="true">⭐</span>':''}</button>`}).join('')}</div>
  </div>`}`}

function lesson(){if(duoOn(LES_N))return lessonDuo(LES_N);
  const n=LES_N,P=LES_PAGES[n],T=lesTasks(n),done=T.every(t=>t.done),L=LS();
  if(done&&!(L.yay||{})[n]){L.yay=L.yay||{};L.yay[n]=Date.now();put('lessons',L);setTimeout(()=>celebrate(2600),250)}
  const nx=n?lesNext(n):'';const lisn=n>0&&nx=='rec';const say=(nx&&LES_STEP_SAY[nx])||(done&&n?`Lesson ${n+1} done!`:'')||LES_SHOW[lesKey(n)]||BUN_SAY[lesKey(n)];
  lesAutoSay();
  /* all pages scanned: this page itself is the "Listen to your story" screen with the Audio button (Joy, Dec 16 5:49 PM), so no extra pop-up asks the same thing */
  return header()+`<div class="stack lesbox${lisn?' leslisten':''}" style="--c:${LES_COL[n]}">
  <div class="lestop"><button class="closebtn lesback" data-go="lessons" aria-label="All lessons">${I('left')}</button><img class="lesbig" src="${LES_IMG['bar'+(n+1)]}" alt="Lesson ${n+1}"><span class="lessp"></span></div>
  <div class="lescard${n?' lesbigbun':''}">
    <div class="lesbun les1bun" data-act="les1say">${bunHTML('l1')}</div>
    <div class="lesbubble"><p class="${say.length>60?'long':''}">${esc(say)}</p></div>
    ${lisn?`<button class="lesaudio" data-act="lesrec" aria-label="Audio: read your pages and listen to your story"><span aria-hidden="true">🎧</span>Audio</button>`:bunPPHTML('l1','les1say','lesrep les1rep')}
  </div>
  ${n?'':lesExHTML(n)}
  ${(!n||nx=='scan')&&P.some(k=>S.pages[k])?`<div class="lespages">${P.filter(k=>S.pages[k]).map(k=>`<button class="lespage on" data-act="lespage" data-k="${k}" aria-label="${esc(lesPageName(k))}, scanned. Tap to scan again"><img src="${S.pages[k]}" alt=""><span class="lesok sm">${I('check')}</span></button>`).join('')}</div>`:''}
  ${lisn?bmMapHTML(null,P):n?lesOneStep(n,T,nx):`<div class="lestasks">${T.map(t=>`<button class="lestask${t.done?' done':''}${t.off?' off':''}${t.id==lesNext(n)?' next':''}" data-act="${t.act}" ${t.to?`data-to="${t.to}"`:''} ${t.sheet?`data-sheet="${t.sheet}"`:''} data-id="${t.id}"><span class="lesemo" aria-hidden="true">${t.e}</span><span class="lestxt">${esc(t.t)}</span><span class="lescheck" aria-label="${t.done?'done':'not done yet'}">${t.done?I('check'):''}</span></button>`).join('')}</div>`}
  ${!lisn&&n&&nx!='scan'&&n<7?`<button class="btn btn-white lesmapbtn" data-act="exmap">🗺️ My Book Map</button>`:''}
  ${n&&done&&n<7?`<button class="btn btn-gold" data-act="lesopen" data-n="${n+1}">Lesson ${n+2} ${I('right')}</button>`:''}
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
  if(act=='recdone'){e.stopImmediatePropagation();const n=LES_N,P=LES_PAGES[n];closeRec();render(false);
    if(S.screen=='lesson'&&n>0&&n<7&&P.filter(k=>S.pages[k]).every(k=>recOf(k))&&!lesTicked('vid'+n))setTimeout(()=>lesAsk('vidnow'),350)}
  if(act=='mvdone'){e.stopImmediatePropagation();closeMove();render(false);lesAnimAuto()}},true);
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
  if((act=='recclose'||act=='mvclose')&&lesHere())render(false);
  if(act=='lesopen')lesStart(+a.dataset.n);
  if(act=='lesteach')lesTeach(LES_N);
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
    if(act=='lesanim'&&!mine.some(k=>recOf(k))){lesAsk('recnow');return}
    if(lesNeedSign(LES_N,to))return;to=='audio'?lesRecOpen():lesAnimOpen()}
});
/* ========== Dec 16 2026 (Joy, 8:26-8:32): page examples, read aloud + video in each lesson, the book map ========== */
/* Examples of each page type, shown under Star Bunny while she talks. One at a time: swipe, or tap for the next one.
   Files are in examples/ next to index.html. (Lessons 5-7 examples wait for Joy's OK.) */
/* only the examples that are in examples/ show */
const EX_HAVE={'story-spread':'story-spread-1','page-guide':'page-guide-1','story-draw':'story-1','story-write':'story-2','story-both':'story-3','dedication':'dedication-1','dedication-mom':'dedication-mom','dedication-dad':'dedication-dad','title':'title-1'};
/* the other 14 (covers, author pages, back covers, Joy's slides; names blurred) wait to be added: list them here once they're in examples/ */
const exHave=L=>(L||[]).map(f=>EX_HAVE[f]).filter(Boolean);
const EX_STORY=['story-draw','story-write','story-both'];
const LES_EX={1:EX_STORY,2:['dedication-mom','dedication-dad',...EX_STORY],3:['title',...EX_STORY],4:EX_STORY,5:EX_STORY,6:EX_STORY,7:[]};
const EX_LAB={'story-write':['✏️ Write','writing page'],'story-draw':['🖍️ Draw','drawing page']};
function lesExGal(L,cls,c){const N=(L||[]).filter(f=>EX_HAVE[f]);L=exHave(L);if(!L.length)return '';
  if(L.length>1&&L.length<4){const lab=N.some(k=>EX_LAB[k]);
    return `<div class="lesex lesexrow${lab?' lab':''}${cls?' '+cls:''}"${c?` style="--c:${c}"`:''}>${lab?'':'<span class="lesexlab">Example</span>'}<div class="lesexgrid" style="--n:${L.length}">${L.map((f,i)=>{const t=EX_LAB[N[i]];return `<figure>${t?`<figcaption>${t[0]}</figcaption>`:''}<img src="examples/${f}.webp" alt="Example ${t?t[1]:(i+1)+' of '+L.length}"></figure>`}).join('')}</div></div>`}
  const many=L.length>1;
  return `<div class="lesex${cls?' '+cls:''}"${c?` style="--c:${c}"`:''}>${/guide/.test(cls||'')?'':'<span class="lesexlab">Example</span>'}<div class="lesexwin">${L.map((f,i)=>`<img src="examples/${f}.webp" alt="${f.startsWith('page-guide')?'Page guide: a drawing page and a writing page, each with its page number':'Example '+(i+1)+' of '+L.length}" ${i>1?'loading="lazy" ':''}data-act="exnext" data-i="${i}">`).join('')}</div>
  ${many?`<button class="lesexarr l" data-act="exstep" data-d="-1" aria-label="Previous example">${I('left')}</button><button class="lesexarr r" data-act="exstep" data-d="1" aria-label="Next example">${I('right')}</button><div class="lesexdots" aria-hidden="true">${L.map((_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`:''}</div>`}
const lesExHTML=n=>lesExGal(LES_EX[n]);
document.addEventListener('scroll',e=>{const w=e.target;if(!w.classList||!w.classList.contains('lesexwin'))return;
  const i=Math.round(w.scrollLeft/w.clientWidth);w.parentNode.querySelectorAll('.lesexdots i').forEach((d,j)=>d.classList.toggle('on',j==i))},true);
function lesExGo(w,i){const n=w.children.length;i=(i+n)%n;w.scrollTo({left:i*w.clientWidth,behavior:'smooth'});w.parentNode.querySelectorAll('.lesexdots i').forEach((d,j)=>d.classList.toggle('on',j==i))}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act="exnext"],[data-act="exstep"]');if(!a)return;e.stopPropagation();
  if(a.dataset.act=='exnext'){lesExGo(a.parentNode,+a.dataset.i+1);return}
  const w=a.parentNode.querySelector('.lesexwin');lesExGo(w,Math.round(w.scrollLeft/w.clientWidth)+(+a.dataset.d))},true);

/* Lessons 2-8 open like Lesson 1: Star Bunny teaches on the big screen, one part at a time, the examples on screen
   while she talks; the last part asks the child to draw and write. Then the lesson page (Scan, read aloud, video). */
/* Lessons 2-8 (Joy, Dec 16 2:31 PM): a warm hello and what we make today, then Star Bunny teaches each page,
   one screen per page with its examples, and only then "I did it!" and the lesson page (Scan, read aloud, video). */
const LES_INTRO={1:['pages 1, 2, 3'],2:['dedication + pages 4, 5, 6'],3:['title page + pages 7, 8, 9'],4:['front cover + pages 10, 11, 12'],
  5:['about the author + pages 13, 14, 15'],6:['back cover + pages 16, 17, 18'],7:['publish my book']};
const LES_SPECIAL={de:['DEDICATION PAGE','💛',['dedication-mom','dedication-dad']],ti:['FULL TITLE PAGE','📗',['title-slide-2','title','title-slide']],
  fc:['FRONT COVER','📕',['cover-slide','cover','cover-slide-2']],au:['ABOUT THE AUTHOR','🙋',['author-slide','author','author-2']],bc:['BACK COVER','📘',['back-slide','back','back-slide-2']]};
/* the child's pick in Lesson 2: 1 = draw on one page, write on the next (Joy, Dec 16 4:20 PM: drawing left, writing right); 2 = draw and write on the same page */
const lesMode=()=>(LS().mode)||1;
function lesSetMode(m){const L=LS();L.mode=m;put('lessons',L)}
const EX_OPT1=['story-draw','story-write'],EX_OPT2=['story-both','story-slide','story-slide-2'];
/* My Story Map on a page screen: the parts these pages are about get the red frame */
const LES_SMAP={les3map:['when','where']};
/* Lesson 2 (Joy, Dec 16 4:08 PM): the 4 things to remember before drawing and writing, with her page guide */
const LES2_RULES=['Stay away from the edges','Leave space all around','Add the page number, away from the edge','Check: easy to see, inside the safe area?'];
function lesTeachSteps(n){const [what]=LES_INTRO[n];const L=[['les'+(n+1),('LESSON '+(n+1)+' · '+what).toUpperCase(),'👋',null]];
  /* Lesson 3 (Joy, Dec 16 6:02 PM): her own opening, one step per screen, then the dedication examples, then Creating in Silence */
  /* Joy, Dec 16 7:22 PM: make the dedication page first (examples, then "I finished"), then 3 more story pages with My Story Map, then Creating in Silence */
  if(n==2){L.push(['les3gift','A GIFT FOR SOMEONE YOU LOVE','🎁',null],['les3think','WHO WILL YOU SURPRISE?','💭',null],['les3de','DEDICATION PAGE','💛',LES_SPECIAL.de[2]],['les3map','STORY PAGES 4, 5, 6','🗺️',['story-spread']]);return L}
  if(n==1){L[0][3]=['page-guide'];L.push(['les2rule','BEFORE YOU START','📏',['page-guide'],LES2_RULES],['les2how','HOW TO MAKE STORY PAGES','🖍️',EX_OPT1],['les2opt1','OPTION 1 · DRAW, THEN WRITE','1️⃣',EX_OPT1,null,['story-spread']],['les2opt2','OPTION 2 · DRAW + WRITE','2️⃣',EX_OPT2]);return L}
  const m=lesMode();
  LES_PAGES[n].forEach(k=>{if(LES_SPECIAL[k]){const [lab,emo,e]=LES_SPECIAL[k];L.push(['les'+(n+1)+k,lab,emo,e]);return}
    const p=STORY.indexOf(k)+1,w=k[0]=='w';
    if(m==2)L.push(['pg'+p+'b',`PAGE ${p} · DRAW + WRITE`,'🎨',EX_OPT2]);
    else L.push(['pg'+p,`PAGE ${p} · ${w?'WRITING':'DRAWING'}`,w?'✏️':'🖍️',w?['story-write']:['story-draw']])});
  if(n==7)L.push(['les8talk','MY AUTHOR TALK','🎤',null]);
  return L}
const lesTeachEnd=()=>{if(S.screen=='lesson')render(false)};
const lesSilSteps=n=>[{key:'silence',label:'CREATE IN SILENCE',emo:'🤫',mins:true,then:n==1?'waiting2':'waiting',color:LES_COL[n],btn:'Start!'},
  {key:'quiet'+(n+1),label:'CREATING IN SILENCE',emo:'🤫',quiet:true,game:true,color:LES_COL[n],btn:'I finished'}];
function lesTeach(n){const S8=lesTeachSteps(n);if(!S8)return;
  const steps=S8.map(([key,label,emo,ex,rules,ex2],i)=>({key,label,emo,ex,rules,ex2,smap:LES_SMAP[key],exNow:key=='les3de',color:LES_COL[n],btn:i<S8.length-1?'Next':(n==7?"Let's go!":'I finished')}));
  /* Lesson 2: after Option 1 and Option 2 (one screen each), the child picks; then only that option's examples */
  if(n==1){const pick=m=>{lesSetMode(m);tsOpen({name:'Lesson 2',wait:0,half:true,steps:[{key:'les2go'+m,label:"IT'S YOUR TURN TO CREATE!",emo:'⭐',ex:m==1?EX_OPT1:EX_OPT2,color:LES_COL[1],btn:'Next'},...lesSilSteps(1)],done:lesTeachEnd,close:lesTeachEnd})};
    steps[steps.length-1].btn='Next';
    steps.push({key:'les2pick',label:'TELL ME YOUR DECISION','emo':'🤔',color:LES_COL[1],btns:[['Option 1: Draw, then write',()=>pick(1)],['Option 2: Draw + write',()=>pick(2)]]})}
  else if(n<7){steps[steps.length-1].btn='Next';steps.push(...lesSilSteps(n))}
  if(n==2)steps.find(s=>s.key=='les3de').btn='I finished';
  tsOpen({name:'Lesson '+(n+1),wait:0,half:true,steps,done:lesTeachEnd,close:lesTeachEnd})}
/* open a lesson: Lesson 1 talks on its page; Lessons 2-8 start with the teaching */
function lesStart(n){LES_N=n;go('lesson');if(n>0)lesTeach(n);else lesSay(true)}
/* in a lesson, the scanner says which story page it is (not "Story 1", which read like Lesson 1) */
const lesPageName=k=>STORY.includes(k)?`Story page ${STORY.indexOf(k)+1} · ${k[0]=='w'?'writing':'drawing'}`:(NAME[k]||k);
const _drawScanner=drawScanner;
drawScanner=function(){_drawScanner();if(S.screen!='lesson'||!SC||!STORY.includes(SC.k))return;const h=layer.querySelector('.scan h2');if(h)h.textContent=lesPageName(SC.k)};

/* the next thing to do in a lesson glows: Scan, then read aloud, then the video, then save */
function lesNext(n){if(n<1)return '';const t=lesTasks(n).find(t=>!t.done);return t?t.id:''}
/* Joy, Dec 16 5:40 PM: on every lesson page Star Bunny talks by herself as soon as the page opens;
   the speaker only says this page's line again (it used to start the lesson over). */
const lesPageKey=n=>{const nx=n?lesNext(n):'';if(nx&&LES_STEP_SAY[nx])return 'step_'+nx;if(n&&lesDone(n))return 'ldone'+n;return lesKey(n)};
let LES_SAID='';
/* Lessons list: after the first long hello, Star Bunny just says the line in her bubble when the child comes back */
function lesListSay(t){setTimeout(()=>{if(S.screen!='lessons'||LES_TALK||TS||BUNT||document.querySelector('.tsx'))return;const k='list:'+t;if(k===LES_SAID)return;
  LES_SAID=k;bunTalk('les',t,{onEnd:()=>bunHappy('les')})},700)}
function lesAutoSay(){setTimeout(()=>{if(S.screen!='lesson'||!document.querySelector('.les1bun'))return;
  const k=LES_N+':'+lesPageKey(LES_N);if(k===LES_SAID||document.querySelector('.tsx,.scan,.mvsheet,.recsheet,.animsheet'))return;if(BUNT){if(BUNT.who==='l1')LES_SAID=k;return}
  LES_SAID=k;lesSay(true)},900)}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go],[data-act="lesopen"]');if(g)LES_SAID=''},true);
/* what Star Bunny says on the lesson page: only the one next step */
const LES_STEP_SAY={scan:'Now scan your pages!',rec:'Listen to your story',anim:"Now let's make your animation!",
  l8review:'Look at every page of your book!',l8check:'Check your audio and animation!',l8pub:'Publish your book!',l8talk:'Practice your author talk!',l8photo:'Take a photo with Star Bunny!'};
Object.entries(LES_STEP_SAY).forEach(([k,v])=>{BUN_SAY['step_'+k]=v});for(let n=1;n<8;n++)BUN_SAY['ldone'+n]=`Lesson ${n+1} done!`;for(let n=0;n<8;n++)BUN_SAY['lesgo'+n]=`Let's go to Lesson ${n+1}!`;BUN_SAY.lesauthor='You are an author!';

/* Star Bunny, big, when Make my animation is tapped before any page is read out loud */
function lesAsk(key){if(S.screen!='lesson'||document.querySelector('.tsx,.scan'))return;
  if(key!='recnow'){lesAnimPick();return}
  const go=['🎧 Audio',()=>{if(!lesNeedSign(LES_N,'audio'))lesRecOpen()}];
  tsOpen({name:key=='recnow'?'Audio':'Make my animation',wait:0,steps:[{key,color:LES_COL[LES_N],btns:[go]}],close:()=>render(false)})}

/* read aloud: only this lesson's pages, in the pale yellow lesson style, with the Map button */
function lesRecOpen(){const P=LES_PAGES[LES_N].filter(k=>S.pages[k]);if(!P.length){toast('Scan a page first!');return}LES_REC=LES_PAGES[LES_N];openRec()}
const _drawRec=drawRec;
drawRec=function(){_drawRec();if(!LES_REC||!RS)return;const el=layer.querySelector('.recsheet');if(!el)return;el.classList.add('lesy');
  const k=recPages()[RS.i];
  if(recOf(k)&&!RS.rec){let row=el.querySelector('.recbody > .row');if(!row){row=document.createElement('div');row.className='row';row.style.justifyContent='center';el.querySelector('.rechint')?.after(row)}
    row.insertAdjacentHTML('beforeend',`<button class="btn btn-white btn-sm" data-act="exmap">🗺️ Map</button>`)}};
const _closeRec=closeRec;
closeRec=function(){_closeRec();LES_REC=null};

/* the video: only this lesson's pages. The whole-book animation book (Lesson 8) is not touched. */
let LES_ANIM_PREV=null;
function lesAnimOpen(){const P=LES_PAGES[LES_N].filter(k=>S.pages[k]&&recOf(k));if(!P.length){lesAsk('recnow');return}lesAnimPick()}
/* Joy, Dec 16 4:50 PM: give the child the choice. Left: circle the characters and pick how they move (the V5 steps).
   Right: the app makes the animation by itself. */
function lesAnimPick(){if(document.querySelector('.tsx'))return;
  tsOpen({name:'Make my animation',wait:0,half:true,steps:[{key:'vidnow',color:LES_COL[LES_N],row:true,
    btns:[['✏️ Start to create',()=>{if(!lesNeedSign(LES_N,'anim'))lesMoveOpen()}],['✨ Make animation automatically',()=>{if(!lesNeedSign(LES_N,'anim'))lesAnimAuto()}]]}],close:()=>render(false)})}
function lesAnimAuto(){LES_REC=LES_PAGES[LES_N];LES_ANIM_PREV={v:ANIM};makeAnim()}
function lesMoveOpen(){LES_REC=LES_PAGES[LES_N];openMove(0)}
/* the move maker in a lesson: pale yellow, one page at a time, and its last button makes the video */
const _drawMove=drawMove;
drawMove=function(){_drawMove();if(!LES_REC||!MS||LES_ANIM_PREV)return;const el=layer.querySelector('.mvsheet');if(!el)return;el.classList.add('lesy');
  const d=el.querySelector('[data-act="mvdone"]');if(d)d.innerHTML='✨ Make my animation';
  el.querySelector('.mvbtns')?.nextElementSibling?.remove()};
const _closeMove=closeMove;
closeMove=function(){const was=!!MS;_closeMove();if(was&&!LES_ANIM_PREV&&!AN)LES_REC=null};
const _put=put;
put=function(k,v){if(k=='anim'&&LES_REC&&LES_ANIM_PREV)return _put('lesanim'+LES_N,v);return _put(k,v)};
const _showAnim=showAnim;
showAnim=function(o){if(LES_REC&&AN)AN.yay=1;_showAnim(o);if(!LES_REC||!AN)return;const el=layer.querySelector('.animsheet');if(!el)return;el.classList.add('lesy');
  if(AN.stage=='done'&&AN.video){if(LES_ANIM_PREV){ANIM=LES_ANIM_PREV.v;LES_ANIM_PREV=null}lesTick('vid'+LES_N);
    el.querySelector('.sharebox')?.remove();el.querySelector('#anDrive')?.remove();el.querySelector('[data-act="animsaveaudio"]')?.remove();el.querySelector('[data-act="rec"]')?.remove();el.querySelector('[data-act="animgo"]')?.parentElement?.remove();el.querySelector('[data-act="animsave"]')?.classList.replace('btn-gold','btn-white');
    const p=el.querySelector('.recbody .paper');if(p&&!p.querySelector('[data-act="animclose"]'))p.insertAdjacentHTML('afterbegin',`<button class="btn btn-gold bmbig" data-act="exmapdone">${I('check')} I did it!</button>`)}};
const _closeAnim=closeAnim;
closeAnim=function(){_closeAnim();if(!AN){if(LES_ANIM_PREV){ANIM=LES_ANIM_PREV.v;LES_ANIM_PREV=null}LES_REC=null;if(lesHere())render(false)}};

/* ---- My book map: the long strip of two-page spreads from the V4 app (map() and spread() in creator-studio-v4),
   with a pale background for each of Joy's 5 groups ---- */
const BM_GROUPS=[['Cover + title page','#e3f1ff','#2f9df4'],['Dedication','#ffe9d1','#ff9330'],['Story pages','#fff3c4','#e0a100'],['About the Author','#dcf4fc','#1a9bc9'],['Back cover','#ffdcc6','#f26b1d']];
const bmGroup=k=>['fc','ti','cp'].includes(k)?0:['de','b1'].includes(k)?1:['au','b2'].includes(k)?3:k=='bc'?4:2;
function bmTile(k,j,cur){if(!k)return '<div></div>';const side=j?'R':'L';
  if(['cp','b1','b2'].includes(k))return `<div class="tile ${side} t-ts">${k=='cp'?'<span style="font-size:18px">&copy;</span>Copyright':'Blank'}</div>`;
  const im=S.pages[k],rec=!!recOf(k),now=k==cur;const lab=STORY.includes(k)?String(STORY.indexOf(k)+1):k[0]=='x'?'Extra':(LES_SHORT[k]||NAME[k]);
  return `<div class="tile ${side} ${im?'t-done':'t-blank'}${now?' bmnow':''}" aria-label="${esc(NAME[k]||lab)}${rec?', audio':im?', scanned':''}${now?', you are here':''}">${im?`<img src="${im}" alt="">`:`<span>${esc(lab)}</span>`}${rec?`<span class="badge bmmic">🎤</span>`:''}${now?'<span class="bmstar" aria-hidden="true">⭐</span>':''}</div>`}
function bmMapHTML(cur,red){const groups=[];ORDER.forEach(p=>{const g=bmGroup(p[0]||p[1]);(groups[g]=groups[g]||[]).push(p)});
  return `<div class="map bmmap${red?' bminline':''}" ${red?'aria-label="My book map. The red frame shows the pages of this lesson."':''}>${groups.map((G,g)=>G?`<div class="bmgrp" style="--bg:${BM_GROUPS[g][1]};--fg:${BM_GROUPS[g][2]}"><span class="cap">${BM_GROUPS[g][0]}</span>${G.map(p=>`<div class="spread${red&&p.some(k=>red.includes(k))?' bmred':''}">${p.map((k,j)=>bmTile(k,j,cur)).join('')}</div>`).join('')}</div>`:'').join('')}</div>`}
function bmOpen(){const cur=RS&&LES_REC?recPages()[RS.i]:(LES_PAGES[LES_N]||[]).find(k=>!recOf(k))||(LES_PAGES[LES_N+1]||[]).find(k=>!recOf(k))||null;
  const groups=[];ORDER.forEach(p=>{const g=bmGroup(p[0]||p[1]);(groups[g]=groups[g]||[]).push(p)});
  const el=document.createElement('div');el.className='lessheet bmsheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','My book map');
  el.innerHTML=`<div class="lessheetin bmin"><button class="closebtn lesx" data-act="bmclose" aria-label="Close">${I('x')}</button><h2 class="lesh">🗺️ My Book Map</h2>
    <div class="bmlegend"><span>🎤 Audio</span><span>⭐ You are here</span></div>
    <div class="map bmmap">${groups.map((G,g)=>G?`<div class="bmgrp" style="--bg:${BM_GROUPS[g][1]};--fg:${BM_GROUPS[g][2]}"><span class="cap">${BM_GROUPS[g][0]}</span>${G.map(p=>`<div class="spread">${p.map((k,j)=>bmTile(k,j,cur)).join('')}</div>`).join('')}</div>`:'').join('')}</div>
${!(RS&&LES_REC)&&LES_N>0&&LES_N<7&&lesTicked('vid'+LES_N)?`<button class="btn btn-gold bmbig" data-act="bmnext">Lesson ${LES_N+2} ${I('right')}</button>`:''}</div>`;
  layer.appendChild(el);document.body.style.overflow='hidden';setTimeout(()=>el.querySelector('.bmnow')?.scrollIntoView({block:'center'}),60)}
function bmClose(){layer.querySelector('.bmsheet')?.remove();if(!layer.querySelector('.scan'))document.body.style.overflow=''}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;
  if(a.dataset.act=='exmap')bmOpen();if(a.dataset.act=='bmclose')bmClose();
  /* after the video: close it, show the map, then the next lesson */
  if(a.dataset.act=='exmapdone'){closeAnim();if(!AN){if(LES_N>0&&LES_N<7)lesEnd(LES_N);else celebrate(3000,()=>bmOpen())}}
  if(a.dataset.act=='bmnext'){const n=LES_N+1;bmClose();if(layer.querySelector('.recsheet'))closeRec();lesStart(n)}});

/* Preview only (?preview=1&lesson=N&demo=pages or demo=rec): fills this lesson's pages with sample pictures
   (and short silent recordings) in memory, so the whole lesson can be checked without scanning or a microphone */
function lesDemo(again){const d=(location.search.match(/[?&]demo=(pages|rec|done)\b/)||[])[1];if(!d)return;
  {const L=LS();if(L.ask)delete L.ask['r'+LES_N]}
  if(!again){const _ab=applyBook;applyBook=function(a){_ab(a);lesDemo(true);render(false)}}
  const P=LES_PAGES[LES_N]||[],ex=exHave(EX_STORY);P.forEach((k,i)=>{S.pages[k]='examples/'+ex[i%ex.length]+'.webp'});
  if(d=='done'&&LES_N&&!again){lesTick('vid'+LES_N);const L=LS();if(L.yay){delete L.yay[LES_N];put('lessons',L)}}
  if(d!='pages'){const n=8000,b=new DataView(new ArrayBuffer(44+n*2)),w=(o,t)=>[...t].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));
    w(0,'RIFF');b.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,16000,true);b.setUint16(32,2,true);b.setUint16(34,16,true);w(36,'data');b.setUint32(40,n*2,true);
    S.rec=S.rec||{};P.forEach(k=>{S.rec[k]=new Blob([b.buffer],{type:'audio/wav'})})}
  if(!again)toast(d=='rec'?'Preview: sample pages and recordings':'Preview: sample pages')}
/* v6: the app opens on Lessons, so the first paint waits until the lesson code above is defined */
if(S.screen==='lessons')render();
/* v6: Star Bunny's Welcome screen every time the app opens (not when an Adventure link opens a step) */
{const m=location.search.match(/[?&]lesson=([1-8])\b/);
  if(LES_PREVIEW&&m){LES_N=+m[1]-1;if(!LES_N&&!/[?&]demo=done\b/.test(location.search))DUO_REPLAY=0;lesDemo();HASH_GO='lesson';go('lesson');if(LES_N&&!/[?&]demo=done\b/.test(location.search))setTimeout(()=>lesTeach(LES_N),700)}
  else if(!/^#(info|paper|audio|anim)$/.test(location.hash))welcomeOpen()}

/* Lessons 2-8 (Joy, Dec 16 2:35 PM): one step at a time. Finished steps are small ticks; only the next step is a button. */
function lesOneStep(n,T,nx){const t=T.find(x=>x.id==nx);
  return `${(D=>D.length?`<div class="lesticks">${D.map(x=>`<span><i aria-hidden="true">${I('check')}</i>${esc(x.t)}</span>`).join('')}</div>`:'')(t?T.slice(0,T.indexOf(t)):T)}
  ${t?`<div class="lestasks"><button class="lestask next" data-act="${t.act}" ${t.to?`data-to="${t.to}"`:''} ${t.sheet?`data-sheet="${t.sheet}"`:''} data-id="${t.id}"><span class="lesemo" aria-hidden="true">${t.e}</span><span class="lestxt">${esc(t.t)}</span></button></div>`:''}`}

/* end of Lessons 2-7, like Lesson 1 (Joy, Dec 16 2:38 PM): Congratulations, then Save to my profile or the next lesson */
function lesEnd(n){LES_N=n;if(S.screen!=='lesson')go('lesson');else render(false);
  if(duoOn(n)){lesChest(n,()=>tsOpen({name:'Lesson '+(n+1)+' done',wait:0,steps:[{key:'ok'+(n+1),pri:1,btns:[
    ['Save to my profile',()=>{if(!lesNeedSign(n,'save')){lesTick('save'+n);toast('Saved to your author profile!');lesStart(n+1)}}],
    [`Lesson ${n+2}`,()=>lesStart(n+1)]]}],close:()=>render(false)}));return}
  tsOpen({name:'Lesson '+(n+1)+' done',wait:0,steps:[{key:'ok'+(n+1),color:LES_COL[n],btns:[
    ['💾 Save to my profile',()=>{if(!lesNeedSign(n,'save')){lesTick('save'+n);toast('Saved to your author profile!');lesStart(n+1)}}],
    [`Lesson ${n+2} ${I('right')}`,()=>lesStart(n+1)]]}],close:()=>render(false)});
  celebrate(3200,null,true)}
/* the page started: hide the 'still loading' note */
window.TS_READY=1;{const n=document.getElementById('tsboot');if(n)n.remove()}
