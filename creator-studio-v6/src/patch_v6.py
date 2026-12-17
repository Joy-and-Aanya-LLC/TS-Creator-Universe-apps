# Dec 16 2026: Creator Studio v6 = v4 (Joy calls it V5) + the 8 lessons, as its own app.
# Grown-up sign-up with "I agree", safer ids, jsPDF served from this folder, ask the browser to keep the book.
JSPDF_SRI='sha384-JcnsjUPPylna1s1fvi1u12X5qjY5OL56iySh75FdtrwhO/SWXgMjoVqcKyIIWOLk'
# 1. Sign-up is the grown-up's step
rep("<h2>Welcome, young author!</h2><p class=\"sub\">Let's put your story into Tiny Star Creator Universe.</p>",
    "<p class=\"lesgrown\">👨‍👩‍👧 Grown-up step</p><h2>Sign up with a grown-up</h2><p class=\"sub\">A parent or guardian fills this in with the young author.</p>")
rep("""    <button class="btn btn-gold">${I('star')} Start my book</button>
${BOOKS.filter(b=>b.id!==BID).length?""",
    """    <label class="lesagree"><input id="pagree" type="checkbox" required> <span><b>I agree.</b> I'm this child's parent or guardian. My child may record their voice in this app, and Tiny Star may keep the pages and recordings to make this book.</span></label>
    <button class="btn btn-gold">${I('star')} Start my book</button>
${BOOKS.filter(b=>b.id!==BID).length?""")
rep("if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(pem)){",
    "if(!(document.getElementById('pagree')||{}).checked){toast('A grown-up needs to tick \"I agree\"');document.getElementById('pagree')?.focus();return}\n  if(!/^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/.test(pem)){")
rep("S.psms=psms&&!!pph;S.uid=S.uid||newBookId();",
    "S.psms=psms&&!!pph;S.pagree=S.pagree||{at:new Date().toISOString(),v:'2026-12-16'};S.uid=S.uid||newBookId();")
rep("psms:!!S.psms,uid:S.uid||''})}","psms:!!S.psms,pagree:S.pagree||null,uid:S.uid||''})}")
rep("S.psms=!!all.meta.psms;S.uid=all.meta.uid||'';","S.psms=!!all.meta.psms;S.pagree=all.meta.pagree||null;S.uid=all.meta.uid||'';")
rep("{const c=document.getElementById('psms');if(c)c.checked=!!S.psms}setTownSchool(",
    "{const c=document.getElementById('psms');if(c)c.checked=!!S.psms}{const c=document.getElementById('pagree');if(c)c.checked=!!S.pagree}setTownSchool(")
# 2. ids from the browser's secure random numbers (security scan)
rep("function newBookId(){try{return crypto.randomUUID()}catch(_){return 'b'+Date.now().toString(36)+Math.random().toString(36).slice(2,10)}}",
    "function rnd36(n){const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,x=>(x%36).toString(36)).join('')}\nfunction newBookId(){try{return crypto.randomUUID()}catch(_){return 'b'+Date.now().toString(36)+rnd36(8)}}")
rep("Math.random().toString(36).slice(2,8)","rnd36(6)",3)
# 3. jsPDF from this folder, checked with its hash
rep('<script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"></script>',
    '<script src="jspdf.umd.min.js" integrity="'+JSPDF_SRI+'" defer></script>')
# 3b. Dec 17: nothing outside this page may hold up the first screen (a slow font or PDF file left Joy on an empty blue page)
rep('&display=swap">','&display=swap" media="print" onload="this.media=\'all\'">')
# 4. ask the browser to keep this app's saved books (helps Safari not clear them)
rep("let confirmDel=false,CLEANED={};rebuild();render();",
    "let confirmDel=false,CLEANED={};rebuild();if(S.screen!=='lessons')render();try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(_){}")
# 5. the app and a new book open on Lessons (no cover screen in v6)
rep("let S={screen:'home',","let S={screen:'lessons',")
rep("put('@cur',BID);S={screen:'home',","put('@cur',BID);S={screen:'lessons',")

# open the screen an Adventure-map link asked for (#info, #paper, #audio, #anim) even though the book loads later
rep("function applyBook(all){S={screen:'lessons',","function applyBook(all){S={screen:hashGo(),")

# the Adventure map's tabs come back to v6, not v4
rep("if(s=='adventure'){location.href='../adventure/';return}","if(s=='adventure'){location.href='../adventure/?from=v6';return}")
