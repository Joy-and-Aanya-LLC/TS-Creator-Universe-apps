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
/* things standing on an edge: y(x) is the ground */
var DECO={
 cake:function(y){var o="",i,x,c=["#5fb4f5","#ff8fbd","#ffffff","#8fd36a","#ff9a3d"];for(i=0;i<27;i++){x=52+i*87+((i*37)%23);var g=y(x)+7,h=25+(i*13)%11,a=c[i%5];
   o+='<g transform="rotate('+((i*29)%13-6)+" "+x+" "+g+')"><rect x="'+(x-4.5)+'" y="'+(g-h)+'" width="9" height="'+h+'" rx="3" fill="'+a+'" stroke="#b9651a" stroke-width="1.6"/><path d="M'+(x-4)+" "+(g-h*.35)+"l8-5M"+(x-4)+" "+(g-h*.7)+'l8-5" stroke="'+(a==="#ffffff"?"#ff8fbd":"#fff")+'" stroke-width="2.4"/><g class="ts-fl" style="animation-delay:-'+(i*.37%1.3).toFixed(2)+'s"><path d="M'+x+" "+(g-h-15)+'c6 7 6 12 0 14-6-2-6-7 0-14z" fill="#ff8a1f" stroke="#d9541e" stroke-width="1.2"/><path d="M'+x+" "+(g-h-8)+'c3 3 3 6 0 7-3-1-3-4 0-7z" fill="#fff0a0"/></g></g>'}return o},
 town:function(y,hex){var o="",i,x,d=tint(hex,-.42),d2=tint(hex,-.28),W1='" fill="#ffe27a" stroke="#fff3b8" stroke-width="1"/>';for(i=0;i<16;i++){x=70+i*150+((i*53)%41);var g=y(x)+5,t=i%4;
   if(t===0||t===2){var w=t?34:42,h=t?30:24,l=((i*17)%9)-4,f=t?d:d2,rf=t?25:19;o+='<g transform="rotate('+l+" "+x+" "+g+')"><path d="M'+(x+w/4)+" "+(g-h-4)+'v-16h6v18z" fill="'+f+'"/><path d="M'+(x-w/2)+" "+g+"v-"+h+"l-6 1L"+(x+3)+" "+(g-h-rf)+"L"+(x+w/2+6)+" "+(g-h+1)+"l-6-1v"+h+'z" fill="'+f+'"/><rect x="'+(x-w/2+6)+'" y="'+(g-h+5)+'" width="8" height="10" rx="2'+W1+'<rect x="'+(x+w/2-15)+'" y="'+(g-h+5)+'" width="8" height="10" rx="2'+W1+"</g>"}
   else if(t===1){o+='<g transform="translate('+x+" "+g+')"><path d="M0-22c2-5 5-6 8-6" stroke="#5b8f3a" stroke-width="3.5" fill="none" stroke-linecap="round"/><ellipse cx="0" cy="-9" rx="19" ry="14" fill="#ff7a1a" stroke="#c4500c" stroke-width="2"/><path d="M-7-22c-4 7-4 19 0 26M7-22c4 7 4 19 0 26" stroke="#d9601a" stroke-width="1.6" fill="none"/><path d="M-10-12l4-5 3 5zM3-12l3-5 4 5zM-10-6c5 7 15 7 20 0-5 2-15 2-20 0z" fill="#fff0a0"/></g>'}
   else{o+='<g stroke="'+d+'" stroke-width="4" stroke-linecap="round" fill="none"><path d="M'+x+" "+(g+4)+"c-2-14 3-22 0-36M"+(x+1)+" "+(g-16)+"c6-3 9-8 10-14M"+x+" "+(g-22)+"c-6-2-9-6-11-12M"+x+" "+(g-32)+'c3-3 4-6 4-10"/></g><path class="ts-bat" style="animation-delay:-'+(i*.7%4).toFixed(1)+'s" d="M'+(x+46)+" "+(g-46)+'c-3-6-9-7-14-3 3 1 4 3 4 6 3-1 5 0 7 3l3-3 3 3c2-3 4-4 7-3 0-3 1-5 4-6-5-4-11-3-14 3z" fill="'+d+'"/>'}}return o}
};
function tint(hex,t){var n=parseInt(hex.slice(1),16),c=[n>>16,n>>8&255,n&255].map(function(v){return Math.round(t>0?v+(255-v)*t:v*(1+t))});return "rgb("+c+")"}
var css=document.createElement("style");css.textContent=
".ts-edge{position:relative;height:0;z-index:4;pointer-events:none;margin:0 calc(50% - 50vw)}.ts-edge>div,.ts-dawn{position:absolute;left:0;right:0;bottom:-1px;height:var(--h);overflow:visible;pointer-events:none;clip-path:inset(-120px 0 0 0)}"+
".ts-dawn{z-index:3;overflow:hidden}.ts-edge svg,.ts-dawn svg{position:absolute;left:0;bottom:0;width:100%;height:100%;display:block}.ts-edge img,.ts-dawn img{position:absolute;height:auto;transform-origin:50% 100%}"+
".ts-fl{transform-box:fill-box;transform-origin:50% 100%;animation:tsFl .9s ease-in-out infinite}@keyframes tsFl{0%,100%{transform:scale(1) rotate(-4deg)}50%{transform:scale(.88,1.14) rotate(5deg)}}.ts-bat{animation:tsBat 5s ease-in-out infinite}@keyframes tsBat{0%,100%{transform:translate(0,0)}25%{transform:translate(14px,-7px)}50%{transform:translate(26px,2px)}75%{transform:translate(9px,5px)}}"+
".bx{position:absolute;inset:0;display:block;clip-path:inset(-120px 0 4px 0)}.ts-sit{animation:tsSit 3.4s ease-in-out infinite}.ts-peek{animation:tsPeek 5s ease-in-out infinite}.ts-hop{animation:tsHop 2.6s ease-in-out infinite}@keyframes tsHop{0%,40%,100%{transform:none}5%{transform:scale(1.08,.88)}14%{transform:translateY(-30px) rotate(-7deg) scale(.96,1.06)}23%{transform:scale(1.1,.86)}31%{transform:translateY(-16px) rotate(7deg)}37%{transform:scale(1.05,.94)}55%,75%{transform:rotate(-6deg)}65%,85%{transform:rotate(6deg)}}@keyframes tsSit{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}@keyframes tsPeek{0%,18%,100%{transform:translateY(42%)}34%,78%{transform:none}}"+
".ts-glow{position:absolute;left:0;right:0;bottom:0;height:100%;background:radial-gradient(ellipse 34% 100% at 50% 100%,rgba(255,196,70,.75),rgba(255,160,60,.28) 55%,transparent 78%)}"+
".ts-fall{position:absolute;top:0;width:16px;height:16px;opacity:0;animation:tsFall 7s linear infinite}@keyframes tsFall{0%{transform:translateY(-10px) rotate(0);opacity:0}15%{opacity:1}75%{opacity:1}100%{transform:translateY(var(--h)) rotate(200deg);opacity:0}}"+
/* flat colours where an edge meets its shelf, so the two are one piece */
"html body .h2-hero.hm-hero{padding-bottom:98px!important}html body .tsh>#tshMW.tsh-mwrap{background:linear-gradient(180deg,#ffd84a 0,#ffd23f 160px)!important;padding-bottom:154px!important;padding-top:26px!important}/* Joy: the hills are pulled up over the foot of Show More, so it peeks out from behind them */html body .tsh>#tshMW .tsh-more{bottom:48px!important}html body .tsh>#tshMW .tsh-more:hover,html body .tsh>#tshMW .tsh-more:focus-visible{transform:translateX(-50%) translateY(-16px) scale(1.04)!important}"+
"html body .tsh>.tsh-sec[id],html body .tsh>#popular-books.tsh-sec[id]{box-shadow:none!important;background:linear-gradient(180deg,var(--band) 0,var(--band) 45%,var(--deep,var(--band)) 100%)!important;padding-top:14px!important;padding-bottom:84px!important;margin-top:0!important}html body .tsh>.tsh-sec[id]::before,html body .tsh>#popular-books.tsh-sec[id]::before{display:none!important}html body .tsh>#popular-books.tsh-sec[id]{--band:#ffa83a}html body .tsh>.tsh-sec.ts-last[id]{padding-bottom:34px!important}"+
"html body .tsh>#tshMW.tsh-mwrap.open,html body .tsh>#tshMW.tsh-mwrap.all{padding-bottom:128px!important}"+
"@media (max-width:760px){html body .h2-hero.hm-hero{padding-bottom:78px!important}html body .tsh>#tshMW.tsh-mwrap{padding-bottom:128px!important}html body .tsh>#tshMW.tsh-mwrap.open,html body .tsh>#tshMW.tsh-mwrap.all{padding-bottom:104px!important}html body .tsh>#tshMW .tsh-more{bottom:32px!important}html body .tsh>.tsh-sec[id],html body .tsh>#popular-books.tsh-sec[id]{padding-bottom:64px!important}}"+
"@media (prefers-reduced-motion:reduce){.ts-sit,.ts-peek,.ts-hop,.ts-fl,.ts-bat{animation:none}.ts-fall{display:none}}";
var all=[];
/* one edge: back layer, bunnies, front layer */
function edge(box,o){
  var H=o.H,f=F[o.shape],k=o.k,front=o.color,amp=H*.62,h="";
  (o.back||[]).forEach(function(b){h+=svg(H,'<path d="'+path(F[b.shape||o.shape],b.k,H,amp*(b.amp||1),b.lift*H)+'" fill="'+b.color+'"/>').replace("<svg ",'<svg style="clip-path:inset(0 0 3px 0)" ')});
  box.innerHTML=(o.pre||"")+h+(DECO[o.shape]?svg(H,DECO[o.shape](function(x){return H-f(x,k)*amp},o.hex)).replace("<svg ",'<svg style="overflow:visible" '):"")+'<span class="bx"></span>'+svg(H,'<path d="'+path(f,k,H,amp,0)+'" fill="'+front+'"/><path d="'+line(f,k,H,amp,0,5)+'" fill="none" stroke="'+tint(o.hex,.55)+'" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="46 9 90 7 28 11" opacity=".85"/>');
  all.push({box:box,o:o,f:f,amp:amp})}
