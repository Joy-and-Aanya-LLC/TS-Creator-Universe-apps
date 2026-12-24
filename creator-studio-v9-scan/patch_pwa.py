# v9 home-screen install: a web app manifest and icons so the Studio can be added to a phone's home screen.
_pwa_anchor = "</head>"
assert s.count(_pwa_anchor) == 1, 'head anchor'
_pwa = '<link rel="manifest" href="manifest.json"><link rel="apple-touch-icon" href="icon-192.png"><meta name="theme-color" content="#16236B"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Creator Studio">\n</head>'
s = s.replace(_pwa_anchor, _pwa, 1)
