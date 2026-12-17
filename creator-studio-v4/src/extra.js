/* ========== App cover (shown when the app opens) ========== */
function showCover(){
  const el=document.createElement('div');el.className='appcover';el.setAttribute('role','dialog');el.setAttribute('aria-label','Tiny Star Creator Studio');
  el.innerHTML=`<video src="https://joy-and-aanya-llc.github.io/TS-Creator-Universe-apps/creator-studio-v4/cover.mp4" poster="${COVER_IMG}" autoplay muted loop playsinline preload="auto" aria-label="Tiny Star Creator Studio: the bunny waves its magic wand and the children's books appear"></video><button class="covergo" data-act="coverstart">${I('star')} Start</button>`;
  document.body.appendChild(el);document.body.style.overflow='hidden';
  const cv=el.querySelector('video');if(cv){cv.muted=true;const pl=()=>{const p=cv.play();if(p&&p.catch)p.catch(()=>{})};pl();cv.addEventListener('canplay',pl,{once:true})}
  el.addEventListener('click',()=>{el.classList.add('out');document.body.style.overflow='';setTimeout(()=>el.remove(),450)});
}
showCover();

/* ========== WAIT / DONE screen while a book is being published ========== */
let WAITING=false,WLOCK=null;
function waitMsg(m){const t=document.getElementById('waitTxt');if(t)t.textContent=String(m||'').replace(/\s*Please keep this page open\.?/,'')}
function waitOpen(){
  WAITING=true;let el=document.getElementById('waitbox');
  if(!el){el=document.createElement('div');el.id='waitbox';el.className='waitbox';el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-live','assertive');document.body.appendChild(el)}
  el.innerHTML=`<div class="waitcard wait">
    <div class="waitbanner">WAIT!</div>
    <div class="waithand" aria-hidden="true">✋</div>
    <p class="waitbig">Don't leave yet!</p>
    <p class="waitsub">Your book is flying to Tiny Star.</p>
    <div class="waittrack" aria-hidden="true"><span class="waitrocket">🚀</span><span class="waitstar">⭐</span></div>
    <p class="waitpill">Stay on this page</p>
    <p class="waitsmall" id="waitTxt">Getting your book ready...</p>
  </div>`;
  document.body.style.overflow='hidden';
  try{if(navigator.wakeLock)navigator.wakeLock.request('screen').then(l=>{WLOCK=l}).catch(()=>{})}catch(_){}}
function waitEnd(ok){
  WAITING=false;try{WLOCK&&WLOCK.release()}catch(_){}WLOCK=null;
  const el=document.getElementById('waitbox');if(!el)return;
  layer.querySelectorAll('.pubnote').forEach(n=>n.remove());
  el.innerHTML=ok?`<div class="waitcard done">
    <div class="waitbanner">DONE!</div>
    <div class="waithand" aria-hidden="true">🎉</div>
    <p class="waitbig">Your book is published!</p>
    <p class="waitsub">Now you can leave.</p>
    <button class="btn btn-gold waitok" data-act="waitclose">${I('check')} OK</button>
  </div>`:`<div class="waitcard oops">
    <div class="waitbanner">Oops!</div>
    <div class="waithand" aria-hidden="true">🙈</div>
    <p class="waitbig">Not finished yet.</p>
    <p class="waitsub">Some pages did not send. Tap Try again, and stay on this page.</p>
    <button class="btn btn-gold waitok" data-act="waitretry">Try again</button>
    <button class="btn btn-ghost btn-sm" data-act="waitclose">Close</button>
  </div>`;
  el.querySelector('.waitok')?.focus()}
function waitClose(){const el=document.getElementById('waitbox');if(el)el.remove();document.body.style.overflow=''}
window.addEventListener('beforeunload',e=>{if(WAITING){e.preventDefault();e.returnValue='Your book is still being published. Please wait.';return e.returnValue}});
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;
  if(a.dataset.act=='waitclose')waitClose();
  if(a.dataset.act=='waitretry'){waitClose();const b=document.querySelector('[data-act=publish]');if(b)publishBook(b);else go('map')}});

/* ========== Back button on every screen ========== */
const HIST=[];let LASTSCR=null,GOINGBACK=false;
const _renderNoBack=render;
render=function(scroll=true){
  if(LASTSCR!==null&&S.screen!==LASTSCR&&!GOINGBACK){HIST.push(LASTSCR);if(HIST.length>40)HIST.shift()}
  GOINGBACK=false;
  _renderNoBack(scroll);
  LASTSCR=S.screen;
  const h=app.querySelector('header.top');
  if(h&&!h.querySelector('.backbtn'))h.insertAdjacentHTML('afterbegin',`<button class="backbtn" data-act="goback" aria-label="Back">${I('left')}</button>`);
};
function goBack(){
  while(HIST.length&&HIST[HIST.length-1]===S.screen)HIST.pop();
  if(!HIST.length){showCover();return}   // first screen: back to the cover
  GOINGBACK=true;go(HIST.pop());
}
document.addEventListener('click',e=>{if(e.target.closest('[data-act="goback"]')){e.stopPropagation();goBack()}},true);
