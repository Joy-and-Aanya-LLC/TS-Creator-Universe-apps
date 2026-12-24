# Dec 3 2026 page patches: Info first, guided Paper Book buttons, celebrations
import re
s=s.replace("const NAV=[['home','Welcome','home'],","const NAV=[['home','Info','home'],",1)
rep("Let's put the book you made in class into your Tiny Star universe.","Let's put your story into Tiny Star Creator Universe.")
fa=re.search(r'<div class="field"><label for="fav">My favorite color</label><select id="fav" required>.*?</select></div>',s).group(0)
old_row=re.search(r'    <div class="row" style="gap:10px;align-items:flex-end"><div class="field" style="flex:0 0 90px"><label for="ag">Age</label>.*?</div></div>\n    '+re.escape(fa),s,re.S).group(0)
age=re.search(r'<div class="field" style="flex:0 0 90px"><label for="ag">Age</label>.*?</div>',old_row,re.S).group(0)
tl=re.search(r'<div class="field" style="flex:1;min-width:150px"><label for="tl">Book title</label>.*?</div>',old_row,re.S).group(0)
rep(old_row,'    <div class="row" style="gap:10px;align-items:flex-end;flex-wrap:nowrap">'+age.replace('flex:0 0 90px','flex:0 0 86px;width:86px;min-width:0')+fa.replace('<div class="field">','<div class="field" style="flex:1;min-width:0">',1)+'</div>\n    '+tl.replace(' style="flex:1;min-width:150px"',''))
# no planet and no book gallery on the Info form
rep('  <div class="featured"><div class="bob">',"  ${setup?'':`<div class=\"featured\"><div class=\"bob\">")
rep('<span class="plabel">${esc(titleText())}</span></div>','<span class="plabel">${esc(titleText())}</span></div>`}')
rep("""  </div><div class="stack">
  <h2 class="logo-word" style="font-size:30px">Tiny Star books</h2>""","""  </div>${setup?'':`<div class="stack">
  <h2 class="logo-word" style="font-size:30px">Tiny Star books</h2>""")
rep(""".map(([k,c])=>`<figure>${planet(IMG[k],112,false)}<figcaption>${c}</figcaption></figure>`).join('')}</div>
  </div></div>`}""",""".map(([k,c])=>`<figure>${planet(IMG[k],112,false)}<figcaption>${c}</figcaption></figure>`).join('')}</div>
  </div>`}</div>`}""")
# after the Info form: straight to the Paper Book book map
rep("saveMeta();saveBookEntry();put('@cur',BID);render(false)});","saveMeta();saveBookEntry();put('@cur',BID);S.screen='map';render(false)});")
# Paper Book box: Read my book, Save PDF, Publish (the next one to do is yellow)
rep("""    <button class="btn btn-gold" data-act="publish" ${count()?'':'disabled'}>${I('upload')} Publish my paper book</button>
    <div class="row" style="gap:8px"><button class="btn btn-white btn-sm" style="flex:1" data-go="read" ${count()?'':'disabled'}>${I('book')} See my book</button>${DL?`<button class="btn btn-white btn-sm" style="flex:1" data-act="pdf" ${count()?'':'disabled'}>${I('download')} Save PDF</button>`:''}</div>""","""    ${paperBtns()}""")
rep("function go(s){","function go(s){if(s=='read')setProg('read');")
rep("S.mv={};S.rec={};ANIM=all.anim","S.prog=all.prog||{};S.mv={};S.rec={};ANIM=all.anim")
rep('.kdpbody{display:flex;',open('steps2.css',encoding='utf-8').read()+'.kdpbody{display:flex;')
# Adventure: fifth tab opens the Young Author Adventure map; #info/#paper/#audio/#anim open a step
s=s.replace("const NAV=[['home','Info','home'],['map','Paper Book','book'],['audio','Audio Book','mic'],['anim','Animation','film']];",
            "const NAV=[['home','Info','home'],['map','Paper Book','book'],['audio','Audio Book','mic'],['anim','Animation','film'],['adventure','Adventure','star']];",1)
assert "['adventure','Adventure','star']" in s
rep("function go(s){if(s=='read')setProg('read');","function go(s){if(s=='adventure'){location.href='../adventure/';return}if(s=='read')setProg('read');")
rep(".tabbar .in{max-width:520px;margin:0 auto;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}",".tabbar .in{max-width:560px;margin:0 auto;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}")
