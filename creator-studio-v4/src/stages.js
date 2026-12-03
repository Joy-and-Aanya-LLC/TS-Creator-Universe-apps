/* the last 3 seconds of the 50-second sample: where to watch the whole book */
function sampleCard(g,t,W,H){const a=Math.min(1,t/.6);g.save();g.globalAlpha=a*.92;const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#081A55');gr.addColorStop(1,'#12307F');g.fillStyle=gr;g.fillRect(0,0,W,H);g.globalAlpha=a;
  g.textAlign='center';g.fillStyle='#FFD86B';g.font='bold 64px "Baloo 2","Arial Rounded MT Bold",Arial,sans-serif';g.fillText('Watch the',W/2,H*.38);g.fillText('whole book!',W/2,H*.38+76);
  g.fillStyle='#fff';g.font='bold 40px "Baloo 2",Arial,sans-serif';g.fillText('⭐ Tiny Star Creator Universe ⭐',W/2,H*.38+170);
  g.fillStyle='#DCE4FF';g.font='34px "Baloo 2",Arial,sans-serif';const tt=titleText();g.fillText(tt.length>34?tt.slice(0,32)+'…':tt,W/2,H*.38+230);g.restore()}
/* ========== Version 4: three steps — Paper Book, Audio Book, Animation ========== */
let AB=null; // the audiobook made on this screen: {blob,url,drive}
function stepHead(n,title,sub){return `<div style="text-align:center"><p class="steptag">Step ${n} of 4</p><h1 class="logo-word" style="font-size:34px;line-height:1.1">${esc(title)}</h1><p style="color:var(--sky);margin:6px 0 0">${sub}</p></div>`}
function coverThumb(){const k=recPages()[0];return k&&S.pages[k]?`<div class="stepcover"><img src="${S.pages[k]}" alt="Front cover of ${esc(titleText())}"></div>`:''}
function audio(){
  const P=recPages(),n=recCount();
  return header('Audio Book')+`<div class="stack" style="align-items:center">
  ${stepHead(3,'Audio Book',`Read each page of <b>${esc(titleText())}</b> out loud.`)}
  ${coverThumb()}
  <div class="paper stack" style="gap:10px;width:100%">
    <p style="margin:0;font-weight:700">${n} of ${P.length} pages read</p>
    <div class="recdots" aria-hidden="true" style="justify-content:flex-start">${P.map(x=>`<span class="${recOf(x)?'on':''}"></span>`).join('')}</div>
    <button class="btn btn-green" data-act="rec" ${P.length?'':'disabled'}>${I('mic')} ${n?'Keep reading aloud':'Start reading aloud'}</button>
  </div>
  <div class="paper stack" style="gap:10px;width:100%">
    <p style="margin:0;font-weight:700">My audiobook</p>
    ${AB&&AB.url?`<audio controls src="${AB.url}" style="width:100%"></audio>
      <button class="btn btn-white" data-act="absave">${I('download')} Save audiobook to my device</button>
      <button class="btn btn-gold" data-act="absend" ${AB.drive&&AB.drive!='err'?'disabled':''}>${I('upload')} Publish my audiobook</button>
      <p class="sub" id="abDrive" style="margin:0">${abLine(AB.drive)}</p>
      <button class="btn btn-ghost btn-sm" data-act="abmake">${AB.n!=n?'You read more pages. ':''}Make it again</button>`
    :`<button class="btn btn-gold" data-act="abmake" ${n?'':'disabled'}>${I('play')} Make my audiobook</button>
      <p class="sub" style="margin:0">${n?'Puts all your recorded pages together, in order.':'Read at least one page first.'}</p>`}
  </div>
  <button class="btn btn-white" data-go="anim">Next: Animation ${I('right')}</button>
  </div>`}
function abLine(st){if(!st)return 'Publishing sends the full audiobook to Tiny Star.';if(st=='ok')return `${I('check')} Sent to Tiny Star!`;if(st=='err')return 'Could not send it. Tap Publish to try again.';if(st=='big')return 'This audiobook is too long to send. Save it to your device instead.';
  const p=String(st).split(':')[1];return `Sending your audiobook to Tiny Star${p?` (${p}%)`:''}... Please keep this page open.`}
