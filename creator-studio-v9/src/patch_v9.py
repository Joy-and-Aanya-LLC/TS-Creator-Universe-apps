# Creator Studio v9 (Dec 24, 2026). Runs at the end of build.py on the finished page `s`.
# Joy's final plan, Phase 1 (V9): simplify the app.
# - Bottom bar: four creating tabs (Lessons, Paper Book, Audio Book, Animation). Info is off the bar;
#   the parent step still lives in Lesson 1 (sign-up), and the Info screen is still reachable by code.
def v9(o, n, cnt=1):
    global s
    c = s.count(o)
    if c != cnt: sys.exit(f'V9 COUNT {c}: {o[:90]}')
    s = s.replace(o, n)

v9("const NAV=[['lessons','Lessons','les'],['home','Info','home'],['map','Paper Book','book'],['audio','Audio Book','mic'],['anim','Animation','film']];",
   "const NAV=[['lessons','Lessons','les'],['map','Paper Book','book'],['audio','Audio Book','mic'],['anim','Animation','film']];")
v9("repeat(5,minmax(0,1fr));gap:4px}", "repeat(4,minmax(0,1fr));gap:4px}")
