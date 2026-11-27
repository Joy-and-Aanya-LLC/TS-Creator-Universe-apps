/* ========== Version 4: Make characters move ========== */
/* The child draws a loop around a character with a finger, then picks a move (hop, sway, fly...).
   Only the drawing inside the loop moves: the app lifts the character's lines and colours off the
   paper, fills the paper behind it, and plays the move in the animation book.
   Everything runs on the phone: no AI, no server, no cost per book. */
const MOVES=[
  ['hop','🐰','Hop'],['jump','🦘','Jump'],['sway','🌿','Sway'],['dance','💃','Dance'],['walk','🚶','Walk'],
  ['fly','🐦','Fly'],['float','🎈','Float'],['shiver','🥶','Shiver'],['grow','💓','Grow'],['spin','🌀','Spin']];
const MOVE_NAME=Object.fromEntries(MOVES.map(m=>[m[0],m[1]+' '+m[2]]));
const MV_MAX=6;               // characters per page
const mvOf=k=>((S.mv||{})[k])||[];
const mvCount=()=>recPages().reduce((a,k)=>a+mvOf(k).length,0);
function mvSave(k,list){S.mv=S.mv||{};if(list.length)S.mv[k]=list;else delete S.mv[k];delete MVC[k];put('mv:'+k,list.length?list:null)}

/* ---------- cut-out ---------- */
const MVC={}; // cache per page: {sig, N, bg, sp:[{c,x,y,w,h,m}]}
function polyMask(pts,N){const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');g.fillStyle='#000';g.beginPath();
  pts.forEach((p,i)=>i?g.lineTo(p[0]*N,p[1]*N):g.moveTo(p[0]*N,p[1]*N));g.closePath();g.fill();
  const d=g.getImageData(0,0,N,N).data,m=new Uint8Array(N*N);for(let i=0;i<N*N;i++)m[i]=d[i*4+3]>127?1:0;return m}
