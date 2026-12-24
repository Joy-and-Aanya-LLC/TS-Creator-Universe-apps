# v9 scan: colour band and page counter on each scan page (six colours from the team plan, no purple)
_anchor = "    body=`<div class=\"camwrap\">${S.pages[k]?"
assert s.count(_anchor) == 1, 'scan anchor'
_band = """    const SCAN_BAND={fc:['#FFE27A','Front cover'],ti:['#B9DDFF','Title page'],de:['#FFD0E4','Dedication'],au:['#FFCB94','About the author'],bc:['#FFFFFF','Back cover']};
    const _sb=SCAN_BAND[k]||(STORY.includes(k)?['#BDF0D2',NAME[k]||'Story page']:['#FFF6D5','Extra page']);
    const _bandHtml=`<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:10px 14px;border-radius:14px;background:${_sb[0]};color:#16236b;font-weight:900;box-sizing:border-box"><span>${esc(_sb[1])}</span><span>${count()} of ${CH.length}</span></div>`;
"""
s = s.replace(_anchor, _band + "    body=`<div class=\"camwrap\">${_bandHtml}${S.pages[k]?", 1)
