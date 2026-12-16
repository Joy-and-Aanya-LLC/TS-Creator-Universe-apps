/* ========== Dec 16 2026: Lessons — the Tiny Star 8-Lesson Creator Journey ==========
   Star Bunny guides each lesson. Lessons 2-7: finish the pages on paper, then Scan, Record, Animate them here.
   Everything is saved on this device with the book (key 'lessons'), like the pages and recordings. */
const LES_CORE=()=>['fc','ti','de',...STORY,'au','bc'];
const LES_PAGES=[[],STORY.slice(0,3),['de',...STORY.slice(3,6)],['ti',...STORY.slice(6,9)],['fc',...STORY.slice(9,12)],['au',...STORY.slice(12,15)],['bc',...STORY.slice(15,18)],[]];
const LES_GOAL=[0,3,7,11,15,19,23,23];
const LES_COL=['#f4b52e','#ff9330','#f477a6','#a88bea','#5fb3ef','#86c784','#f7826e','#ffb31a'];
const LES_BUNNY=['welcome','writing','drawing','teaching','drawing','writing','pointing','storytelling'];
const LES_SAY=["Let's start creating!",'Pages 1, 2, 3!','Dedication + pages 4, 5, 6!','Title page + pages 7, 8, 9!','Front cover + pages 10, 11, 12!','About the Author + pages 13, 14, 15!','Back cover + pages 16, 17, 18!','I am a published author!'];
const LES_END='Congratulations, young creator! You turned your imagination into a real book. You are an author. You are a creator!';
const LES_SHORT={fc:'Front cover',ti:'Title page',de:'Dedication',au:'About me',bc:'Back cover'};
const lesLab=k=>LES_SHORT[k]||String(STORY.indexOf(k)+1);
const LS=()=>S.les||(S.les={t:{},yay:{}});
const lesTick=id=>{const L=LS();L.t=L.t||{};if(!L.t[id]){L.t[id]=Date.now();put('lessons',L)}};
const lesTicked=id=>!!(LS().t||{})[id];
const lesBookCount=()=>LES_CORE().filter(k=>S.pages[k]).length;
let LES_N=0,LES_BACK=false; // the open lesson (0-7); go back to it after signing up