function mvCut(k,img){
  const list=mvOf(k);if(!list.length||!img)return null;
  const sig=JSON.stringify(list);if(MVC[k]&&MVC[k].sig===sig)return MVC[k];
  const N=Math.min(900,img.naturalWidth||img.width||900);
  const bc=document.createElement('canvas');bc.width=bc.height=N;const bg=bc.getContext('2d');bg.fillStyle='#fff';bg.fillRect(0,0,N,N);bg.drawImage(img,0,0,N,N);
  const id=bg.getImageData(0,0,N,N),src=new Uint8ClampedArray(id.data),D=id.data,sp=[];
  for(const mv of list){
    const inP=polyMask(mv.pts,N);
    let lx0=N,ly0=N,lx1=-1,ly1=-1;for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(inP[y*N+x]){if(x<lx0)lx0=x;if(x>lx1)lx1=x;if(y<ly0)ly0=y;if(y>ly1)ly1=y}
    if(lx1<0)continue;
    // work in the loop's box plus a margin, so bits of the character just outside the loop can join it
    const mg=Math.round(.35*Math.max(lx1-lx0,ly1-ly0))+3;
    const x0=Math.max(0,lx0-mg),y0=Math.max(0,ly0-mg),x1=Math.min(N-1,lx1+mg),y1=Math.min(N-1,ly1+mg);
    const W=x1-x0+1,H=y1-y0+1,at=(x,y)=>(y*N+x)*4,G2=i=>((i/W)|0)*N+(i%W)+y0*N+x0;
    // paper colour = median colour just inside the loop's edge
    const R=[],G=[],B=[];for(let y=ly0;y<=ly1;y++)for(let x=lx0;x<=lx1;x++){const i=y*N+x;if(!inP[i])continue;
      if(!(inP[i-1]&&inP[i+1]&&inP[i-N]&&inP[i+N])){const p=at(x,y);R.push(src[p]);G.push(src[p+1]);B.push(src[p+2])}}
    const med=a=>{a.sort((p,q)=>p-q);return a[a.length>>1]||255};const pr=med(R),pg=med(G),pb=med(B);
    const isInk=gi=>{const p=gi*4;return Math.max(Math.abs(src[p]-pr),Math.abs(src[p+1]-pg),Math.abs(src[p+2]-pb))>48};
    const loop=new Uint8Array(W*H),inkA=new Uint8Array(W*H);for(let i=0;i<W*H;i++){const gi=G2(i);loop[i]=inP[gi];inkA[i]=isInk(gi)?1:0}
    const reg=loop.slice(),away=new Uint8Array(W*H),q2=[];
    // flood the ink outside the loop from where it touches the inside; same=colour to match or null
    const outFlood=(start,same)=>{const seenO=new Set([start]),st=[start];let esc=false;
      while(st.length){const i=st.pop(),x=i%W,y=(i/W)|0;if(x==0||y==0||x==W-1||y==H-1){esc=true;break}
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j=(y+dy)*W+x+dx;if(seenO.has(j)||loop[j]||!inkA[j])continue;
          if(same){const p=G2(j)*4;if(Math.max(Math.abs(src[p]-same[0]),Math.abs(src[p+1]-same[1]),Math.abs(src[p+2]-same[2]))>=70)continue}
          seenO.add(j);st.push(j)}}
      if(esc){for(const k of seenO)(same?escS:escN)[k]=1;return null}return seenO};
    const doneO=new Uint8Array(W*H),escN=new Uint8Array(W*H),escS=new Uint8Array(W*H);
    for(let i=0;i<W*H;i++){if(!loop[i]||!inkA[i])continue;const x=i%W,y=(i/W)|0;
      for(const j of [i-1,i+1,i-W,i+W]){const X=j%W,Y=(j/W)|0;if(j<0||j>=W*H||Math.abs(X-x)>1||loop[j]||!inkA[j]||doneO[j])continue;
        let part=escN[j]?null:outFlood(j,null);
        if(!part){const p=G2(j)*4;part=escS[j]?null:outFlood(j,[src[p],src[p+1],src[p+2]]);
          if(!part){const c=G2(i)*4;away[i]=1;q2.push([i,src[c],src[c+1],src[c+2]]);doneO[j]=1;continue}}
        for(const k of part){reg[k]=1;doneO[k]=1}}}
    // ink = clearly different from the paper, inside the loop or a bit of the character just outside it
    const ink=new Uint8Array(W*H);for(let i=0;i<W*H;i++)if(reg[i]&&inkA[i])ink[i]=1;
    // lines that run far out of the loop (the ground, a table, the sky line) stay on the page
    {let inkN=0;for(let i=0;i<W*H;i++)inkN+=ink[i];
      while(q2.length){const [li,cr,cg,cb]=q2.pop(),x=li%W,y=(li/W)|0;
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=W||Y>=H)continue;const lj=Y*W+X;if(!ink[lj]||away[lj])continue;
          const r=G2(lj)*4;if(Math.max(Math.abs(src[r]-cr),Math.abs(src[r+1]-cg),Math.abs(src[r+2]-cb))<70){away[lj]=1;q2.push([lj,cr,cg,cb])}}}
      let n=0;for(let i=0;i<W*H;i++)n+=away[i]&&ink[i];
      if(inkN-n>Math.max(40,inkN*.05))for(let i=0;i<W*H;i++)if(away[i])ink[i]=0}
    // close tiny gaps in the outline (2px) so the inside of a face moves with it
    const cl=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!ink[y*W+x])continue;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H)cl[Y*W+X]=1}}
    // paper reachable from outside the loop stays on the page; what's enclosed by the lines moves
    const seen=new Uint8Array(W*H),q=new Int32Array(W*H);let qh=0,qt=0;
    const seed=(x,y)=>{const i=y*W+x;if(seen[i]||cl[i])return;seen[i]=1;q[qt++]=i};
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(x==0||y==0||x==W-1||y==H-1||!reg[y*W+x])seed(x,y)}
    while(qh<qt){const i=q[qh++],x=i%W,y=(i/W)|0;if(x>0)seed(x-1,y);if(x<W-1)seed(x+1,y);if(y>0)seed(x,y-1);if(y<H-1)seed(x,y+1)}
    // body = the lines, plus paper fully enclosed by them (like the inside of a face)
    const body=new Uint8Array(W*H);let cnt=0;for(let i=0;i<W*H;i++){if(reg[i]&&(ink[i]||!seen[i])){body[i]=1;cnt++}}
    if(cnt<30)continue;
    // grow 1px for soft edges
    const grown=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!body[y*W+x])continue;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H)grown[Y*W+X]=1}}
    // sprite
    let sx0=W,sy0=H,sx1=-1,sy1=-1;for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(grown[y*W+x]){if(x<sx0)sx0=x;if(x>sx1)sx1=x;if(y<sy0)sy0=y;if(y>sy1)sy1=y}
    const sw=sx1-sx0+1,sh=sy1-sy0+1,sc=document.createElement('canvas');sc.width=sw;sc.height=sh;const sg=sc.getContext('2d'),sd=sg.createImageData(sw,sh);
    for(let y=0;y<sh;y++)for(let x=0;x<sw;x++){const li=(y+sy0)*W+x+sx0;if(!grown[li])continue;const p=at(x+sx0+x0,y+sy0+y0),o=(y*sw+x)*4;
      sd.data[o]=src[p];sd.data[o+1]=src[p+1];sd.data[o+2]=src[p+2];sd.data[o+3]=body[li]?255:150}
    sg.putImageData(sd,0,0);
    // fill the paper behind it: onion-peel from the edges, then soften
    const hole=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!grown[y*W+x])continue;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H)hole[Y*W+X]=1}}
    for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x==0||y==0||x==W-1||y==H-1)hole[y*W+x]=0;
    let front=[];for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=y*W+x;if(hole[i]&&(!hole[i-1]||!hole[i+1]||!hole[i-W]||!hole[i+W]))front.push(i)}
    while(front.length){const done=[];for(const i of front){if(!hole[i])continue;let r=0,g=0,b=0,n=0;const x=i%W,y=(i/W)|0;
        for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const j=(y+dy)*W+x+dx;if(hole[j])continue;const p=at(x+dx+x0,y+dy+y0);r+=D[p];g+=D[p+1];b+=D[p+2];n++}
        if(n){const p=at(x+x0,y+y0);D[p]=r/n;D[p+1]=g/n;D[p+2]=b/n;done.push(i)}}
      if(!done.length)break;for(const i of done)hole[i]=2;
      const nx=new Set();for(const i of done){hole[i]=0;const x=i%W,y=(i/W)|0;for(const j of [i-1,i+1,i-W,i+W]){const X=j%W,Y=(j/W)|0;if(X>0&&Y>0&&X<W-1&&Y<H-1&&hole[j]===1)nx.add(j)}}
      front=[...nx]}
    for(let pass=0;pass<3;pass++)for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(!grown[y*W+x])continue;const p=at(x+x0,y+y0);
      for(let c=0;c<3;c++)D[p+c]=(D[at(x+x0-1,y+y0)+c]+D[at(x+x0+1,y+y0)+c]+D[at(x+x0,y+y0-1)+c]+D[at(x+x0,y+y0+1)+c])/4}
    sp.push({c:sc,x:x0+sx0,y:y0+sy0,w:sw,h:sh,m:mv.m||'hop'})}
  bg.putImageData(id,0,0);
  const pc=document.createElement('canvas');pc.width=pc.height=N;
  return MVC[k]={sig,N,bg:bc,sp,pc}}