function place(){var W=document.documentElement.clientWidth,small=W<761;all.forEach(function(e){
  var h=small?Math.round(e.o.H*.74):e.o.H,s=Math.max(W/VW,h/e.o.H);e.box.style.setProperty("--h",h+"px");var bx=e.box.querySelector(".bx");bx.textContent="";
  (small?e.o.bun.filter(function(b){return !b.wide}):e.o.bun).forEach(function(b,i){var w=Math.round((small?.72:1)*(b.w||74)),x=b.x*W,vx=(x-W/2)/s+VW/2,y=e.f(vx,e.o.k)*e.amp*s,g=new Image();
    g.alt="";g.src="book-img/bun/bunny-"+b.n+".webp";g.className=b.hop?"ts-hop":b.peek?"ts-peek":"ts-sit";g.style.cssText="width:"+w+"px;left:"+Math.round(x-w/2)+"px;bottom:"+Math.round(y-w*(b.up||(b.peek?.5:.16)))+"px;animation-delay:-"+(i*1.3+e.o.k%3).toFixed(1)+"s";bx.appendChild(g)})})}
var STAR='<svg class="ts-fall" viewBox="0 0 24 24" style="left:X%;animation-delay:-Ds;width:Wpx;height:Wpx"><path d="M12 1.5l3.1 6.8 7.4.8-5.5 5 1.5 7.3L12 17.7l-6.5 3.7L7 14.1l-5.5-5 7.4-.8z" fill="#ffe27a" stroke="#f0a92c" stroke-width="1.2" stroke-linejoin="round"/></svg>';
function go(){
  var hero=document.querySelector(".h2-hero.hm-hero"),box=document.querySelector(".tsh"),secs=box&&box.querySelectorAll(":scope>.tsh-sec");
  if(!hero||!secs||secs.length<3)return false;
  document.body.appendChild(css);
  var d=document.createElement("div");d.className="ts-dawn";d.setAttribute("aria-hidden","true");hero.appendChild(d);
  edge(d,{H:128,shape:"hills",k:1.1,color:"#ffd84a",hex:"#ffd84a",pre:'<span class="ts-glow"></span>'+[6,23,37,52,66,79,93].map(function(x,i){return STAR.replace("X",x).replace("D",(i*2.3%7).toFixed(1)).replace(/W/g,12+i%3*4)}).join(""),
    back:[{k:3.9,lift:.2,amp:1,color:"#e98a2b"},{k:5.4,lift:.1,amp:1,color:"#ffb23a"}],
    bun:[{n:"05",x:.27,w:76},{n:"06",x:.44,w:92,wide:1},{n:"01",x:.6,w:76,peek:1,up:.2},{n:"04",x:.72,w:76},{n:"13",x:.12,w:76,peek:1,up:.2,wide:1}]});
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
  place();var t;addEventListener("resize",function(){clearTimeout(t);t=setTimeout(place,120)});return true}
var n=0,iv=setInterval(function(){if(go()||++n>100)clearInterval(iv)},80);
})();
