import sys
s=open('orig.html',encoding='utf-8').read()
mod=open('module.js',encoding='utf-8').read()
def mrep(o,n):
    global mod
    c=mod.count(o)
    if c!=1: sys.exit(f'MOD COUNT {c}: {o[:80]}')
    mod=mod.replace(o,n)
# v4: moving characters in the animation book
mrep("const imgs={};for(const k of P){try{imgs[k]=await loadImg(S.pages[k])}catch(_){}}",
     "const imgs={};for(const k of P){try{imgs[k]=await loadImg(S.pages[k])}catch(_){}}\n  for(const k of P){try{mvCut(k,imgs[k])}catch(e){console.warn(e)}}")
mrep("if(imgs[s.k])drawCover(g,imgs[s.k],0,0,AW,z,dir*.25,(i%3-1)*.2);",
     "if(imgs[s.k])drawCover(g,pageAt(s.k,imgs[s.k],loc-(i?TURN:.5)),0,0,AW,z,dir*.25,(i%3-1)*.2);")
mrep("drawCover(g,imgs[pv.k],0,0,AW,pz,","drawCover(g,pageAt(pv.k,imgs[pv.k],now-pv.start-(i>1?TURN:.5)),0,0,AW,pz,")
mrep('''      <button class="btn btn-gold" data-act="animmake" ${n&&!busy?'':'disabled'}>${I('film')} Make my animation book</button>
      <p class="sub" style="margin:0">Pages without a recording show for a few seconds with no voice. The animation book also makes an audiobook of your voice.</p>''',
     '''      <button class="btn btn-gold" data-act="recdone" ${busy?'disabled':''}>${I('check')} Done reading</button>''')
mrep("const L=imgs[k]?findLines(imgs[k]):[];","const L=imgs[k]?mvNotLines(k,findLines(imgs[k])):[];")
# 50-second sample made in the same pass as the full animation book
mrep("const dest=ctx.createMediaStreamDestination();const sw=swooshBuf(ctx);",
     "const dest=ctx.createMediaStreamDestination();const sw=swooshBuf(ctx);const mix=ctx.createGain();mix.connect(dest);const SAMPLE=50,doSample=TOTAL>SAMPLE+2;const dest2=ctx.createMediaStreamDestination();const sg=ctx.createGain();mix.connect(sg);sg.connect(dest2);")
mrep("src.connect(gn).connect(dest);src.start(t0+s.voice)","src.connect(gn).connect(mix);src.start(t0+s.voice)")
mrep("n.connect(gn).connect(dest);n.start(t0+s.start)","n.connect(gn).connect(mix);n.start(t0+s.start)")
mrep("const vDone=new Promise(r=>vr.onstop=r),aDone=ar?new Promise(r=>ar.onstop=r):Promise.resolve();",
     "const vDone=new Promise(r=>vr.onstop=r),aDone=ar?new Promise(r=>ar.onstop=r):Promise.resolve();\n  const cv2=document.createElement('canvas');cv2.width=VW;cv2.height=VH;const G2=cv2.getContext('2d');let sr=null,sDone=Promise.resolve(),sc=[],sampling=false;\n  if(doSample){try{const vs2=cv2.captureStream(30);sr=new MediaRecorder(new MediaStream([...vs2.getVideoTracks(),...dest2.stream.getAudioTracks()]),{mimeType:vmime,videoBitsPerSecond:2500000,audioBitsPerSecond:96000});sr.ondataavailable=e=>{if(e.data&&e.data.size)sc.push(e.data)};sDone=new Promise(r=>sr.onstop=()=>{vs2.getTracks().forEach(x=>x.stop());r()})}catch(_){sr=null}}")