/* ---------- moves: u = seconds since the move started ---------- */
function movePose(m,u,w,h,N){let x=0,y=0,r=0,sx=1,sy=1,piv='foot';const T=Math.PI;
  if(u<0)return{x,y,r,sx,sy,piv};
  if(m=='hop'){const s=Math.abs(Math.sin(u*T/.55));y=-s*h*.16;sy=1-.07*Math.max(0,.3-s)/.3;sx=2-sy}
  else if(m=='jump'){const p=(u%1.5)/1.5;if(p<.55){const s=Math.sin(p/.55*T);y=-s*h*.42;r=.1*Math.sin(p/.55*2*T)}else{const q=(p-.55)/.45;sy=1-.1*Math.sin(Math.min(1,q*3)*T);sx=2-sy}}
  else if(m=='sway'){r=.15*Math.sin(u*3)}
  else if(m=='dance'){r=.2*Math.sin(u*5);y=-Math.abs(Math.sin(u*5))*h*.1;sx=1+.05*Math.sin(u*10)}
  else if(m=='walk'){x=Math.sin(u*.7)*Math.min(N*.14,w*1.2);y=-Math.abs(Math.sin(u*6))*h*.06;r=.07*Math.sin(u*6);sx=Math.cos(u*.7)>=0?1:-1}
  else if(m=='fly'){x=Math.sin(u*.9)*Math.min(N*.16,w*1.5);y=-h*.12-Math.sin(u*1.8)*h*.18-Math.min(1,u/.6)*h*.05;r=.1*Math.cos(u*.9);piv='mid'}
  else if(m=='float'){y=Math.sin(u*2)*h*.09-h*.04*Math.min(1,u);x=Math.sin(u*1.1)*w*.06;r=.05*Math.sin(u*1.3);piv='mid'}
  else if(m=='shiver'){x=Math.sin(u*43)*Math.max(2,w*.025);r=.025*Math.sin(u*31);sy=1-.03*Math.min(1,u/.5)}
  else if(m=='grow'){const s=1+.13*Math.sin(u*3.4);sx=s;sy=s;piv='mid'}
  else if(m=='spin'){r=u*2.6;piv='mid'}
  return{x,y,r,sx,sy,piv}}
