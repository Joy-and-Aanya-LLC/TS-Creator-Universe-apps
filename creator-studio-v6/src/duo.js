/* (loaded before lessons.js, so the first paint at the end of lessons.js can use it)
   ========== Dec 17 2026 (Joy, 12:48 AM): Lessons 1 and 2 like Duolingo, with our own art ==========
   One rounded font. Top: back, the yellow Lesson badge, one thin goal bar. Middle: a big half-body Star Bunny and one line.
   Bottom: one big 3D button (and at most one white button). The lessons are a path of 8 round stops.
   Green = done, orange ring = do this now, grey = not yet. Each lesson ends with a star chest and a Tiny Star coin.
   Lessons 3-8 keep the old look for now (Joy put them on hold). */
const DUO_NAME=['My Story Map','Story pages 1, 2, 3','Dedication + pages 4, 5, 6','Title page + pages 7, 8, 9','Front cover + pages 10, 11, 12','About me + pages 13, 14, 15','Back cover + pages 16, 17, 18','Publish my book'];
function duoOn(n){return n<=1}
const duoEmoji=s=>String(s||'').replace(/^(?:\p{Extended_Pictographic}|[0-9#*]\uFE0F?\u20E3)\uFE0F?\s*/u,'');
const duoCase=s=>{s=duoEmoji(s);return s&&s==s.toUpperCase()?s.charAt(0)+s.slice(1).toLowerCase():s};
/* Star Bunny (Joy, Dec 17 9:51 AM): the teaching bunny is always the half-body talking bunny whose mouth moves, a little brighter.
   While the child creates in silence she keeps her eyes closed. */
function duoPic(who,pose){
  return `<div class="dhalf${pose==='calm'?' calm':''}" role="img" aria-label="Star Bunny"><div class="dhalfin">${bunHTML(who).replace(' role="img" aria-label="Star Bunny"','')}</div></div>`}
function duoBadge(n){return `<span class="dbadge"><img src="${LES_IMG['duo-badge']}" alt=""><b>Lesson ${n+1}</b></span>`}
function duoBar(f){return `<div class="dbar" aria-hidden="true"><span style="width:${Math.round(Math.max(0,Math.min(1,f))*100)}%"></span></div>`}
/* the words under the bunny when she is not talking; Aha opens with the same "Congratulations!" as the end screen, so it shows its question */
const DUO_CAP={aha:'Aha! What did you learn from your story?'};
const duoFirst=t=>{t=String(t||'');const m=t.match(/^.*?[.!?]["'”’]?(?=\s|$)/);return (m?m[0]:t).trim()};
function duoPose(st){const k=st.key||'';
  if(st.quiet||st.mins||/^(waiting|silence)/.test(k))return 'calm';
  if(/^(did|aha|l1end|ok\d)$/.test(k))return 'wand';
  if(/^(who|when|where|doing|problem|tries)$/.test(k))return 'books';
  if(/^les2(rule|how|opt|go)/.test(k))return 'books2';
  return 'star'}

/* ---- the talking screen, Duolingo style ---- */
function tsDrawDuo(){const el=document.querySelector('.tsx');if(!el||!TS)return;const st=TS.steps[TS.i],n=TS.steps.length,q=st.quiet&&TS.sil;
  el.classList.add('duo');el.style.setProperty('--c','#ffc21a');
  const lab=duoCase(st.label);const said=BUN_SAY[st.key];const cap=st.quiet||!said?lab:(DUO_CAP[st.key]||duoFirst(said));
  const ex=[st.tries?`<div class="tstries">${['Try 1','Try 2','Try 3'].map((t,i)=>`<span class="${i<2?'no':'yes'}"><b>${t}</b><i aria-hidden="true">${i<2?'✗':'✓'}</i></span>`).join('')}</div>`:'',
    st.rules?`<ol class="tsrules">${st.rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ol>`:'',
    st.mins?`<ol class="tsrules"><li>No talking.</li><li>Want to talk? Write it down.</li><li>Keep creating until the timer is up.</li></ol><div class="tsmins" role="group" aria-label="Pick your time">${[5,7,10].map(m=>`<button class="${TS.mins==m?'on':''}" data-act="tsmin" data-m="${m}" aria-pressed="${TS.mins==m}"><b>${m}</b><span>min</span></button>`).join('')}</div>`:'',
    st.smap?tsSmapHTML(st.smap):'',st.ex?lesExGal(st.ex,st.ex.includes('page-guide')?'tsex guide':'tsex','#ffb31a'):'',st.ex2?lesExGal(st.ex2,'tsex tsex2','#ffb31a'):'',
    st.words?`<div class="tswords">${st.words.map(w=>`<span>${esc(w)}</span>`).join('')}</div>`:''].join('');
  const B=st.btns||null,pri=B?(st.pri!=null?st.pri:-1):0;
  const foot=B?[...(pri>=0?[pri]:[]),...B.map((_,i)=>i).filter(i=>i!==pri)].map(i=>`<button class="${i===pri?'tsgo dgo':'tsbtn2 dwhite'}" data-act="tsbtn" data-i="${i}">${duoEmoji(B[i][0])}</button>`).join('')
    :`<button class="tsgo dgo" data-act="tsnext"${st.mins&&!TS.mins?' disabled':''}>${esc(duoEmoji(st.btn||'I did it!'))}</button>`;
  el.innerHTML=`<div class="dtop"><button class="dx" data-act="tsclose" aria-label="Close">${I('x')}</button>${LES_N>=0&&TS.name!='Welcome'?duoBadge(LES_N):''}<span class="dsp"></span></div>
  ${n>1?duoBar(TS.cont?1:(TS.i+1)/n):''}
  <div class="tsstage dstage${st.quiet?' quiet':''}${ex?' hasex':''}" data-act="tssay">${q?tsTimerHTML():''}${duoPic('ts',duoPose(st))}</div>
  ${cap&&!(st.quiet&&cap==duoEmoji(st.btn||'I did it!'))?`<div class="dbub">${st.quiet?'':bunPPHTML('ts','tssay','dspk')}<p class="tscap" data-cap="${esc(cap)}">${esc(cap)}</p></div>`:''}
  ${ex?`<div class="dex">${lab&&!st.quiet&&(st.words||st.tries)&&!/\?\s*$/.test(cap||"")&&!String(cap||"").toLowerCase().includes(String(lab).toLowerCase())?`<h3 class="dh">${esc(lab)}</h3>`:''}${ex}</div>`:''}
  <div class="tsfoot dfoot">${foot}${st.game&&TS.sil?`<button class="tsgame dwhite" data-act="gmopen">Play a Game</button>`:''}</div>`;
  if(st.quiet)bunEyes('ts','happy_closed');tsPhase(false);tsTick();bunPPSync()}

/* ---- a lesson page ---- */
/* Lesson 1 opened again (path "Play again" or a preview link) starts from its first screen */
let DUO_REPLAY=null;
function lessonDuo(n){const P=LES_PAGES[n],T=lesTasks(n),L=LS(),done=T.every(t=>t.done)&&!(n==0&&DUO_REPLAY===0);
  if(done&&!(L.yay||{})[n]){L.yay=L.yay||{};L.yay[n]=Date.now();put('lessons',L)}
  const nx=n?lesNext(n):'',lisn=n>0&&nx=='rec';
  const say=(nx&&LES_STEP_SAY[nx])||(done?`Lesson ${n+1} done!`:'')||LES_SHOW[lesKey(n)]||BUN_SAY[lesKey(n)];
  const sc=P.filter(k=>S.pages[k]);
  const goal=n==0?['My Story Map',done?1:0,1]:['3 story pages',sc.length,P.length];
  const f=n==0?(done?1:0):T.filter(t=>t.done).length/T.length;
  const go=done?(n<7?[`Lesson ${n+2}`,`data-act="lesopen" data-n="${n+1}"`]:null):n==0?['Story Map','data-act="lesmap"']:
    nx=='scan'?[sc.length?'Scan the next page':'Scan my pages','data-act="lesscan" data-id="scan"']:nx=='rec'?['Audio','data-act="lesrec" data-id="rec"']:['Make my animation','data-act="lesanim" data-id="anim"'];
  lesAutoSay();
  return `<div class="duo dles${lisn?' leslisten':''}">
  <div class="dtop"><button class="dx lesback" data-go="lessons" aria-label="All lessons">${I('left')}</button>${duoBadge(n)}<span class="dsp"></span></div>
  <div class="dgoal"><span>Today: ${esc(goal[0])}</span><b>${goal[1]}/${goal[2]}</b></div>${duoBar(goal[2]?goal[1]/goal[2]:f)}
  <div class="dmid"><div class="lesbun les1bun" data-act="les1say">${duoPic('l1',done?'wand':n?'books':'star')}</div></div>
  <div class="dbub">${bunPPHTML('l1','les1say','lesrep les1rep dspk')}<p>${esc(say)}</p></div>
  ${n&&nx=='scan'&&sc.length?`<div class="lespages dpages">${sc.map(k=>`<button class="lespage on" data-act="lespage" data-k="${k}" aria-label="${esc(lesPageName(k))}, scanned. Tap to scan again"><img src="${S.pages[k]}" alt=""><span class="lesok sm">${I('check')}</span></button>`).join('')}</div>`:''}
  ${lisn?bmMapHTML(null,P):''}
  ${go?`<div class="dfoot"><button class="dgo" ${go[1]}>${esc(go[0])}</button></div>`:''}
  </div>`}

/* ---- the lessons path ---- */
let DUO_OPEN=null;
const DUO_X=[0,60,90,60,0,-60,-90,-60];
function lessonsDuo(){const cur=lesNow(),allDone=lesDone(7),intro=!lesIntroDone()||LES_TALK;
  if(lesIntroDone()&&!LES_TALK)lesListSay(allDone?'lesauthor':'lesgo'+cur);
  const openN=DUO_OPEN==null?cur:DUO_OPEN;
  const coins=Object.keys(LS().coins||{}).length;
  return header('Lessons').replace(/<span class="chip">[^<]*<\/span>/,'')+`<div class="duo dpath">
  <div class="dhero">${duoPic('les','star')}<div class="dbub"><p>${allDone?'You are an author!':`Let's go to Lesson ${cur+1}!`}</p>${bunPPHTML('les','lesintro','lesrep dspk')}</div></div>
  ${intro?`${lesSteps()}${!lesIntroDone()?(setTimeout(()=>lesIntroMaybe(false),0),''):''}<button class="lesskip" data-act="lesskip">Skip ${I('right')}</button>`:`
  <ol class="dnodes">${LES_PAGES.map((_,n)=>{const d=lesDone(n),c=!allDone&&n==cur,lock=!d&&n>cur,open=openN===n;
    return `<li style="--x:${DUO_X[n]}px;--c:${LES_COL[n]}">
      <button class="dnode${d?' done':c?' now':lock?' lock':''}" data-act="dnode" data-n="${n}" aria-label="Lesson ${n+1}, ${esc(DUO_NAME[n])}${d?', done':c?', next':lock?', not yet':''}" aria-expanded="${open}">${d?I('check'):`<b>${n+1}</b>`}</button>
      ${open?`<div class="dpop" role="group" aria-label="Lesson ${n+1}"><h3>Lesson ${n+1}</h3><p>${esc(DUO_NAME[n])}</p>
        ${lock&&!LES_PREVIEW?`<p class="dlock">Finish Lesson ${cur+1} first.</p>`:`<button class="dstart" data-act="lesopen" data-n="${n}"><img src="${LES_IMG['duo-start']}" alt=""><b>${d?'Play again':'Start'}</b></button>`}</div>`:''}
    </li>`}).join('')}
    <li class="dend" style="--x:0px"><span class="dendc"><img src="${LES_IMG['duo-coin']}" alt=""></span><b>My book is published!</b><span>${coins}/8 Tiny Star coins</span></li></ol>`}
  </div>`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act="dnode"]');if(!a)return;const n=+a.dataset.n;DUO_OPEN=(DUO_OPEN==null?lesNow():DUO_OPEN)===n?-1:n;render(false)});
document.addEventListener('click',e=>{if(e.target.closest('[data-go="lessons"]')){DUO_OPEN=null;DUO_REPLAY=null}},true);
document.addEventListener('click',e=>{const a=e.target.closest('[data-act="lesopen"]');if(a)DUO_REPLAY=+a.dataset.n===0&&lesDone(0)?0:null},true);

/* ---- the star chest at the end of a lesson: one Tiny Star coin ---- */
const DUO_CHEST=`<svg class="dchest" viewBox="0 0 200 170" aria-hidden="true">
  <ellipse cx="100" cy="160" rx="78" ry="8" fill="#000" opacity=".08"/>
  <rect x="26" y="70" width="148" height="84" rx="14" fill="#ff9330" stroke="#c55a00" stroke-width="5"/>
  <rect x="26" y="98" width="148" height="12" fill="#ffc21a"/><rect x="88" y="70" width="24" height="84" fill="#ffc21a"/>
  <g class="dlid"><path d="M26 76 Q26 30 100 30 Q174 30 174 76 Z" fill="#ffb31a" stroke="#c55a00" stroke-width="5"/><rect x="88" y="32" width="24" height="44" fill="#ffd54a"/></g>
  <circle cx="100" cy="88" r="17" fill="#fff4c2" stroke="#c55a00" stroke-width="4"/>
  <path d="M100 77l3.5 7.2 7.9 1.1-5.7 5.6 1.4 7.9-7.1-3.7-7.1 3.7 1.4-7.9-5.7-5.6 7.9-1.1z" fill="#ffb31a"/></svg>`;
function lesChest(n,after){const L=LS();L.coins=L.coins||{};if(L.coins[n]){after&&after();return}
  bunStop();document.querySelector('.chestx')?.remove();
  const el=document.createElement('div');el.className='chestx duo';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Lesson '+(n+1)+' done');
  el.innerHTML=`<h2 class="dh2">Lesson ${n+1} done!</h2>
  <div class="dchestbox">${DUO_CHEST}<img class="dcoin" src="${LES_IMG['duo-coin']}" alt=""></div>
  <p class="dcoins" aria-live="polite"></p>
  <div class="dfoot"><button class="dgo" data-act="chopen">Open the chest</button></div>`;
  document.body.appendChild(el);document.body.style.overflow='hidden';
  el.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;
    if(b.dataset.act=='chopen'){L.coins[n]=Date.now();put('lessons',L);el.classList.add('open');const c=Object.keys(L.coins).length;
      el.querySelector('.dcoins').innerHTML=`<b>+1 Tiny Star coin</b><span>${c} of 8 coins</span>`;celebrate(2600,null,true);
      b.dataset.act='chdone';b.textContent='Continue'}
    else if(b.dataset.act=='chdone'){el.remove();document.body.style.overflow='';after&&after()}})}
