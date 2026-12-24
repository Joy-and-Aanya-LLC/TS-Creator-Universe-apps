# v9 nav: Joy's decision: remove the 8-lesson course tab, the Info tab and the Adventure tab.
# The home (scan) screen itself stays: Ready and Help still open it.
_old_nav = "const NAV=[['lessons','Lessons','les'],['home','Info','home'],['map','Paper Book','book'],['audio','Audio Book','mic'],['anim','Animation','film'],['adventure','Adventure','star']];"
assert s.count(_old_nav) == 1, 'nav line not found'
s = s.replace(_old_nav, "const NAV=[['map','Paper Book','book'],['audio','Audio Book','mic'],['anim','Animation','film']];", 1)