function drawMover(g,s,u,sc){const P=movePose(s.m,u,s.w,s.h,sc);const px=s.x+s.w/2,py=P.piv=='mid'?s.y+s.h/2:s.y+s.h;
  g.save();g.translate(px+P.x,py+P.y);g.rotate(P.r);g.scale(P.sx,P.sy);g.drawImage(s.c,-s.w/2,P.piv=='mid'?-s.h/2:-s.h);g.restore()}
/* text lines for the read-along, without the moving characters (a drawing is not a line of words) */
function mvNotLines(k,L){const C=MVC[k];if(!C||!C.sp.length)return L;const N=C.N;
  return L.filter(b=>!C.sp.some(s=>{const ox=Math.min(b.x1*N,s.x+s.w)-Math.max(b.x0*N,s.x),oy=Math.min(b.y1*N,s.y+s.h)-Math.max(b.y0*N,s.y);
    return ox>0&&oy>0&&ox*oy>.4*Math.max(1,(b.x1-b.x0)*(b.y1-b.y0)*N*N)}))}
/* the page at time t (seconds since its movers start); returns the original image when nothing moves */
function pageAt(k,img,t){const C=mvCut(k,img);if(!C||!C.sp.length)return img;const g=C.pc.getContext('2d');g.drawImage(C.bg,0,0);
  C.sp.forEach((s,i)=>drawMover(g,s,t-i*.35,C.N));return C.pc}

/* ---------- the "Make characters move" screen ---------- */
let MS=null,MV_LAST=0;
function openMove(i){const P=recPages();if(!P.length){toast('Scan some pages first.');return}
  if(RS)closeRec();
  MS={i:i||0,sel:mvOf(P[i||0]).length?0:-1,pts:null,t0:performance.now(),raf:0,img:null,cv:null};mvLoad();drawMove()}
