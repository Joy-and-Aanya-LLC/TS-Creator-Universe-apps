# Dec 16 2026: Lessons tab (first), opens on Lessons, back to Lesson 1 after signing up
rep("const NAV=[['home','Info','home'],","const NAV=[['lessons','Lessons','les'],['home','Info','home'],")
rep(".tabbar .in{max-width:560px;margin:0 auto;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}",
    ".tabbar .in{max-width:600px;margin:0 auto;display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}\n@media (max-width:420px){.tabbar button{font-size:11.5px;line-height:1.15;padding:6px 0}.tabbar button .ico{width:24px;height:24px}}")
rep("({home,map,read,books,audio,anim})[S.screen]()","({home,map,read,books,audio,anim,lessons,lesson})[S.screen]()")
rep("${(S.screen==='read'?'map':S.screen)==n[0]?","${(S.screen==='read'?'map':S.screen==='lesson'?'lessons':S.screen)==n[0]?")
rep("const P={mic:","const P={les:'<rect x=\"3\" y=\"3.5\" width=\"18\" height=\"5\" rx=\"2.5\"/><rect x=\"3\" y=\"9.5\" width=\"18\" height=\"5\" rx=\"2.5\"/><rect x=\"3\" y=\"15.5\" width=\"18\" height=\"5\" rx=\"2.5\"/>',mic:")
rep("function applyBook(all){S={screen:'home'","function applyBook(all){S={screen:'lessons'")
rep("S.prog=all.prog||{};","S.prog=all.prog||{};S.les=all.lessons||{t:{},yay:{}};")
rep("saveMeta();saveBookEntry();put('@cur',BID);S.screen='map';render(false)});",
    "saveMeta();saveBookEntry();put('@cur',BID);if(LES_BACK){const b=LES_BACK;LES_BACK=null;S.screen=lesAfterSign(b)}else S.screen='map';render(false)});")
rep('.kdpbody{display:flex;',open('lessons.css',encoding='utf-8').read()+open('bunny.css',encoding='utf-8').read()+open('duo.css',encoding='utf-8').read()+'.kdpbody{display:flex;')