mrep("vr.start(1000);if(ar)ar.start(1000);","vr.start(1000);if(ar)ar.start(1000);if(sr){G2.drawImage(cv,0,0);try{sr.start(1000);sampling=true}catch(_){sr=null}}")
mrep("const t0=ctx.currentTime+.15;","const t0=ctx.currentTime+.15;if(sr){sg.gain.setValueAtTime(1,t0+SAMPLE-4);sg.gain.linearRampToValueAtTime(0,t0+SAMPLE-1)}")
mrep("      if(AN){const p=Math.min(99,Math.round(100*now/TOTAL));","      if(sampling){G2.drawImage(cv,0,0);if(now>=SAMPLE-3)sampleCard(G2,now-(SAMPLE-3),VW,VH);if(now>=SAMPLE){sampling=false;try{sr.stop()}catch(_){}}}\n      if(AN){const p=Math.min(99,Math.round(100*now/TOTAL));")
mrep("if(!AN){try{vr.stop();ar&&ar.stop()}catch(_){}ctx.close();return}","if(!AN){try{vr.stop();ar&&ar.stop();if(sampling)sr.stop()}catch(_){}ctx.close();return}")
mrep("vr.stop();if(ar)ar.stop();await Promise.all([vDone,aDone]);","vr.stop();if(ar)ar.stop();if(sampling){sampling=false;try{sr.stop()}catch(_){}}await Promise.all([vDone,aDone,sDone]);")
mrep("ANIM={video,audio};put('anim',{video,audio,at:Date.now()});","const sample=sr&&sc.length?new Blob(sc,{type:(sr.mimeType||vmime).split(';')[0]}):null;\n  ANIM={video,audio,sample};put('anim',{video,audio,sample,at:Date.now()});")
mrep("AN={stage:'done',video,audio,url:URL.createObjectURL(video),drive:isGS()?'sending':''};showAnim();\n  if(isGS())sendAnim(video,audio)}",
     "AN={stage:'done',video,audio,sample,url:URL.createObjectURL(video),drive:isGS()?'sending':''};showAnim();\n  if(isGS())sendAnim(video,audio,sample)}")
mrep("async function sendAnim(video,audio){","async function sendAnim(video,audio,sample){")
mrep("for(const [b,kind] of [[audio,'audiobook'],[video,'animation book']]){","for(const [b,kind] of [[audio,'audiobook'],[video,'animation book'],[sample,'animation sample (50s)']]){")
mrep("saved.push(kind=='audiobook'?'Audiobook':'Animation book')}","saved.push(kind=='audiobook'?'Audiobook':kind=='animation book'?'Animation book':'Animation sample (50s)')}")
mrep("sendAnim(AN.video,AN.audio)","sendAnim(AN.video,AN.audio,AN.sample)")
mrep("if(act=='animshare'){const v=(AN&&AN.video)||(ANIM&&ANIM.video);","if(act=='animshare'){const v=(AN&&(AN.sample||AN.video))||(ANIM&&(ANIM.sample||ANIM.video));")
mrep("async function shareAnim(b,to){if(!b)return;const so=SOCIAL[to]||{},name=animName('animation book',b)","async function shareAnim(b,to){if(!b)return;const so=SOCIAL[to]||{},name=animName((ANIM&&b===ANIM.sample)||(AN&&b===AN.sample)?'animation sample':'animation book',b)")
mrep('<p class="sharettl">Share my animation book</p>','<p class="sharettl">${(ANIM&&ANIM.sample)||(AN&&AN.sample)?"Share my 50-second sample":"Share my animation book"}</p>')
mod=mod+'\n'+open('motion.js',encoding='utf-8').read()+'\n'+open('stages.js',encoding='utf-8').read()
import base64
mod=mod+'\nconst COVER_IMG="data:image/jpeg;base64,'+base64.b64encode(open('cover.jpg','rb').read()).decode()+'";\n'+open('extra.js',encoding='utf-8').read()
exec(open('patch_mod.py',encoding='utf-8').read())
mod=mod.replace("if(AB&&AB.url)URL.revokeObjectURL(AB.url);AB={blob,url:URL.createObjectURL(blob),drive:'',n:recCount()}}","if(AB&&AB.url)URL.revokeObjectURL(AB.url);AB={blob,url:URL.createObjectURL(blob),drive:'',n:recCount()};if(S.screen=='audio')render(false);celebrate(2000);return}",1)
mod=mod.replace("Save audiobook to my device</button>\n      <button class=\"btn btn-gold\" data-act=\"absend\"","Save my audiobook to my device</button>\n      <button class=\"btn btn-gold\" data-act=\"absend\"",1)
mod=mod+'\nconst STAR_IMG="data:image/webp;base64,'+base64.b64encode(open('mini-star.webp','rb').read()).decode()+'",FLOWER_IMG="data:image/webp;base64,'+base64.b64encode(open('mini-flower.webp','rb').read()).decode()+'";\n'+open('steps2.js',encoding='utf-8').read()
def rep(o,n,cnt=1):
    global s
    c=s.count(o)
    if c!=cnt: sys.exit(f'COUNT {c}: {o[:80]}')
    s=s.replace(o,n)