function mvLoad(){const k=recPages()[MS.i];MS.img=null;loadImg(S.pages[k]).then(im=>{if(MS&&recPages()[MS.i]===k){MS.img=im}}).catch(()=>{})}
function closeMove(){if(!MS)return;MV_LAST=MS.i;cancelAnimationFrame(MS.raf);MS=null;layer.querySelector('.mvsheet')?.remove();document.body.style.overflow='';if(S.screen=='read')render(false)}
function drawMove(){
  let el=layer.querySelector('.mvsheet');
  if(!el){el=document.createElement('div');el.className='scan mvsheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Make characters move');layer.appendChild(el)}
  document.body.style.overflow='hidden';
  const P=recPages(),k=P[MS.i],L=mvOf(k),sel=L[MS.sel],keep=el.querySelector('.recbody')?.scrollTop||0;
  el.innerHTML=`<div class="scan-head"><div style="min-width:0;flex:1"><span class="label" style="color:var(--muted)">Make characters move</span><h2>${esc(titleText())}</h2></div><button class="closebtn" data-act="mvclose" aria-label="Close">${I('x')}</button></div>
  <div class="recbody">
    <div class="mvpage"><canvas id="mvCanvas" width="640" height="640" aria-label="Page ${MS.i+1}. Draw a loop around a character to make it move."></canvas></div>
    <p class="recwho">Page ${MS.i+1} of ${P.length} · ${esc(NAME[k]||'')}</p>
    <div class="recdots" aria-hidden="true">${P.map((x,j)=>`<span class="${mvOf(x).length?'on':''}${j==MS.i?' cur':''}"></span>`).join('')}</div>
    <div class="recctl" style="gap:14px">
      <button class="navarrow" data-act="mvgo" data-d="-1" aria-label="Previous page" ${MS.i==0?'disabled':''}>${I('left')}</button>
      <p class="rechint" style="flex:1;max-width:300px">${L.length>=MV_MAX?'This page has lots of moving characters! Tap ✕ to remove one.':sel?'Pick a move below, or tap ✕ to remove it. Draw another loop to add one more.':'Use your finger to draw a loop around a character.'}</p>
      <button class="navarrow" data-act="mvgo" data-d="1" aria-label="Next page" ${MS.i>=P.length-1?'disabled':''}>${I('right')}</button>
    </div>
    ${L.length?`<div class="mvchars" role="group" aria-label="Characters on this page">${L.map((c,j)=>`<span class="mvchipw"><button class="mvchip${j==MS.sel?' on':''}" data-act="mvsel" data-j="${j}" aria-pressed="${j==MS.sel}">${j+1}. ${MOVE_NAME[c.m]||''}</button><button class="mvx" data-act="mvdel" data-j="${j}" aria-label="Remove character ${j+1}">${I('x')}</button></span>`).join('')}</div>`:''}
    ${sel?`<div class="paper stack" style="gap:8px">
      <div style="display:flex;align-items:center;gap:8px;justify-content:space-between"><p style="margin:0;font-weight:700">How does character ${MS.sel+1} move?</p><button class="btn btn-ghost btn-sm" data-act="mvdel" style="flex:none">${I('x')} Remove</button></div>
      <div class="mvmoves">${MOVES.map(m=>`<button class="mvmove${sel.m==m[0]?' on':''}" data-act="mvset" data-m="${m[0]}" aria-pressed="${sel.m==m[0]}"><span aria-hidden="true">${m[1]}</span>${m[2]}</button>`).join('')}</div>
    </div>`:''}
    <div class="paper stack" style="gap:10px">
      <p style="margin:0;font-weight:700">${mvCount()} moving character${mvCount()==1?'':'s'} in your book</p>
      <button class="btn btn-gold" data-act="mvdone">${I('check')} Finished all pages</button>
      <p class="sub" style="margin:0">Use the arrows to go to the next page. Pages you skip stay still. Draw the loop loosely: only the drawing inside moves, the paper stays.</p>
    </div>
  </div>`;
  const rb=el.querySelector('.recbody');if(rb)rb.scrollTop=keep;
  MS.cv=el.querySelector('#mvCanvas');mvPointer(MS.cv);cancelAnimationFrame(MS.raf);MS.raf=requestAnimationFrame(mvTick)}
