# v9: Start shows two choices (Ready / Help -> video) instead of the bunny lessons
_w=open('entry_welcome.js',encoding='utf-8').read()
_a=s.index('function welcomeOpen(){')
_e=s.index("close:()=>{if(S.screen!=='lessons')go('lessons');lesIntroMaybe(true)}})}",_a)+len("close:()=>{if(S.screen!=='lessons')go('lessons');lesIntroMaybe(true)}})}")
s=s[:_a]+_w.rstrip('\n')+s[_e:]