# names
rep('<title>Tiny Star Book Scanner</title>','<title>Tiny Star Creator Studio v4</title>')
# icons
rep("const P={home:",
 "const P={mic:'<rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3\"/>',play:'<path d=\"M7 5l12 7-12 7z\"/>',film:'<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4\"/>',home:")
# CSS
css='''.mvpage{flex:none;width:min(100%,46vh);aspect-ratio:1;margin:0 auto;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.mvpage canvas{width:100%;height:100%;display:block;touch-action:none;cursor:crosshair}
.mvchars{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.steptag{margin:0 0 4px;font-size:13px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--gold)}
.stepcover{width:min(62%,240px);aspect-ratio:1;border-radius:10px;overflow:hidden;background:#fff;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.stepcover img{width:100%;height:100%;object-fit:cover;display:block}
.mvbtns{display:flex;gap:10px}.mvbtns .btn{flex:1;min-width:0;padding-left:8px;padding-right:8px;font-size:15px;gap:6px;white-space:nowrap}.mvbtns .btn svg{width:18px;height:18px;flex:none}
.btn-red{background:#e85d5d;color:#fff;box-shadow:0 4px 0 #b8403f}
.btn-red:hover{background:#f06a6a}
.mvchipw{display:inline-flex;align-items:stretch;border-radius:999px;overflow:hidden;background:rgba(255,255,255,.14)}
.mvx{border:0;background:rgba(255,255,255,.1);color:inherit;padding:0 10px;cursor:pointer;display:flex;align-items:center}
.mvx svg{width:16px;height:16px}
.mvchipw:has(.mvchip.on) .mvx{background:#e8b32e;color:#1b2559}
.mvchip{border:0;border-radius:0;padding:7px 10px 7px 12px;background:rgba(255,255,255,.14);color:inherit;font-weight:700;font-size:14px;cursor:pointer}
.mvchip.on{background:var(--gold);color:#1b2559}
.mvmoves{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}
.mvmove{border:2px solid transparent;border-radius:12px;padding:6px 2px;background:#fff;color:#1b2559;font-weight:700;font-size:12px;display:flex;flex-direction:column;align-items:center;gap:2px;cursor:pointer;box-shadow:0 3px 0 rgba(0,0,0,.18)}
.mvmove span{font-size:24px;line-height:1.1}
.mvmove.on{border-color:var(--gold);background:#fff6d6}
.mvchip:focus-visible,.mvmove:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
@media (max-width:380px){.mvmoves{grid-template-columns:repeat(5,1fr)}.mvmove{font-size:11px}}
.recbody{display:flex;flex-direction:column;gap:12px;max-width:520px;width:100%;margin:0 auto;overflow-y:auto;padding-bottom:12px}
.recpage{width:min(100%,46vh);aspect-ratio:1;margin:0 auto;background:#fff;border-radius:10px;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.45);border:4px solid transparent}
.recpage.live{border-color:#ff5a5f;box-shadow:0 0 0 6px rgba(255,90,95,.25),0 10px 30px rgba(0,0,0,.45)}
.recpage img{width:100%;height:100%;object-fit:contain;display:block}
.recwho{text-align:center;margin:0;font-weight:700}
.recok{color:var(--green);display:inline-flex;align-items:center;gap:4px}
.recdots{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}
.recdots span{width:10px;height:10px;border-radius:50%;background:rgba(255,255,255,.22)}
.recdots span.on{background:var(--green)}
.recdots span.cur{outline:2px solid var(--gold);outline-offset:2px}
.recctl{display:flex;align-items:center;justify-content:center;gap:22px}
.recbtn{width:84px;height:84px;border-radius:50%;background:#ff5a5f;color:#fff;display:grid;place-items:center;box-shadow:0 5px 0 #c9393e}
.recbtn .ico{width:38px;height:38px}
.recbtn{position:relative;cursor:pointer}
.recbtn input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.recbtn:focus-within{outline:3px solid var(--gold);outline-offset:4px}
.recbtn.stop{animation:recpulse 1.2s ease-in-out infinite}
.recbtn .sq{width:28px;height:28px;border-radius:6px;background:#fff}
@keyframes recpulse{50%{box-shadow:0 5px 0 #c9393e,0 0 0 14px rgba(255,90,95,.25)}}
@media (prefers-reduced-motion:reduce){.recbtn.stop{animation:none}}
.rechint{text-align:center;margin:0;color:var(--sky)}
.recerr{text-align:center;margin:0;color:#ffd0c9;font-weight:600}
.recfile{text-align:center;font-size:13px;color:var(--muted);cursor:pointer}
.recfile span{text-decoration:underline}
.recfile input{position:absolute;width:1px;height:1px;opacity:0}
.animstage canvas{height:min(52vh,160vw);width:auto;max-width:100%;aspect-ratio:9/16;display:block;margin:0 auto;border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.45)}
.anbar{height:14px;border-radius:999px;background:rgba(255,255,255,.18);overflow:hidden}
.anbar span{display:block;height:100%;background:var(--gold);transition:width .3s}
.sharebox{background:rgba(255,255,255,.08);border-radius:14px;padding:12px 10px 10px;text-align:center}
.sharettl{margin:0 0 8px;font-weight:700}
.sharerow{display:flex;justify-content:center;gap:10px}
.sharebtn{flex:1;max-width:110px;display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px 8px;border-radius:14px;background:#fff;color:#1b2559;font-weight:700;font-size:14px;border:0;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.25)}
.sharebtn svg{width:38px;height:38px}
.sharebtn:active{transform:translateY(2px);box-shadow:0 2px 0 rgba(0,0,0,.25)}
.sharebtn:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
.sharetip{margin:8px 0 0;font-size:13px;color:var(--muted)}
.paper .sharebox{background:rgba(13,24,86,.06)}
.paper .sharetip{color:#4a5070}
.animvid{height:min(52vh,160vw);width:auto;max-width:100%;aspect-ratio:9/16;display:block;margin:0 auto;border-radius:10px;background:#000}
.btn-ghost{background:transparent;color:var(--ink);box-shadow:none;text-decoration:underline}
'''
rep('.kdpbody{display:flex;',css+'.kdpbody{display:flex;')
# reader button
# Save Animation Book button under Save PDF; remove the note under the buttons
rep('''${I('download')} Save PDF to my device</button>`:''}''','''${I('download')} Save PDF to my device</button>`:''}
  <button class="btn btn-white" data-go="audio">Next: Audio Book ${I('right')}</button>''')