function mvTick(){if(!MS||!MS.cv)return;const cv=MS.cv,g=cv.getContext('2d'),S2=cv.width,k=recPages()[MS.i];
  g.fillStyle='#fff';g.fillRect(0,0,S2,S2);
  if(MS.img){const t=(performance.now()-MS.t0)/1000-.3;let pg=MS.img;try{pg=pageAt(k,MS.img,t)}catch(e){console.warn(e)}g.drawImage(pg,0,0,S2,S2)}
  else{g.fillStyle='#8890b5';g.font='22px sans-serif';g.textAlign='center';g.fillText('Loading...',S2/2,S2/2)}
  const L=mvOf(k);g.save();g.lineJoin=g.lineCap='round';
  if(!MS.pts&&L[MS.sel]){const p=L[MS.sel].pts;g.setLineDash([10,9]);g.lineWidth=3;g.strokeStyle='rgba(255,201,60,.9)';g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0]*S2,q[1]*S2):g.moveTo(q[0]*S2,q[1]*S2));g.closePath();g.stroke()}
  if(MS.pts&&MS.pts.length>1){g.setLineDash([]);g.lineWidth=7;g.strokeStyle='rgba(255,90,95,.85)';g.beginPath();MS.pts.forEach((q,i)=>i?g.lineTo(q[0]*S2,q[1]*S2):g.moveTo(q[0]*S2,q[1]*S2));g.stroke()}
  g.restore();MS.raf=requestAnimationFrame(mvTick)}
function mvPointer(cv){
  const pos=e=>{const r=cv.getBoundingClientRect();return[Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))]};
  cv.addEventListener('pointerdown',e=>{if(!MS)return;const k=recPages()[MS.i];if(mvOf(k).length>=MV_MAX){toast('This page already has '+MV_MAX+' moving characters.');return}
    e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(_){}MS.pts=[pos(e)]});
  cv.addEventListener('pointermove',e=>{if(!MS||!MS.pts)return;e.preventDefault();const p=pos(e),l=MS.pts[MS.pts.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>.006)MS.pts.push(p)});
  const end=e=>{if(!MS||!MS.pts)return;const pts=MS.pts;MS.pts=null;
    let a=0;for(let i=0;i<pts.length;i++){const p=pts[i],q=pts[(i+1)%pts.length];a+=p[0]*q[1]-q[0]*p[1]}a=Math.abs(a)/2;
    // a tap selects the character under the finger
    if(pts.length<6||a<.0015){const p=pts[0],k=recPages()[MS.i],L=mvOf(k);for(let j=L.length-1;j>=0;j--)if(inPoly(p,L[j].pts)){MS.sel=j;drawMove();return}
      if(pts.length>=6)toast('Draw a bigger loop around the character.');return}
    const k=recPages()[MS.i],L=mvOf(k).slice(),r=v=>Math.round(v*1000)/1000;
    L.push({pts:pts.map(p=>[r(p[0]),r(p[1])]),m:MOVES[L.length%MOVES.length][0]});
    mvSave(k,L);MS.sel=L.length-1;MS.t0=performance.now();
    if(MS.img){const C=mvCut(k,MS.img);if(C&&C.sp.length<L.length){L.pop();mvSave(k,L);MS.sel=L.length-1;toast('Nothing to move there. Draw the loop around the drawing.')}}
    drawMove()};
  cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end)}
function inPoly(p,pts){let c=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const a=pts[i],b=pts[j];if((a[1]>p[1])!=(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
  if(act=='mvopen')openMove(Math.min(MV_LAST,Math.max(0,recPages().length-1)));
  if(!MS)return;const k=recPages()[MS.i],L=mvOf(k).slice();
  if(act=='mvclose')closeMove();
  if(act=='mvdone'){closeMove();if(recPages().length)openRec()}
  if(act=='mvgo'){MS.i=Math.max(0,Math.min(recPages().length-1,MS.i+ +a.dataset.d));MS.sel=mvOf(recPages()[MS.i]).length?0:-1;MS.t0=performance.now();mvLoad();drawMove()}
  if(act=='mvsel'){MS.sel=+a.dataset.j;drawMove()}
  if(act=='mvset'&&L[MS.sel]){L[MS.sel]=Object.assign({},L[MS.sel],{m:a.dataset.m});mvSave(k,L);MS.t0=performance.now();drawMove()}
  if(act=='mvdel'&&a.dataset.j!=null)MS.sel=+a.dataset.j;
  if(act=='mvdel'&&L[MS.sel]){L.splice(MS.sel,1);mvSave(k,L);MS.sel=L.length?Math.min(MS.sel,L.length-1):-1;drawMove()}});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&MS)closeMove()});