function anim(){
  const n=mvCount(),r=recCount();
  return header('Animation')+`<div class="stack" style="align-items:center">
  ${stepHead(4,'Animation',`Make the characters in <b>${esc(titleText())}</b> move.`)}
  ${coverThumb()}
  <div class="paper stack" style="gap:10px;width:100%">
    <p style="margin:0;font-weight:700">1. Choose the moving characters</p>
    <p class="sub" style="margin:0">On each page, draw a loop around a character and pick how it moves. ${n?`<b>${n} moving character${n==1?'':'s'}</b> so far.`:''}</p>
    <button class="btn btn-white" data-act="mvopen" ${count()?'':'disabled'}>✨ ${n?'Change moving characters':'Make characters move'}</button>
  </div>
  <div class="paper stack" style="gap:10px;width:100%">
    <p style="margin:0;font-weight:700">2. Make the animation book</p>
    <p class="sub" style="margin:0">${r?`Uses your voice from the Audio Book (${r} page${r==1?'':'s'} read).`:'Tip: read your book aloud in Step 3 first, so the animation book has your voice.'}</p>
    <button class="btn btn-gold" data-act="animmake" ${count()?'':'disabled'}>${I('film')} Make my animation book</button>
    ${ANIM&&ANIM.video?`<button class="btn btn-white" data-act="animwatch">${I('play')} Watch my animation book</button>
    <button class="btn btn-white" data-act="animsavebook" style="white-space:nowrap">${I('download')} Save animation book to my device</button>
    ${ANIM.sample?`<p style="margin:6px 0 0;font-weight:700">50-second sample for the Tiny Star channel</p>
    <div class="row" style="gap:8px"><button class="btn btn-white btn-sm" style="flex:1" data-act="smpwatch">${I('play')} Watch sample</button><button class="btn btn-white btn-sm" style="flex:1" data-act="smpsave">${I('download')} Save sample</button></div>`:'<p class="sub" style="margin:0">Your book is under 50 seconds, so the whole book is the sample.</p>'}`:''}
  </div>
  ${ANIM&&ANIM.video?shareRow():''}
  </div>`}
async function makeAudiobook(){
  const P=recPages().filter(k=>recOf(k));if(!P.length){toast('Read at least one page first.');return}
  const btn=document.querySelector('[data-act=abmake]');if(btn){btn.disabled=true;btn.innerHTML='Putting your pages together...'}
  try{const AC=window.AudioContext||window.webkitAudioContext,ctx=new AC();const bufs=await decodeAll(ctx,P);ctx.close&&ctx.close();
    const list=P.map(k=>bufs[k]).filter(Boolean);if(!list.length)throw new Error('none');
    const sr=24000,GAP=.8,lead=.3,total=lead+list.reduce((a,b)=>a+b.duration+GAP,0);
    const OAC=window.OfflineAudioContext||window.webkitOfflineAudioContext,oc=new OAC(1,Math.ceil(total*sr),sr);
    let t=lead;for(const b of list){const s=oc.createBufferSource();s.buffer=b;s.connect(oc.destination);s.start(t);t+=b.duration+GAP}
    const out=await new Promise((res,rej)=>{const p=oc.startRendering();if(p&&p.then)p.then(res,rej);else oc.oncomplete=e=>res(e.renderedBuffer)});
    const blob=wavOf(out.getChannelData(0),sr);
    if(AB&&AB.url)URL.revokeObjectURL(AB.url);AB={blob,url:URL.createObjectURL(blob),drive:'',n:recCount()}}
  catch(e){console.warn(e);toast('Could not make the audiobook on this phone. Try again.')}
  if(S.screen=='audio')render(false)}
function wavOf(d,sr){const n=d.length,buf=new ArrayBuffer(44+n*2),v=new DataView(buf),w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,sr,true);v.setUint32(28,sr*2,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  for(let i=0;i<n;i++){const x=Math.max(-1,Math.min(1,d[i]));v.setInt16(44+i*2,x<0?x*32768:x*32767,true)}
  return new Blob([buf],{type:'audio/wav'})}
