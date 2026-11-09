import sys
s=open('orig.html',encoding='utf-8').read()
mod=open('module.js',encoding='utf-8').read()
def rep(o,n,cnt=1):
    global s
    c=s.count(o)
    if c!=cnt: sys.exit(f'COUNT {c}: {o[:80]}')
    s=s.replace(o,n)
# names
rep('<title>Tiny Star Book Scanner</title>','<title>Tiny Star Creator Studio v3</title>')
# icons
rep("const P={home:",
 "const P={mic:'<rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0 0 14 0M12 18v3\"/>',play:'<path d=\"M7 5l12 7-12 7z\"/>',film:'<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4\"/>',home:")
# CSS
css='''.recbody{display:flex;flex-direction:column;gap:12px;max-width:520px;width:100%;margin:0 auto;overflow-y:auto;padding-bottom:12px}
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
rep('''  <button class="btn btn-gold" data-act="publish" ${count()?'':'disabled'}>${I('upload')} Publish</button>''',
'''  <div class="row" style="justify-content:center"><button class="btn btn-green" data-act="rec" ${count()?'':'disabled'}>${I('mic')} Read aloud${recCount()?` (${recCount()} of ${recPages().length})`:''}</button>${ANIM&&ANIM.video?`<button class="btn btn-white" data-act="animwatch">${I('film')} Watch my animation book</button>`:''}</div>
  <button class="btn btn-gold" data-act="publish" ${count()?'':'disabled'}>${I('upload')} Publish</button>''')
# Save Animation Book button under Save PDF; remove the note under the buttons
rep('''${I('download')} Save PDF to my device</button>`:''}''','''${I('download')} Save PDF to my device</button>`:''}
  <button class="btn btn-white" data-act="animsavebook" style="font-size:16px;white-space:nowrap" ${count()?'':'disabled'}>${I('download')} Save Animation Book to my device</button>
  ${ANIM&&ANIM.video?shareRow():''}''')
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
open('Tiny Star Creator Studio - app.html','w',encoding='utf-8').write(s)
print('ok',len(s))
