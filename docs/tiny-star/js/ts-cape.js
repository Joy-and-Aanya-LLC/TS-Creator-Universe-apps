/* The two bunnies' capes flutter when the shooting star flies by (Joy, Dec 25, 2026): the pink one of the drawing bunny, and the pink one of the same bunny in front of the Earth.
   Each cape is cut out of its picture and drawn here, column by column, so it can wave. The page already uses the pictures without capes. ts-slogan.js calls window.tsCape(x) with the star's place on the screen. */
(function start(){
if(!document.querySelector(".ts-hphone .hp-phone")){if((start.n=(start.n||0)+1)<200)setTimeout(start,50);return}
var still=matchMedia("(prefers-reduced-motion: reduce)").matches;
var CAPES=[];
/* box: left, top, width, height as parts of the picture; fix: the side that is tied to the bunny; far: how far the free end moves, as a part of the width */
function cape(src,box,fix,far,put){var im=new Image();im.onload=function(){var c=document.createElement("canvas"),g=c.getContext("2d"),w=im.naturalWidth,h=im.naturalHeight,pad=Math.round(w*.3);c.width=w+pad*2;c.height=h+pad*2;c.className="ts-cape";c.setAttribute("aria-hidden","true");
    var o={c:c,on:0,t0:0};
    /* e: how strong, t: seconds */
    function draw(e,t){g.clearRect(0,0,c.width,c.height);var n=w>>1,i;
      if(!e){g.drawImage(im,pad,pad);return}
      for(i=0;i<n;i++){var s=(i+.5)/n;if(fix==="right")s=1-s;var d=Math.pow(s,1.25)*e*w*far,dy=d*Math.sin(t*13-s*4.6)-d*.35,dx=(fix==="right"?-1:1)*d*.35*Math.sin(t*9-s*2+1);g.drawImage(im,i*2,0,2,h,pad+i*2+dx,pad+dy,3,h)}}
    /* a soft flutter all the time (Joy, Dec 25, 2026); the strong one comes on top of it when the star flies by */
    var T=2300,clock=0,last=0,seen=true;o.go=function(){if(!o.on){o.on=1;o.t0=0}};
    function tick(now){if(!seen)return;requestAnimationFrame(tick);if(now-last<30)return;var dt=Math.min(.1,(now-last)/1000);last=now;var e=0;if(o.on){if(!o.t0)o.t0=now;var p=(now-o.t0)/T;if(p>=1)o.on=0;else e=Math.min(1,p*6)*Math.pow(1-p,1.25)}clock+=dt*(.42+.58*e);draw(.55+.45*e,clock)}
    if(!still){requestAnimationFrame(tick);if(window.IntersectionObserver)new IntersectionObserver(function(v){var s=v[v.length-1].isIntersecting;if(s&&!seen){seen=true;requestAnimationFrame(tick)}else seen=s}).observe(c)}
    draw(0,0);put(c,function(pw,ph,left,top){c.style.width=pw*box[2]*c.width/w+"px";c.style.height=ph*box[3]*c.height/h+"px";c.style.left=left+pw*(box[0]-box[2]*pad/w)+"px";c.style.top=top+ph*(box[1]-box[3]*pad/h)+"px"});CAPES.push(o)};im.src=src}
function watch(el,f){f();if(window.ResizeObserver)new ResizeObserver(f).observe(el);addEventListener("resize",f)}
var a=[].filter.call(document.querySelectorAll(".ts-hphone"),function(x){return x.offsetParent!==null})[0]||document.querySelector(".ts-hphone"),ph=a&&a.querySelector(".hp-phone");
var big=ph&&!a.classList.contains("ts-hm"); /* computers: Maya's new picture (Dec 26, 2026); phones: the first one */
var mb=ph&&a.classList.contains("ts-mb"),W=mb?400:600; /* phones: the bunny alone */
var PB=big?[10.1/W,171/460,206.7/W,188.7/460]:[0,0.472,0.221,0.358];
if(ph)(function(){var bare=new Image();bare.onload=function(){cape(big?"assets/maya-cape-pencil.webp":"assets/cape-pink-ef09bbd6ec.webp",PB,"right",.2,function(c,fit){a.classList.add("has-cape");ph.src=bare.src;a.insertBefore(c,ph);
    watch(ph,function(){fit(ph.offsetWidth,ph.offsetWidth*bare.naturalHeight/bare.naturalWidth,ph.offsetLeft,ph.offsetTop)})})};bare.src=mb?"assets/bunny-draws-friends.webp":big?"assets/maya-bunny-pencil.webp?v=2":"assets/hero-bunny-m.webp"})();
var tries=0;(function ship(){var u=document.querySelector(".ufo-flight");if(!u){if(tries++<60)setTimeout(ship,100);return}
  var bare=new Image();bare.onload=function(){cape("assets/maya-cape-earth-pink.webp",[274/550,260/530,84/550,84/530],"left",.2,function(c,fit){u.style.backgroundImage='url("'+bare.src+'")';u.appendChild(c);watch(u,function(){fit(u.offsetWidth,u.offsetWidth*bare.naturalHeight/bare.naturalWidth,0,0)})})};bare.src="assets/maya-earth-2.webp"})();
window.tsCape=function(x){if(still)return;CAPES.forEach(function(o){var r=o.c.getBoundingClientRect();if(!r.width)return;var m=r.left+r.width/2;if(Math.abs(x-m)<Math.max(26,innerWidth*.03))o.go()})};
})();