rep('''  <p class="note">Tiny Star adds the copyright page and ${BOOK.includes('b2')?'two blank pages':'a blank page'} so your book prints correctly.${count()<CH.length?' Pages not scanned yet show as gaps.':''}</p>
''','')
# load recordings + last animation per book
rep("Object.keys(all).forEach(k=>{if(k.startsWith('page:')&&",
    "S.rec={};ANIM=all.anim&&all.anim.video?all.anim:null;Object.keys(all).forEach(k=>{if(k.startsWith('rec:'))S.rec[k.slice(4)]=all[k];if(k.startsWith('page:')&&")
rep("S={screen:'home',name:'',title:'',pages:{},bp:0,extra:0};CLEANED={};rebuild();render();",
    "S={screen:'home',name:'',title:'',pages:{},bp:0,extra:0,rec:{}};ANIM=null;CLEANED={};rebuild();render();")

rep("""    <p class="sub">${I('lock')} The app shows only the first name. The full name goes on the book and the publishing sheet.</p>""","")
rep("['farm','Young author'],['penguin','Young author'],['girls','Young author']]","['farm','Classroom Chao'],['penguin','Sonya and Gigi'],['girls','The Little Girl in The Big Rock Scramble']]")
# append module at the end of the main app script
end="saveBookEntry(){const e={id:BID"
i=s.find(end); j=s.find('\n})();',i)
if i<0 or j<0: sys.exit('no end')
s=s[:j]+'\n'+mod+s[j:]
# storage for moving characters
rep("S.rec={};ANIM=all.anim","S.mv={};S.rec={};ANIM=all.anim")
rep("if(k.startsWith('rec:'))S.rec[k.slice(4)]=all[k];","if(k.startsWith('rec:'))S.rec[k.slice(4)]=all[k];if(k.startsWith('mv:'))S.mv[k.slice(3)]=all[k];")
rep("pages:{},bp:0,extra:0,rec:{}};ANIM=null;","pages:{},bp:0,extra:0,rec:{},mv:{}};ANIM=null;")
# three steps: Paper Book, Audio Book, Animation
rep("const NAV=[['home','Welcome','home'],['map','My Book','map'],['read','Publish','upload']];","const NAV=[['home','Welcome','home'],['map','Paper Book','book'],['audio','Audio Book','mic'],['anim','Animation','film']];")
rep(".tabbar .in{max-width:520px;margin:0 auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr))",".tabbar .in{max-width:520px;margin:0 auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr))")
rep("({home,map,read,books})[S.screen]()","({home,map,read,books,audio,anim})[S.screen]()")
rep("""${S.screen==n[0]?'aria-current="page"':''}""","""${(S.screen==='read'?'map':S.screen)==n[0]?'aria-current="page"':''}""")
rep("return header('Publish')+","return header('Paper Book')+")
# extra pages: up to 5, added right before the author page
rep("NAME.x1='Extra page 1';NAME.x2='Extra page 2';","NAME.x1='Extra page 1';NAME.x2='Extra page 2';NAME.x3='Extra page 3';NAME.x4='Extra page 4';NAME.x5='Extra page 5';")
rep("EXTRA=['x1','x2'].slice(0,Math.max(0,Math.min(2,S.extra|0)));","EXTRA=['x1','x2','x3','x4','x5'].slice(0,Math.max(0,Math.min(5,S.extra|0)));")
rep("if(act=='addx'){S.extra=Math.min(2,(S.extra|0)+1);","if(act=='addx'){if((S.extra|0)>=5){toast('A book can have up to 5 extra pages.');return}S.extra=Math.min(5,(S.extra|0)+1);")
rep("""${EXTRA.length<2?`<button class="btn btn-white btn-sm" data-act="addx">${I('plus')} My book has an extra page</button>`:''}""","""${EXTRA.length<5?`<button class="btn btn-white btn-sm" data-act="addx">${I('plus')} My book has an extra page</button>`:''}""")
rep("${EXTRA.length==1?'the extra page':'the 2 extra pages'}","${EXTRA.length==1?'the extra page':`the ${EXTRA.length} extra pages`}")
rep("""    <span class="cap">The end</span>${ORDER.slice(12).map(spread).join('')}
    <div class="row" style="justify-content:center;gap:8px">${EXTRA.length<2?`<button class="btn btn-white btn-sm" data-act="addx">${I('plus')} Add a page (like "The End")</button>`:''}${EXTRA.length?`<button class="btn btn-sm" style="color:#b3261e" data-act="delx">Remove ${NAME[EXTRA[EXTRA.length-1]].toLowerCase()}</button>`:''}</div>
    <p class="note" style="color:var(--ink-soft)">Extra pages go after the story, before the author page.</p>""",
"""    <span class="cap">The end</span><div class="xrow"><div class="row" style="justify-content:center;gap:8px">${EXTRA.length<5?`<button class="btn btn-white btn-sm" data-act="addx">${I('plus')} Add a page before the author page</button>`:''}${EXTRA.length?`<button class="btn btn-sm" style="color:#b3261e" data-act="delx">Remove ${NAME[EXTRA[EXTRA.length-1]].toLowerCase()}</button>`:''}</div><p class="note" style="color:var(--ink-soft);margin:6px 0 0">${EXTRA.length} of 5 extra pages${EXTRA.length>=5?' (the most a book can have)':' · new pages go before the author page'}</p></div>${ORDER.slice(12).map(spread).join('')}""")
# Paper Book step = the book map, with Publish right there
rep("""  return header('My Book')+`<div class="paper stack"><div><h2>${esc(titleText())}</h2>""","""  return header('Paper Book')+`<p class="steptag" style="text-align:center">Step 1 of 3 · Paper Book</p><div class="paper stack"><div><h2>${esc(titleText())}</h2>""")
rep("""    <div class="legend"><span><i class="sw" style="background:var(--green)"></i>Scanned</span><span><i class="sw" style="border:3px solid var(--green)"></i>Next</span><span><i class="sw" style="background:#fff;border:2px dashed #c9cde3"></i>To scan</span><span><i class="sw" style="background:var(--grey-page)"></i>Added by Tiny Star</span></div>
  </div></div>`}""","""    <div class="legend"><span><i class="sw" style="background:var(--green)"></i>Scanned</span><span><i class="sw" style="border:3px solid var(--green)"></i>Next</span><span><i class="sw" style="background:#fff;border:2px dashed #c9cde3"></i>To scan</span><span><i class="sw" style="background:var(--grey-page)"></i>Added by Tiny Star</span></div>
  </div></div>
  <div class="paper stack" style="gap:10px;margin-top:16px">
    <p style="margin:0;font-weight:700">${count()} of ${CH.length} pages scanned</p>
    <button class="btn btn-gold" data-act="publish" ${count()?'':'disabled'}>${I('upload')} Publish my paper book</button>
    <div class="row" style="gap:8px"><button class="btn btn-white btn-sm" style="flex:1" data-go="read" ${count()?'':'disabled'}>${I('book')} See my book</button>${DL?`<button class="btn btn-white btn-sm" style="flex:1" data-act="pdf" ${count()?'':'disabled'}>${I('download')} Save PDF</button>`:''}</div>
  </div>
  <button class="btn btn-white" data-go="audio" style="margin:16px auto 0;display:flex">Next: Audio Book ${I('right')}</button>`}""")