async function sendAudiobook(){if(!AB||!AB.blob)return;const set=st=>{AB.drive=st;const el=document.getElementById('abDrive');if(el)el.innerHTML=abLine(st);const b=document.querySelector('[data-act=absend]');if(b)b.disabled=st!='err'};
  set('sending');
  try{const A=(kdpField('author')||((S.name||'')+' '+(S.last||'')).trim()||'Young author').replace(/[\\/]/g,'-').trim();
    const b=AB.blob;if(b.size>40*1024*1024){set('big');return}
    const folder=await gsTry('tsStart',{author:A,town:S.city||'',school:S.school||''});
    const b64=await blobB64(b),PIECE=4*1024*1024,name=`${fileBase()} - audiobook.wav`;
    if(b64.length<=PIECE)await gsTry('tsSaveFile',folder.id,name,b.type,b64);
    else{const n=Math.ceil(b64.length/PIECE),id=Date.now().toString(36)+Math.random().toString(36).slice(2,8)+'-w';
      for(let i=0;i<n;i++){set('sending:'+Math.round(100*i/n));await gsTry('tsSavePiece',id,i,b64.slice(i*PIECE,(i+1)*PIECE))}
      await gsTry('tsFinishFile',folder.id,id,n,name,b.type)}
    try{await gsTry('tsLog',{author:A,title:titleText(),teacher:'',age:(S.kdp&&S.kdp.age)||S.age||'',city:S.city||'',school:S.school||'',state:S.state||'',isbn:'',saved:'Audiobook',failed:'',folderUrl:folder.url,sheetUrl:''})}catch(_){}
    set('ok')}
  catch(e){console.warn(e);set('err')}}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
  if(act=='abmake')makeAudiobook();
  if(act=='smpsave'&&ANIM&&ANIM.sample)saveBlob(ANIM.sample,animName('animation sample (50s)',ANIM.sample));
  if(act=='smpwatch'&&ANIM&&ANIM.sample){const u=URL.createObjectURL(ANIM.sample),el=document.createElement('div');el.className='scan smpsheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','50-second sample');
    el.innerHTML=`<div class="scan-head"><div style="flex:1"><span class="label" style="color:var(--muted)">50-second sample</span><h2>${esc(titleText())}</h2></div><button class="closebtn" data-act="smpclose" aria-label="Close">${I('x')}</button></div><div class="recbody"><video class="animvid" src="${u}" controls autoplay playsinline></video></div>`;el.dataset.url=u;layer.appendChild(el);document.body.style.overflow='hidden'}
  if(act=='smpclose'){const el=layer.querySelector('.smpsheet');if(el){URL.revokeObjectURL(el.dataset.url);el.remove();document.body.style.overflow=''}}
  if(act=='absave'&&AB&&AB.blob)saveBlob(AB.blob,`${fileBase()} - audiobook.wav`);
  if(act=='absend')sendAudiobook();
  if(act=='recdone'){closeRec();if(S.screen!='audio')go('audio')}});