function lesTasks(n){
  const P=LES_PAGES[n];
  if(n==0)return [
    {id:'l1welcome',e:'👋',t:'Welcome',done:lesTicked('l1welcome'),act:'leswel'},
    {id:'l1map',e:'🗺️',t:'Story Map',done:lesTicked('l1map'),act:'lesmap'},
    {id:'l1sign',e:'✏️',t:'Sign up',done:!!S.name,act:'lessign'}];
  if(n==7)return [
    {id:'l8review',e:'📖',t:'Review my book',done:lesTicked('l8review'),act:'lesgo',to:'read'},
    {id:'l8check',e:'🎧',t:'Check audio & animation',done:lesTicked('l8check'),act:'lesgo',to:'anim'},
    {id:'l8pub',e:'🚀',t:'Publish my book',done:lesTicked('l8pub'),act:'lesgo',to:'map'},
    {id:'l8talk',e:'🎤',t:'Practice my author talk',done:lesTicked('l8talk'),act:'lessheet',sheet:'talk'},
    {id:'l8video',e:'🎬',t:'My 30-second author video',done:lesTicked('l8video'),act:'lessheet',sheet:'video'},
    {id:'l8photo',e:'📸',t:'My author photo',done:lesTicked('l8photo'),act:'lessheet',sheet:'photo'}];
  const sc=P.filter(k=>S.pages[k]);
  return [
    {id:'scan',e:'📷',t:'Scan',done:sc.length==P.length,act:'lesscan'},
    {id:'rec',e:'🎤',t:'Record',done:sc.length==P.length&&P.every(k=>recOf(k)),act:'lesrec',off:!sc.length},
    {id:'anim',e:'✨',t:'Animate',done:P.some(k=>S.pages[k]&&mvOf(k).length),act:'lesanim',off:!sc.length}];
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
  <div class="lescard" style="--c:${LES_COL[cur]}">
    <img class="lesbun" src="${LES_IMG['bunny-'+(allDone?'celebration':LES_BUNNY[cur])]}" alt="Star Bunny">
    <div class="lesbubble"><p>${allDone?'You are an author!':`Let's go to Lesson ${cur+1}!`}</p>${lesPill()}</div>
  </div>
  ${lesDots(null)}
  <div class="lesgrid">${LES_PAGES.map((_,n)=>{const d=lesDone(n),c=!allDone&&n==cur;
    return `<button class="lesbar${c?' now':''}" data-act="lesopen" data-n="${n}" aria-label="Lesson ${n+1}${d?', done':c?', next':''}"><img src="${LES_IMG['bar'+(n+1)]}" alt="">${d?`<span class="lesok">${I('check')}</span>`:c?'<span class="lesstar" aria-hidden="true">⭐</span>':''}<span class="lesgoal" aria-hidden="true">📖 ${LES_GOAL[n]}/23</span></button>`}).join('')}</div>
  </div>`}

function lesson(){
  const n=LES_N,P=LES_PAGES[n],T=lesTasks(n),done=T.every(t=>t.done),L=LS();
  if(done&&!(L.yay||{})[n]){L.yay=L.yay||{};L.yay[n]=Date.now();put('lessons',L);setTimeout(()=>celebrate(2600),250)}
  const say=done?(n==7?LES_END:`Lesson ${n+1} done!`):LES_SAY[n];
  return header('Lesson '+(n+1))+`<div class="stack lesbox" style="--c:${LES_COL[n]}">
  <div class="lestop"><button class="closebtn lesback" data-go="lessons" aria-label="All lessons">${I('left')}</button><img class="lesbig" src="${LES_IMG['bar'+(n+1)]}" alt="Lesson ${n+1}"><span class="lessp"></span></div>
  <div class="lescard">
    <img class="lesbun" src="${LES_IMG['bunny-'+(done?'celebration':LES_BUNNY[n])]}" alt="Star Bunny">
    <div class="lesbubble"><p class="${say.length>60?'long':''}">${esc(say)}</p></div>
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
  const lines=[`Hi, I'm ${nm}. I'm ${ag} years old.`,`My book is called ${tl}.`,"It's about ___.",'My favorite part is ___.','Find my book on Amazon!'];
  const B={
    welcome:{b:'welcome',h:"Let's start creating!",body:`<p class="lesbig2">🌟 You are a creator! 🌟</p>`,ok:"Let's go!",id:'l1welcome'},
    map:{b:'storytelling',h:'Story Map',body:`<p class="lesnote">✏️ On your paper</p><div class="lesmap">${['WHO','WHEN','WHERE','WHAT ARE THEY DOING?','PROBLEM','TRY 1','TRY 2','TRY 3'].map((w,i)=>`<span style="--c:${LES_COL[i]}">${w}</span>`).join('')}</div>`,ok:'I did it!',id:'l1map'},
    talk:{b:'storytelling',h:'My author talk',body:`<ol class="leslines">${lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ol>`,ok:'I did it!',id:'l8talk'},
    video:{b:'pointing',h:'My author video',body:`<p class="lesbig2">🎬 30 seconds</p><p class="lesnote">👨‍👩‍👧 With a grown-up</p><ol class="leslines">${lines.map(l=>`<li>${esc(l)}</li>`).join('')}</ol>`,ok:'I did it!',id:'l8video'},
    photo:{b:'celebration',h:'My author photo',body:`<p class="lesbig2">📸 Me + my book</p><p class="lesnote">👨‍👩‍👧 Ask a grown-up first</p><p class="lesnote">🔒 Private</p>`,ok:'I did it!',id:'l8photo'}}[kind];
  if(!B)return;
  const el=document.createElement('div');el.className='lessheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',B.h);
  el.innerHTML=`<div class="lessheetin" style="--c:${LES_COL[LES_N]}"><button class="closebtn lesx" data-act="lesclose" aria-label="Close">${I('x')}</button>
    <img class="lesbun big" src="${LES_IMG['bunny-'+B.b]}" alt="Star Bunny"><h2 class="lesh">${esc(B.h)}</h2>${B.body}
    <button class="btn btn-gold lesokbtn" data-act="lesyes" data-id="${B.id}">${I('check')} ${esc(B.ok)}</button></div>`;
  layer.appendChild(el);document.body.style.overflow='hidden'}
function lesCloseSheet(){layer.querySelector('.lessheet')?.remove();document.body.style.overflow=''}

/* from a lesson, the recorder and the move maker come back to the lesson */
const lesHere=()=>S.screen=='lesson'||S.screen=='lessons';
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a||!lesHere())return;const act=a.dataset.act;
  if(act=='recdone'){e.stopImmediatePropagation();closeRec();render(false)}
  if(act=='mvdone'){e.stopImmediatePropagation();closeMove();render(false)}},true);
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
  if((act=='recclose'||act=='mvclose')&&lesHere())render(false);
  if(act=='lesopen'){LES_N=+a.dataset.n;go('lesson')}
  if(act=='leswel')lesSheet('welcome');
  if(act=='lesmap')lesSheet('map');
  if(act=='lessheet')lesSheet(a.dataset.sheet);
  if(act=='lesclose')lesCloseSheet();
  if(act=='lesyes'){lesTick(a.dataset.id);lesCloseSheet();render(false)}
  if(act=='lessign'){LES_BACK=true;go('home')}
  if(act=='lesgo'){lesTick(a.dataset.id);go(a.dataset.to)}
  const needName=()=>{if(S.name)return false;toast('Sign up first, in Lesson 1!');LES_N=0;go('lesson');return true};
  if(act=='lespage'){if(needName())return;openScanner(a.dataset.k)}
  if(act=='lesscan'){if(needName())return;const k=LES_PAGES[LES_N].find(x=>!S.pages[x]);if(k)openScanner(k);else toast('All scanned! Tap a page to scan it again.')}
  if(act=='lesrec'||act=='lesanim'){const P=LES_PAGES[LES_N],R=recPages(),mine=P.filter(k=>S.pages[k]);
    if(!mine.length){toast('Scan a page first!');return}
    if(act=='lesrec'){const k=mine.find(x=>!recOf(x))||mine[0];openRec();if(RS){RS.i=Math.max(0,R.indexOf(k));drawRec()}}
    else openMove(Math.max(0,R.indexOf(mine.find(x=>!mvOf(x).length)||mine[0])))}
});