rep('''<div style="text-align:center"><h1 class="logo-word" style="font-size:34px;line-height:1.1">${esc(titleText())}</h1>''','''<div style="text-align:center"><p class="steptag">Step 1 of 3 · Paper Book</p><h1 class="logo-word" style="font-size:34px;line-height:1.1">${esc(titleText())}</h1>''')
rep("${I('book')} Read and publish my book","${I('upload')} Publish my paper book")
s=s.replace("S.screen=='read'","/^(read|audio|anim)$/.test(S.screen)")
# Dec 2026: app cover, favorite colour, WAIT/DONE screen while publishing
css2=""".appcover{position:fixed;inset:0;z-index:200;background:#001450 url("+COVER_SKY+") center/min(100vw,calc(100vh*.6462)) auto repeat;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:opacity .45s}
.appcover.out{opacity:0;pointer-events:none}
.appcover img,.appcover video{display:block;width:min(100vw,calc(100vh*.6462));height:auto;aspect-ratio:1008/1560;object-fit:cover;background:transparent;-webkit-mask-image:linear-gradient(to bottom,transparent,#000 7%,#000 93%,transparent),linear-gradient(to right,transparent,#000 7%,#000 93%,transparent);-webkit-mask-composite:source-in;mask-image:linear-gradient(to bottom,transparent,#000 7%,#000 93%,transparent),linear-gradient(to right,transparent,#000 7%,#000 93%,transparent);mask-composite:intersect}\n@supports (height:100dvh){.appcover img,.appcover video{width:min(100vw,calc(100dvh*.6462))}}
.covergo{position:absolute;left:50%;bottom:calc(22px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);border:0;border-radius:999px;padding:14px 34px;font:700 24px "Baloo 2",sans-serif;background:var(--gold);color:#1b2559;box-shadow:0 5px 0 var(--gold-deep),0 0 30px rgba(255,201,60,.6);display:flex;align-items:center;gap:8px;cursor:pointer;animation:coverpulse 1.6s ease-in-out infinite}
.covergo svg{width:24px;height:24px}
@keyframes coverpulse{50%{transform:translateX(-50%) scale(1.06)}}
.waitbox{position:fixed;inset:0;z-index:150;background:rgba(11,20,70,.88);display:flex;align-items:center;justify-content:center;padding:16px}
.waitcard{position:relative;width:min(100%,400px);background:var(--cream);color:#1b2559;border-radius:28px;border:8px solid #ff5a5f;padding:44px 20px 22px;text-align:center;box-shadow:0 18px 50px rgba(0,0,0,.5)}
.waitcard.done{border-color:#3cc46b}.waitcard.oops{border-color:var(--gold-deep)}
.waitbanner{position:absolute;left:50%;top:-30px;transform:translateX(-50%);background:#ff5a5f;color:#fff;font:800 40px/1 "Baloo 2",sans-serif;letter-spacing:.06em;padding:12px 30px 8px;border-radius:999px;box-shadow:0 5px 0 #c9393e;white-space:nowrap}
.done .waitbanner{background:#3cc46b;box-shadow:0 5px 0 #24924c}.oops .waitbanner{background:var(--gold-deep);box-shadow:0 5px 0 #c27a08}
.waithand{font-size:86px;line-height:1;margin:6px 0 4px}
.wait .waithand{animation:waithand 1.2s ease-in-out infinite}
@keyframes waithand{50%{transform:rotate(-12deg) scale(1.08)}}
.done .waithand{animation:waitpop .6s ease-out}
@keyframes waitpop{0%{transform:scale(.2)}70%{transform:scale(1.2)}100%{transform:scale(1)}}
.waitbig{font:800 30px/1.15 "Baloo 2",sans-serif;margin:6px 0 4px}
.waitsub{font-size:18px;margin:0 0 12px;color:#4a5070}
.waittrack{position:relative;height:40px;border-radius:999px;background:#ffe39a;margin:6px 4px 14px;overflow:hidden}
.waitrocket{position:absolute;top:2px;left:0;font-size:30px;animation:waitfly 3s linear infinite}
.waitstar{position:absolute;right:8px;top:3px;font-size:28px}
@keyframes waitfly{from{left:-10%}to{left:85%}}
.waitpill{display:inline-block;background:#6b3fd4;color:#ffd84a;font:700 18px "Baloo 2",sans-serif;border-radius:999px;padding:6px 18px;margin:0 0 10px}
.waitsmall{font-size:14px;color:#5a5f8a;margin:0;min-height:1.3em}
.waitok{width:100%;font-size:22px}
.backbtn{flex:none;width:44px;height:44px;border-radius:50%;border:0;background:#fff8e6;color:#1b2559;display:grid;place-items:center;cursor:pointer;box-shadow:0 3px 0 #e0a100,0 0 0 2px #ffd84d;margin-right:2px}
.backbtn svg{width:26px;height:26px}
.backbtn:active{transform:translateY(2px);box-shadow:0 1px 0 #e0a100,0 0 0 2px #ffd84d}
.loophint{display:inline-block;margin:0;padding:10px 16px;border-radius:16px;background:#ffd84d;border:3px solid #f59e0b;box-shadow:0 4px 0 #e08a00,0 0 18px rgba(255,201,60,.55);color:#1b2559;font:700 19px/1.35 "Baloo 2",sans-serif;text-align:center;animation:loopglow 1.5s ease-in-out infinite}
.loophint b{font-weight:800;color:#c2410c}
@keyframes loopglow{50%{transform:scale(1.04);box-shadow:0 4px 0 #e08a00,0 0 30px rgba(255,201,60,.9)}}
@media (prefers-reduced-motion:reduce){.wait .waithand,.waitrocket,.covergo,.loophint{animation:none}.waitrocket{left:40%}}
"""
css2=css2.replace('"+COVER_SKY+"','data:image/jpeg;base64,'+base64.b64encode(open('cover-sky.jpg','rb').read()).decode())
rep('.kdpbody{display:flex;',css2+'.kdpbody{display:flex;')
FAV_OPTS=[('Red','🔴'),('Orange','🟠'),('Yellow','🟡'),('Green','🟢'),('Blue','🔵'),('Purple','🟣'),('Pink','💗'),('Brown','🟤'),('Black','⚫'),('White','⚪'),('Gold','⭐'),('Rainbow','🌈')]
rep('<div class="field"><label for="fav">My most favorite thing <span class="sub">(anything!)</span></label><input id="fav" maxlength="80" autocomplete="off" placeholder="My dog Honey, pizza, drawing cats..." required></div>',
    '<div class="field"><label for="fav">My favorite color</label><select id="fav" required><option value="">Choose a color</option>'+''.join(f'<option value="{n}">{e} {n}</option>' for n,e in FAV_OPTS)+'</select></div>')