/* ========== "About me" at the end: shown the first time a child publishes or saves ========== */
const FAVS=[['🎨','Drawing'],['🐶','Animals'],['⚽','Sports'],['🎵','Music'],['📚','Reading'],['🎮','Games'],['🚀','Space'],['💃','Dancing'],['🍕','Food'],['🦖','Dinosaurs'],['🌳','Nature'],['🧸','Toys']];
let ABOUT=null;
function aboutMe(then){ABOUT={then,first:S.name||'',last:S.last||'',title:S.title||'',age:S.age||'',fav:S.fav||'',town:S.city||'',school:S.school||''};drawAbout()}
function drawAbout(){let el=layer.querySelector('.aboutsheet');if(!el){el=document.createElement('div');el.className='scan aboutsheet';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','About me');layer.appendChild(el);document.body.style.overflow='hidden'}
  const A=ABOUT,ch=(grp,val,label,cur)=>`<button type="button" data-about="${grp}" data-v="${esc(val)}" aria-pressed="${String(cur)===String(val)}">${label}</button>`;
  const towns=[...TOWNS,'Other'],schools=A.town&&A.town!=='Other'?[...(SCHOOLS[A.town]||[]),'Other']:A.town?['Other']:[];
  el.innerHTML=`<div class="scan-head"><div style="flex:1"><span class="label" style="color:var(--muted)">Almost done!</span><h2>About me</h2></div><button class="closebtn" data-act="aboutclose" aria-label="Close">${I('x')}</button></div>
  <div class="about">
    <div class="two2"><div><h3><label for="abF">First name</label></h3><input id="abF" maxlength="20" autocomplete="off" value="${esc(A.first)}"></div><div><h3><label for="abL">Last name</label></h3><input id="abL" maxlength="30" autocomplete="off" value="${esc(A.last)}"></div></div>
    <div><h3><label for="abT">Book title</label></h3><input id="abT" maxlength="80" autocomplete="off" value="${esc(A.title)}" placeholder="My Book"></div>
    <div><h3>How old am I?</h3><div class="chips age" role="group" aria-label="Age">${[5,6,7,8,9,10,11,12].map(n=>ch('age',n,n,A.age)).join('')}</div></div>
    <div><h3>My favourite thing</h3><div class="chips" role="group" aria-label="Favourite thing">${FAVS.map(([e,t])=>ch('fav',t,`<span aria-hidden="true">${e}</span>${t}`,A.fav)).join('')}</div></div>
    <div><h3>My town</h3><div class="chips" role="group" aria-label="Town">${towns.map(t=>ch('town',t,esc(t),A.town)).join('')}</div></div>
    ${schools.length?`<div><h3>My school</h3><div class="chips" role="group" aria-label="School">${schools.map(t=>ch('school',t,esc(t),A.school)).join('')}</div></div>`:''}
    <button class="btn btn-gold" data-act="aboutdone">${I('check')} Done</button>
  </div>`}
function aboutKeepTyping(){const g=id=>(document.getElementById(id)||{}).value;if(!ABOUT)return;ABOUT.first=g('abF')??ABOUT.first;ABOUT.last=g('abL')??ABOUT.last;ABOUT.title=g('abT')??ABOUT.title}
function closeAbout(){const el=layer.querySelector('.aboutsheet');if(el)el.remove();document.body.style.overflow='';ABOUT=null}
document.addEventListener('click',e=>{const c=e.target.closest('[data-about]');if(c&&ABOUT){aboutKeepTyping();const g=c.dataset.about,v=c.dataset.v;
    if(g==='age')ABOUT.age=v;if(g==='fav')ABOUT.fav=v;if(g==='school')ABOUT.school=v;if(g==='town'&&ABOUT.town!==v){ABOUT.town=v;ABOUT.school=SCHOOLS[v]&&SCHOOLS[v].length===1?SCHOOLS[v][0]:''}
    const y=layer.querySelector('.aboutsheet .about')?.scrollTop||0;drawAbout();const ab=layer.querySelector('.aboutsheet .about');if(ab)ab.scrollTop=y;return}
  const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
  if(act==='aboutclose'){closeAbout();return}
  if(act==='aboutdone'){aboutKeepTyping();const A=ABOUT,f=(A.first||'').trim(),l=(A.last||'').trim();
    const miss=!f?['first name','abF']:!l?['last name','abL']:!A.age?['age']:!A.fav?['favourite thing']:!A.town?['town']:!A.school?['school']:null;
    if(miss){toast((miss[1]?'Please type your ':'Please choose your ')+miss[0]);if(miss[1])document.getElementById(miss[1])?.focus();return}
    S.name=f.split(/\s+/)[0].slice(0,20);S.last=l.slice(0,30);S.age=String(A.age);S.title=(A.title||'').trim().slice(0,80)||S.title||'';S.fav=A.fav;S.city=A.town;S.school=A.school;S.state='MA';S.country='USA';
    S.kdp=S.kdp||{};const full=(S.name+' '+S.last).trim();if(!S.kdp.author||S.kdp.author==S.kdp._autoAuthor){S.kdp.author=full;S.kdp._autoAuthor=full}S.kdp.age=S.age;put('kdp',S.kdp);
    saveMeta();saveBookEntry();put('@cur',BID);const then=A.then;closeAbout();render(false);
    if(then){const b=document.querySelector(`[data-act="${then}"]`);if(b&&!b.disabled)b.click()}}},false);
/* publishing and saving need the author's name: ask "About me" first, once */
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a||S.name)return;const act=a.dataset.act;
  if(['publish','pdf','absend','absave','animmake','animresend','kdp'].includes(act)){e.preventDefault();e.stopImmediatePropagation();aboutMe(act)}},true);
