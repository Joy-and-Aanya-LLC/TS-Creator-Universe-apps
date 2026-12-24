# v9 phones: the bottom tab bar is fixed, so keep the screen's last buttons above it.
_tab_anchor = "</head>"
assert s.count(_tab_anchor) == 1, 'head anchor (tab pad)'
s = s.replace(_tab_anchor, "<style>#app{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px))}</style>\n</head>", 1)
