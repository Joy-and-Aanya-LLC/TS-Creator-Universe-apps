# Dec 3 2026 module patches (run inside build.py before the module joins the page)
mrep("""      ${shareRow()}
      <button class="btn btn-gold" data-act="animsave">${I('download')} Save animation book to my device</button>""",
     """      <button class="btn btn-gold" data-act="animsave">${I('download')} Save it to my device</button>
      ${shareRow()}""")
mrep("""      <button class="btn btn-ghost btn-sm" data-act="rec">${I('mic')} Change a recording</button>
    </div></div>`}""","""      <button class="btn btn-ghost btn-sm" data-act="rec">${I('mic')} Change a recording</button>
      <div class="row" style="gap:8px"><button class="btn btn-white btn-sm" style="flex:1" data-act="animgo" data-to="home">${I('home')} Home</button><button class="btn btn-white btn-sm" style="flex:1" data-act="animgo" data-to="audio">${I('mic')} Audio Book</button></div>
    </div>${AN.road?road():''}</div>`;
  if(!AN.yay){AN.yay=1;celebrate(3000,()=>{if(!AN)return;AN.road=1;showAnim();setTimeout(()=>document.getElementById('roadBox')?.scrollIntoView({behavior:'smooth',block:'start'}),60)})}}""")
mrep("""${RS.i<P.length-1?`<button class="btn btn-green btn-sm" data-act="recgo" data-d="1">Next page ${I('right')}</button>`:''}""","")