rep("${row('Most favorite thing',v(S.fav))}","${row('Favorite color',v(S.fav))}")
rep("['Most favorite thing',f(S.fav)]","['Favorite color',f(S.fav)]")
rep("[fav,'most favorite thing','fav']","[fav,'favorite color','fav']")
rep("if(miss){toast((['ct','sch'].includes(miss[2])","if(miss){toast((['ct','sch','fav'].includes(miss[2])")
i=s.index('async function gsSave(');j=s.index('function setDriveFolder',i);g=s[i:j]
def grep_(o,n):
    global g
    if g.count(o)!=1: sys.exit('GS COUNT '+o[:60])
    g=g.replace(o,n)
grep_("const set=m=>{","const set=m=>{waitMsg(m);")
grep_("if(KD){KD.busy='drive';KD.prog=set}","waitOpen();if(KD){KD.busy='drive';KD.prog=set}")
grep_("showNote(m,true);console.warn('Upload problems',failed)}","showNote(m,true);console.warn('Upload problems',failed);waitEnd(false)}")
grep_("is on its way to the Tiny Star publishing team.`,false)}}","is on its way to the Tiny Star publishing team.`,false);waitEnd(true)}}")
grep_("showNote(m,true);console.warn(e)}","showNote(m,true);console.warn(e);waitEnd(false)}")
s=s[:i]+g+s[j:]
rep("  put('kdp',S.kdp);\n  if(!kdpField('desc')&&window.claude)","  put('kdp',S.kdp);if(isGS())waitOpen();\n  if(!kdpField('desc')&&window.claude)")
rep("await driveSave(['int','cov'],btn)}","await driveSave(['int','cov'],btn);if(WAITING)waitEnd(false)}")
exec(open('patch_page.py',encoding='utf-8').read())
# Dec 17 2026: book map in 5 coloured parts; legend without "To scan"
rep("""    <span class="cap">Cover</span>${ORDER.slice(0,3).map(spread).join('')}
    <span class="cap">Story</span>${ORDER.slice(3,12).map(spread).join('')}
    <span class="cap">The end</span><div class="xrow">""","""    <div class="part p1"><span class="ptag">1 · Front pages</span>${ORDER.slice(0,3).map(spread).join('')}</div>
    <div class="part p2"><span class="ptag">2 · Story pages</span>${ORDER.slice(3,12).map(spread).join('')}</div>
    <div class="part p3"><span class="ptag">3 · Extra pages</span><div class="xrow">""")
