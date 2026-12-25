/* The bottom of every page (Joy, Dec 25, 2026): warm yellow above, the night sky curves up like a little planet,
   the copyright sits under the social buttons, and a full row of hopping bunnies closes the page. */
(function(){
var css=document.createElement("style");
css.textContent=
"footer.hd-foot{overflow:hidden!important;border-radius:50% 50% 0 0/clamp(34px,5.5vw,84px) clamp(34px,5.5vw,84px) 0 0!important;box-shadow:inset 0 5px 0 #ffd45c;padding:clamp(26px,3.6vw,54px) 0 0!important}"+
"footer.hd-foot::before,footer.hd-foot::after{content:none!important;display:none!important}"+
".hd-page{background:linear-gradient(180deg,#ffd84a,#ffc62e)!important}#hmGrid{margin-bottom:0!important}"+
".hd-foot .ft-rest,.hd-foot .ts-ftrow{display:none!important}"+
".tsf{padding-bottom:14px!important}.tsf-copy{margin:16px 0 0;font:700 14px/1.4 Nunito,system-ui,sans-serif;color:#cdd6ff}.tsf-brand .tsf-mc{margin:14px 0 0!important;padding:0!important;text-align:left;font:700 13px/1.5 Nunito,system-ui,sans-serif}"+
".ts-buns{position:relative;z-index:2;display:flex;justify-content:space-between;align-items:flex-end;gap:4px;padding:26px clamp(10px,2vw,30px) 8px;pointer-events:none}.ts-buns img{display:block;flex:0 1 auto;width:clamp(46px,5.4vw,82px);height:auto;transform-origin:50% 100%;animation:tsBunHop 1.5s ease-in-out infinite}"+
"@keyframes tsBunHop{0%,55%,100%{transform:none}10%{transform:scale(1.07,.93)}30%{transform:translateY(-18px) scale(.97,1.03)}}"+
"@media (min-width:761px){.tsf-cols{padding-top:10px}}@media (prefers-reduced-motion:reduce){.ts-buns img{animation:none}}";
function go(){
  var f=document.querySelector("footer.hd-foot"),b=f&&f.querySelector(".tsf-brand");if(!b||f.querySelector(".ts-buns"))return !!b;
  document.head.appendChild(css);
  f.querySelectorAll("p").forEach(function(p){if(!b.contains(p)&&/^\s*\u00a9/.test(p.textContent)){p.removeAttribute("style");p.className="tsf-copy";b.appendChild(p)}});
  var m=f.querySelector("details");if(m){var w=m.parentElement!==f&&!m.closest(".tsf")?m.parentElement:m;w.classList.add("tsf-mc");b.appendChild(w)}
  var r=document.createElement("div"),last=0;r.className="ts-buns";r.setAttribute("aria-hidden","true");f.appendChild(r);
  function fill(){var W=innerWidth,n=Math.max(6,Math.min(16,Math.floor(W/(W<761?62:92))));if(n===last)return;last=n;r.textContent="";
    for(var i=0;i<n;i++){var g=new Image();g.alt="";g.src="book-img/bun/bunny-"+("0"+(i*(n<9?2:1)%16+1)).slice(-2)+".webp";g.style.animationDelay="-"+(i*.37%1.5).toFixed(2)+"s";r.appendChild(g)}}
  fill();addEventListener("resize",fill);return true}
var t=0,iv=setInterval(function(){if(go()||++t>60)clearInterval(iv)},100);
})();
