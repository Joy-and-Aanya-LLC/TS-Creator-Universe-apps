# v9: Publish and Save PDF move off the paper-book screen onto their own Publish screen
_pub_btn = """  <button class="btn btn-gold" data-act="publish" ${count()?'':'disabled'}>${I('upload')} Publish</button>
  ${DL?`<button class="btn btn-white" data-act="pdf" ${count()?'':'disabled'}>${I('download')} Save PDF to my device</button>`:''}
"""
assert s.count(_pub_btn) == 1, 'publish block not found'
s = s.replace(_pub_btn, """  <button class="btn btn-white" data-go="publish">Publish ${I('right')}</button>
""")
_publish_fn = """function publishPage(){
  return header('Publish')+`<div class="stack" style="align-items:center;gap:18px">
  <h1 class="logo-word" style="font-size:30px;line-height:1.1">${esc(titleText())}</h1>
  <button class="btn btn-gold" data-act="publish" ${count()?'':'disabled'}>${I('upload')} Publish</button>
  ${DL?`<button class="btn btn-white" data-act="pdf" ${count()?'':'disabled'}>${I('download')} Save PDF</button>`:''}
  <button class="btn btn-white" data-go="read">${I('left')} Back</button>
  </div>`}
"""
_anchor = "function read(){"
assert s.count(_anchor) == 1, 'read() anchor'
s = s.replace(_anchor, _publish_fn + _anchor)
_map = "({home,map,read,books,audio,anim,lessons,lesson})[S.screen]()"
assert s.count(_map) == 1, 'render map'
s = s.replace(_map, "({home,map,read,books,audio,anim,lessons,lesson,publish:publishPage})[S.screen]()")