rep("""</p></div>${ORDER.slice(12).map(spread).join('')}
    <div class="legend">""","""</p></div>${ORDER.slice(12,-1).filter(p=>p.some(k=>k&&k[0]=='x')).map(p=>p.map(k=>k=='au'||k=='b2'?null:k)).map(spread).join('')}</div>
    <div class="part p4"><span class="ptag">4 · Author page</span>${ORDER.slice(12,-1).filter(p=>p.includes('au')).map(p=>p.map(k=>k&&k[0]=='x'?null:k)).map(spread).join('')}</div>
    <div class="part p5"><span class="ptag">5 · Back cover</span>${ORDER.slice(-1).map(spread).join('')}</div>
    <div class="legend">""")
rep("""<span><i class="sw" style="background:#fff;border:2px dashed #c9cde3"></i>To scan</span>""","")
rep(".legend{",""".part{width:100%;display:flex;flex-direction:column;align-items:center;gap:10px;padding:12px 8px 16px;border-radius:20px;border:2px solid transparent}
.part .xrow{width:100%}
.ptag{display:inline-block;padding:5px 14px;border-radius:999px;background:#fff;font-weight:800;font-size:15px;color:#1b2559;box-shadow:0 2px 0 rgba(0,0,0,.08)}
.p1{background:#dcecff;border-color:#a9cdfb}.p1 .ptag{color:#1d5fbf}
.p2{background:#ffe6c9;border-color:#ffc58a}.p2 .ptag{color:#c25a00}
.p3{background:#fff2b8;border-color:#f3d462}.p3 .ptag{color:#8a6500}
.p4{background:#dcf3df;border-color:#9fd8a6}.p4 .ptag{color:#23783a}
.p5{background:#d3f0f3;border-color:#8fd3da}.p5 .ptag{color:#11707a}
.legend{""")
exec(open('patch_review.py',encoding='utf-8').read())
open('Tiny Star Creator Studio - app.html','w',encoding='utf-8').write(s)
# web version: same page plus the Google Drive bridge
shim=open('shim.html',encoding='utf-8').read()
i=s.index('<body>\n')+len('<body>\n')
out=sys.argv[1] if len(sys.argv)>1 else 'index.html'
s=s[:i]+shim+s[i:]
exec(open('patch_dec27.py',encoding='utf-8').read())
exec(open('patch_dec28.py',encoding='utf-8').read())
open(out,'w',encoding='utf-8').write(s)
import os,shutil
shutil.copyfile('cover.mp4',os.path.join(os.path.dirname(os.path.abspath(out)),'cover.mp4'))
print('ok',len(s))
