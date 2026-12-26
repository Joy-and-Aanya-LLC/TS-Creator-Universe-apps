/* A walk through a storybook landscape (Joy, Dec 25, 2026).
   The night sky ends in a golden sunrise, and every shelf of books rises from the one above with its own hand-drawn edge:
   hills, clouds, grass, sea waves, mountains. Little bunnies sit on the edges or peek out from behind them. */
(function(){
var VW=2400,NS="http://www.w3.org/2000/svg";
/* each shape gives the height (0 to 1) of the edge at x */
var S=Math.sin,A=Math.abs;
var F={
 cake:function(x,k){var c=((x/58+k)%1+1)%1*2-1;return .3+.42*Math.sqrt(Math.max(0,1-c*c))+.1*S(x/330+k)},
 town:function(x,k){return .44+.13*S(x/260+k)+.05*S(x/90+k)},
 hills:function(x,k){return .52+.26*S(x/215+k)+.14*S(x/97+k*2.3)},
 clouds:function(x,k){var w=[150,110,185,125,165,95,170],h=[.8,.6,.95,.65,.85,.55,.9],t=0,i=(k*2|0)%7,p=x+400+k*37;p%=1000;while(p>w[i%7]){p-=w[i%7];i++}var c=p/w[i%7]*2-1;return .18+h[i%7]*.8*Math.sqrt(Math.max(0,1-c*c))},
 grass:function(x,k){var a=A((x/17+k)%2-1),b=A((x/29+k*3)%2-1);return .34+.12*S(x/160+k)+.3*a*(.5+.5*S(x/61+k))+.18*b},
 waves:function(x,k){var p=((x/118+k)%1+1)%1;return .22+.62*Math.pow(p<.72?p/.72:(1-p)/.28,p<.72?1.9:.75)+.06*S(x/200)},
 peaks:function(x,k){var a=1-A((x/170+k)%2-1),b=1-A((x/104+k*1.7)%2-1);return .16+.66*Math.pow(a,1.15)*(.7+.3*S(x/410+k))+.2*b}
};
function path(f,k,H,amp,lift){var d="M0 "+H,x;for(x=0;x<=VW;x+=6)d+="L"+x+" "+(H-lift-f(x,k)*amp).toFixed(1);return d+"L"+VW+" "+H+"Z"}
function line(f,k,H,amp,lift,o){var d="",x;for(x=0;x<=VW;x+=6)d+=(x?"L":"M")+x+" "+(H-lift-f(x,k)*amp+o).toFixed(1);return d}
function svg(H,inner){return '<svg viewBox="0 0 '+VW+" "+H+'" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+inner+"</svg>"}
function tint(hex,t){var n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255].map(function(v){return Math.round(t>0?v+(255-v)*t:v*(1+t))});return "rgb("+c+")"}
var css=document.createElement("style");css.textContent=
".ts-edge{position:relative;height:0;z-index:4;pointer-events:none;margin:0 calc(50% - 50vw)}.ts-edge>div,.ts-dawn{position:absolute;left:0;right:0;bottom:-1px;height:var(--h);overflow:visible;pointer-events:none;clip-path:inset(-120px 0 0 0)}"+
".ts-dawn{z-index:3;overflow:hidden}.ts-edge svg,.ts-dawn svg{position:absolute;left:0;bottom:0;width:100%;height:100%;display:block}.ts-edge img,.ts-dawn img{position:absolute;height:auto;transform-origin:50% 100%}"+
".bx{position:absolute;inset:0;display:block;clip-path:inset(-120px 0 4px 0)}.ts-sit{animation:tsSit 3.4s ease-in-out infinite}.ts-peek{animation:tsPeek 5s ease-in-out infinite}.ts-hop{animation:tsHop 2.6s ease-in-out infinite}@keyframes tsHop{0%,40%,100%{transform:none}5%{transform:scale(1.08,.88)}14%{transform:translateY(-30px) rotate(-7deg) scale(.96,1.06)}23%{transform:scale(1.1,.86)}31%{transform:translateY(-16px) rotate(7deg)}37%{transform:scale(1.05,.94)}55%,75%{transform:rotate(-6deg)}65%,85%{transform:rotate(6deg)}}@keyframes tsSit{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}@keyframes tsPeek{0%,18%,100%{transform:translateY(42%)}34%,78%{transform:none}}"+
".ts-glow{position:absolute;left:0;right:0;bottom:0;height:100%;background:radial-gradient(ellipse 34% 100% at 50% 100%,rgba(255,196,70,.75),rgba(255,160,60,.28) 55%,transparent 78%)}"+
".ts-fall{position:absolute;top:0;width:16px;height:16px;opacity:0;animation:tsFall 7s linear infinite}@keyframes tsFall{0%{transform:translateY(-10px) rotate(0);opacity:0}15%{opacity:1}75%{opacity:1}100%{transform:translateY(var(--h)) rotate(200deg);opacity:0}}"+
".ts-pool{position:absolute;border-radius:50%;background:radial-gradient(closest-side,rgba(255,255,244,1),rgba(255,252,215,.85) 45%,rgba(255,246,180,.45) 78%,rgba(255,240,150,0));animation:tsPool var(--beat,3.6s) ease-in-out var(--beat-delay,0s) infinite}@keyframes tsPool{0%,100%{opacity:.6}50%{opacity:1}}@media (max-width:760px){.ts-pool{display:none}}@media (prefers-reduced-motion:reduce){.ts-pool{animation:none}}"+
/* flat colours where an edge meets its shelf, so the two are one piece */
"html body .h2-hero.hm-hero{padding-bottom:98px!important}html body .tsh>#tshMW.tsh-mwrap{background:linear-gradient(180deg,#ffd84a 0,#ffd23f 160px)!important;padding-bottom:182px!important;padding-top:26px!important}/* Joy: the hills are pulled up over the foot of Show More, and it hops forward, thump thump thump (it stands clear of the hills) */html body .tsh>#tshMW .tsh-more{bottom:72px!important}html body .tsh>#tshMW .tsh-more{animation:tsMore 4.2s linear infinite}@keyframes tsMore{0%,56%,100%{transform:translateX(-50%)}3%{transform:translateX(-50%) scale(1.05,.9)}9%{transform:translateX(-50%) translateY(-15px) rotate(-4deg) scale(1.03)}15%{transform:translateX(-50%) rotate(-2deg) scale(1.09,.95)}21%{transform:translateX(-50%) translateY(-17px) rotate(4deg) scale(1.08)}27%{transform:translateX(-50%) rotate(2deg) scale(1.14,.99)}33%{transform:translateX(-50%) translateY(-19px) rotate(-4deg) scale(1.13)}39%{transform:translateX(-50%) scale(1.19,1.04)}44%{transform:translateX(-50%) scale(1.13)}}@media (prefers-reduced-motion:reduce){html body .tsh>#tshMW .tsh-more{animation:none}}html body .tsh>#tshMW .tsh-more:hover,html body .tsh>#tshMW .tsh-more:focus-visible{transform:translateX(-50%) translateY(-16px) scale(1.04)!important}"+
"html body .tsh>.tsh-sec[id],html body .tsh>#popular-books.tsh-sec[id]{box-shadow:none!important;background:linear-gradient(180deg,var(--band) 0,var(--band) 45%,var(--deep,var(--band)) 100%)!important;padding-top:14px!important;padding-bottom:84px!important;margin-top:0!important}html body .tsh>.tsh-sec[id]::before,html body .tsh>#popular-books.tsh-sec[id]::before{display:none!important}html body .tsh>#popular-books.tsh-sec[id]{--band:#ffa83a}html body .tsh>.tsh-sec.ts-last[id]{padding-bottom:34px!important}"+
"html body .tsh>#tshMW.tsh-mwrap.open,html body .tsh>#tshMW.tsh-mwrap.all{padding-bottom:128px!important}"+
"@media (max-width:760px){html body .h2-hero.hm-hero{padding-bottom:78px!important}html body .tsh>#tshMW.tsh-mwrap{padding-bottom:152px!important}html body .tsh>#tshMW.tsh-mwrap.open,html body .tsh>#tshMW.tsh-mwrap.all{padding-bottom:104px!important}html body .tsh>#tshMW .tsh-more{bottom:52px!important}html body .tsh>.tsh-sec[id],html body .tsh>#popular-books.tsh-sec[id]{padding-bottom:64px!important}}"+
"@media (prefers-reduced-motion:reduce){.ts-sit,.ts-peek,.ts-hop{animation:none}.ts-fall{display:none}}";
var all=[];
/* one edge: back layer, bunnies, front layer */
function edge(box,o){
  var H=o.H,f=F[o.shape],k=o.k,front=o.color,amp=H*.62,h="";
  (o.back||[]).forEach(function(b){h+=svg(H,'<path d="'+path(F[b.shape||o.shape],b.k,H,amp*(b.amp||1),b.lift*H)+'" fill="'+b.color+'"/>').replace("<svg ",'<svg style="clip-path:inset(0 0 3px 0)" ')});
  box.innerHTML=(o.pre||"")+h+'<span class="bx"></span>'+svg(H,'<path d="'+path(f,k,H,amp,0)+'" fill="'+front+'"/><path d="'+line(f,k,H,amp,0,5)+'" fill="none" stroke="'+tint(o.hex,.55)+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="46 9 90 7 28 11" opacity=".85"/>');
  all.push({box:box,o:o,f:f,amp:amp})}
function place(){var W=document.documentElement.clientWidth,small=W<761;all.forEach(function(e){
  var h=small?Math.round(e.o.H*.74):e.o.H,s=Math.max(W/VW,h/e.o.H);e.box.style.setProperty("--h",h+"px");var bx=e.box.querySelector(".bx");bx.textContent="";
  (small?e.o.bun.filter(function(b){return !b.wide}):e.o.bun).forEach(function(b,i){var w=Math.round((small?.72:1)*(b.w||74)),x=(small&&e.o.bun.length===4&&e.o.bun[3].n==="13"&&{"01":.04,"04":.16,"05":.3}[b.n]!=null?{"01":.04,"04":.16,"05":.3}[b.n]:b.x)*W,vx=(x-W/2)/s+VW/2,y=e.f(vx,e.o.k)*e.amp*s,g=new Image();
    g.alt="";g.src="book-img/bun/bunny-"+b.n+".webp";g.className=b.hop?"ts-hop":b.peek?"ts-peek":"ts-sit";g.style.cssText="width:"+w+"px;left:"+Math.round(x-w/2)+"px;bottom:"+Math.round(y-w*(small&&b.peek?-.1:(b.up||(b.peek?.5:.16))))+"px;animation-delay:-"+(i*1.3+e.o.k%3).toFixed(1)+"s";bx.appendChild(g)})})}
var STAR='<svg class="ts-fall" viewBox="0 0 24 24" style="left:X%;animation-delay:-Ds;width:Wpx;height:Wpx"><path d="M12 1.5l3.1 6.8 7.4.8-5.5 5 1.5 7.3L12 17.7l-6.5 3.7L7 14.1l-5.5-5 7.4-.8z" fill="#ffe27a" stroke="#f0a92c" stroke-width="1.2" stroke-linejoin="round"/></svg>';
function go(){
  var hero=document.querySelector(".h2-hero.hm-hero"),box=document.querySelector(".tsh"),secs=box&&box.querySelectorAll(":scope>.tsh-sec");
  if(!hero||!secs||secs.length<3)return false;
  document.body.appendChild(css);
  var d=document.createElement("div");d.className="ts-dawn";d.setAttribute("aria-hidden","true");hero.appendChild(d);
  edge(d,{H:128,shape:"hills",k:1.1,color:"#ffd84a",hex:"#ffd84a",pre:'<span class="ts-glow"></span>'+[6,23,37,52,66,79,93].map(function(x,i){return STAR.replace("X",x).replace("D",(i*2.3%7).toFixed(1)).replace(/W/g,12+i%3*4)}).join(""),
    back:[{k:3.9,lift:.2,amp:1,color:"#e98a2b"},{k:5.4,lift:.1,amp:1,color:"#ffb23a"}],
    bun:[{n:"05",x:.27,w:76},{n:"04",x:.44,w:76},{n:"01",x:.6,w:76,peek:1,up:.2},{n:"13",x:.12,w:76,peek:1,up:.2,wide:1}]});
  var SH=["hills","clouds","grass","waves","peaks","clouds","hills"],B=["03","08","12","15","11","09","02","14","10","16","07","05"];
  secs.forEach(function(s,i){
    var id=s.id,m=getComputedStyle(s).getPropertyValue("--band").trim()||"#ffd23f",c=id==="popular-books"?"#ffa83a":m;
    var sh=id==="all-categories"?"waves":id==="popular-books"?"hills":/birthdays/.test(id)?"cake":/spooky/.test(id)?"town":/adventure|space/.test(id)?"peaks":/friends|magic|new/.test(id)?"clouds":/animal|me$/.test(id)?"grass":/games/.test(id)?"waves":SH[i%SH.length];
    s.style.setProperty("--deep",tint(c,-.07));if(i===secs.length-1)s.classList.add("ts-last");
    var e=document.createElement("div"),n=document.createElement("div");e.className="ts-edge";e.setAttribute("aria-hidden","true");e.appendChild(n);s.parentNode.insertBefore(e,s);
    var first=i===0,L=i%2;
    edge(n,{H:first?112:74,shape:sh,k:i*1.7+.4,color:c,hex:c,back:[{k:i*1.7+2.6,lift:first?.12:.2,amp:.95,color:tint(c,.5)}],
      bun:first?[{n:"12",x:.16,w:76},{n:"03",x:.33,w:72,peek:1,wide:1},{n:"08",x:.7,w:86,wide:1},{n:"15",x:.85,w:78,hop:1}]:[{n:B[i%12],x:L?.62+i%3*.1:.42+i%4*.09,w:60,peek:i%3===1}]});
  });
  /* where the light from the Earth lands: the height of the yellow ground at x (window coordinates), with a pool of light on it */
  var pool=document.createElement("span");pool.className="ts-pool";d.appendChild(pool);
  window.tsHill=function(x,w){var e=all[0],r=d.getBoundingClientRect(),W=r.width,h=r.height;if(!W)return 0;var s=Math.max(W/VW,h/e.o.H),y=function(q){return e.f((q-r.left-W/2)/s+VW/2,e.o.k)*e.amp*s},c=y(x),a=Math.atan2(y(x-w*.3)-y(x+w*.3),w*.6),q=Math.max(16,Math.min(w*.12,c-6));
    pool.style.cssText="width:"+w*.96+"px;height:"+q+"px;left:"+(x-r.left-w*.48)+"px;bottom:"+Math.max(6,c-q*.92)+"px;transform:rotate("+a+"rad)";return r.bottom-c};
  place();var t;addEventListener("resize",function(){clearTimeout(t);t=setTimeout(place,120)});return true}
var n=0,iv=setInterval(function(){if(go()||++n>100)clearInterval(iv)},80);
})();
