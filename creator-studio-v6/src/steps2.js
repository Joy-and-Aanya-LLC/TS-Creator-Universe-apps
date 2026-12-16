/* ========== Dec 2026: guided buttons, celebrations, the Young Author road ========== */
/* Paper Book: Read → Save PDF → Publish. The next thing to do is the yellow one. */
function paperNext(){const P=S.prog||{};if(!P.read)return 'read';if(DL&&!P.pdf)return 'pdf';return 'publish'}
function setProg(k){S.prog=S.prog||{};if(S.prog[k])return;S.prog[k]=Date.now();put('prog',S.prog)}
function paperBtns(){const nx=paperNext(),c=k=>nx===k?'btn-gold':'btn-white',off=count()?'':'disabled';
  return `<button class="btn ${c('read')}" data-go="read" ${off}>${I('book')} Read my book</button>
    ${DL?`<button class="btn ${c('pdf')}" data-act="pdf" ${off}>${I('download')} Save PDF to my device</button>`:''}
    <button class="btn ${c('publish')}" data-act="publish" ${off}>${I('upload')} Publish my paper book</button>`}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act="pdf"]');if(a)setProg('pdf')},true);

/* Congratulations! on a cream ribbon, with falling bunny ornaments.
   Put the ornament pictures in ornaments/ next to index.html, named ornament-01.png ... ornament-10.png.
   Until they are there, small hand-drawn stars fall instead. */
const ORN_IMG=[];
for(let i=1;i<=10;i++){const u='ornaments/ornament-'+String(i).padStart(2,'0')+'.png';try{fetch(u,{method:'HEAD',cache:'no-cache'}).then(r=>{if(r.ok&&/image/.test(r.headers.get('content-type')||''))ORN_IMG.push(u)}).catch(()=>{})}catch(_){}}
function celebrate(ms,then,noBan){const el=document.createElement('div');el.className='yay';el.setAttribute('role','status');
  const art=ORN_IMG.length?ORN_IMG:[STAR_IMG];
  let h=noBan?'':'<div class="yayban"><i class="yaysp" style="left:-4%;top:-26%">✨</i><i class="yaysp" style="right:-3%;top:-30%;animation-delay:.3s">✨</i><i class="yaysp" style="right:8%;bottom:-34%;animation-delay:.6s">⭐</i><p class="yaytxt">Congratulations!</p></div>';
  for(let i=0;i<22;i++){const x=Math.random()*100,s=(ORN_IMG.length?72:30)+Math.random()*(ORN_IMG.length?48:26),d=Math.random()*ms*.45,r=Math.random()*60-30,dx=Math.random()*40-20;
    h+=`<img src="${art[i%art.length]}" alt="" style="left:${x.toFixed(1)}%;width:${s.toFixed(0)}px;--r:${r.toFixed(0)}deg;--dx:${dx.toFixed(1)}vw;animation-delay:${d.toFixed(0)}ms;animation-duration:${(ms-d).toFixed(0)}ms">`}
  el.innerHTML=h;document.body.appendChild(el);
  setTimeout(()=>{el.classList.add('out');setTimeout(()=>{el.remove();then&&then()},350)},ms)}

/* Young Author road: 11 missions (Tiny Star will name them later) */
const MISSIONS=Array.from({length:11},(_,i)=>'Mission '+(i+1));
function road(){const W=320,step=86,H=40+step*10+50;const pts=[];
  for(let i=0;i<11;i++)pts.push([i%2?W*.7:W*.3,40+i*step]);
  let d=`M${pts[0][0]} ${pts[0][1]}`;for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i];d+=` C${x0} ${y0+step*.6} ${x1} ${y1-step*.6} ${x1} ${y1}`}
  return `<div class="roadbox" id="roadBox"><p class="roadttl">Young Author</p><p class="roadsub"><b>11</b> Missions</p>
  <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Young Author road with 11 missions">
    <path d="${d}" fill="none" stroke="#7a5a3a" stroke-width="40" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#f3c97a" stroke-width="32" stroke-linecap="round"/>
    <path d="${d}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 12" stroke-linecap="round"/>
    ${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="24" fill="#6b3fd4" stroke="#fff" stroke-width="4"/><text x="${x}" y="${y+8}" text-anchor="middle" font-size="22" font-weight="800" fill="#ffd84a" font-family="'Baloo 2',sans-serif">${i+1}</text>
      <text x="${i%2?x-34:x+34}" y="${y+6}" text-anchor="${i%2?'end':'start'}" font-size="16" font-weight="700" fill="#fff" stroke="#1b2559" stroke-width="3" paint-order="stroke" font-family="'Baloo 2',sans-serif">${esc(MISSIONS[i])}</text>`).join('')}
  </svg></div>`}

/* back to other steps from the animation sheet */
document.addEventListener('click',e=>{const a=e.target.closest('[data-act="animgo"]');if(!a)return;const to=a.dataset.to;
  if(AN&&AN.url)URL.revokeObjectURL(AN.url);AN=null;layer.querySelector('.animsheet')?.remove();document.body.style.overflow='';go(to)});

/* links from the Adventure map's bottom bar: #info, #paper, #audio, #anim */
/* v6: the book loads after this runs, so applyBook() takes the screen from HASH_GO once */
var HASH_GO=null;function hashGo(){const h=HASH_GO;HASH_GO=null;return h||'lessons'}
(()=>{const H={'#info':'home','#paper':'map','#audio':'audio','#anim':'anim'}[location.hash];if(!H)return;HASH_GO=H;
  let n=0;const t=setInterval(()=>{n++;if(document.querySelector('.tabbar')||n>40){clearInterval(t);go(H);history.replaceState(null,'',location.pathname)}},100)})();
