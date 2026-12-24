# v9 reading on phones: pages stack one above the other at full width (no tiny two-page spread),
# and the page arrows wrap cleanly. Desktop unchanged.
_anchor_r = ".bpage.emptyp{background:transparent;box-shadow:none}"
assert s.count(_anchor_r) == 1, 'reading anchor'
s = s.replace(_anchor_r, _anchor_r + "\n@media (max-width:600px){.bspread{grid-template-columns:1fr;max-width:360px}.bpage.Lp{border-right:0;box-shadow:none}.bpage.Rp{box-shadow:none}.bnav{flex-wrap:wrap}}", 1)
