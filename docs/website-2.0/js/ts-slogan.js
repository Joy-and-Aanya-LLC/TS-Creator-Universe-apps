/* "Kids' Stories Light Up the World" (Joy, Dec 25, 2026). The two lines are hand-drawn art and stay exactly as drawn.
   On opening: the letters of "Kids' Stories" jump in one by one and keep playing like children, each in its own way.
   A shooting star flies along the second line and lights it letter by letter. That line never moves: it glows, and "the World" shines brightest.
   Four little stars twinkle. Every 12 seconds the shooting star comes again. */
(function(){
var root=document.documentElement,calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* where each letter ends, in % of the picture: L i g h t U P | the W o r l d */
var CUT=[0,9.8,13.6,20.2,26.3,32,42,50.2,61.5,78,83.4,89.7,93.5,100];
/* the star's way over the tops of the letters: [across %, down %] */
var WAY=[[-52,-62],[-34,-30],[-18,2],[-6,26],[3,24],[11,26],[20,44],[24,34],[29,26],[36,-8],[46,6],[56,38],[66,22],[77,14],[83,34],[88,24],[93,6],[101,-8]];
/* the letters of the first line, cut from the same drawing: left, top, width, height in %, then where the star on the i is */
var KID=[[0.0,0.593,16.5,99.407],[11.5,9.199,11.333,86.944,46.7,32.3],[18.0,3.858,13.5,96.142],[25.833,26.706,13.75,70.92],[31.083,4.748,9.417,43.323],[37.25,0.0,25.25,100.0],[54.25,9.496,10.417,88.131],[61.083,16.32,10.833,83.68],[69.333,0.593,10.917,99.407],[74.833,1.78,15.5,81.009,51.9,27.5],[81.75,32.047,12.5,59.347],[89.667,3.264,10.333,92.878]];
/* how each letter plays: name, seconds */
var PLAY=[["hop",1.9],["bounce",1.3],["rock",2.3],["wig",1.7],["fly",1.5],["rock",2.9],["hop",2.2],["roll",2.6],["bounce",1.6],["hop",1.5],["wig",2.1],["rock",1.8]];
function moves(j){return{
 hop:[{transform:"none"},{transform:"scale(1.1,.86)",offset:.12},{transform:"translateY(-"+j+"px) rotate(-7deg) scale(.95,1.06)",offset:.34},{transform:"scale(1.09,.88)",offset:.56},{transform:"translateY(-"+j*.35+"px) rotate(5deg)",offset:.7},{transform:"none",offset:.84},{transform:"none"}],
 bounce:[{transform:"scale(1.08,.9)"},{transform:"translateY(-"+j*1.15+"px) scale(.95,1.06)",offset:.45},{transform:"scale(1.08,.9)",offset:.9},{transform:"scale(1.08,.9)"}],
 rock:[{transform:"rotate(-5deg)"},{transform:"rotate(5deg) scale(1.03)",offset:.5},{transform:"rotate(-5deg)"}],
 wig:[{transform:"rotate(0)"},{transform:"rotate(-10deg)",offset:.15},{transform:"rotate(9deg)",offset:.3},{transform:"rotate(-7deg)",offset:.45},{transform:"translateY(-"+j*.7+"px) rotate(4deg)",offset:.65},{transform:"scale(1.06,.92)",offset:.82},{transform:"none"}],
 fly:[{transform:"none"},{transform:"translate("+j*.3+"px,-"+j*.7+"px) rotate(18deg)",offset:.5},{transform:"none"}],
 roll:[{transform:"rotate(0)"},{transform:"translateX(-"+j*.25+"px) rotate(-8deg)",offset:.25},{transform:"translate("+j*.25+"px,-"+j*.8+"px) rotate(8deg)",offset:.6},{transform:"scale(1.08,.9)",offset:.82},{transform:"rotate(0)"}]}}
var STAR='<svg viewBox="0 0 24 24"><path d="M12 1.2l3.3 6.9 7.5.9-5.6 5.1 1.5 7.5L12 17.9l-6.7 3.7 1.5-7.5L1.2 9l7.5-.9z" fill="#fff2a0" stroke="#ffb01e" stroke-width="1.3" stroke-linejoin="round"/></svg>';
function yAt(x){for(var i=1;i<WAY.length;i++)if(x<=WAY[i][0]){var a=WAY[i-1],b=WAY[i],t=(x-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t}return WAY[WAY.length-1][1]}
var tries=0;(function start(){
  var one=document.querySelector(".slw1"),two=document.querySelector(".slw2"),im=two&&two.querySelector("img");
  if(!one||!im||!im.complete||!im.naturalWidth){if(tries++<80)setTimeout(start,80);else root.classList.remove("slx");return}
  if(calm||!two.animate){root.classList.remove("slx");return}
  var L=CUT.slice(1).map(function(r,i){var e=document.createElement("i");e.className="sl-l";e.style.clipPath="inset(-6% "+(100-r)+"% -6% "+CUT[i]+"%)";two.appendChild(e);return e});
  var st=document.createElement("span");st.className="sl-st";st.innerHTML='<i class="sl-tail"></i><div class="sl-body">'+STAR+"</div>";var tail=st.firstChild,body=st.lastChild;two.appendChild(st);
  function dust(x,y){var d=document.createElement("i"),z=3+Math.random()*6;d.className="sl-d";d.style.cssText="left:"+x+"%;top:"+y+"%;width:"+z+"px;height:"+z+"px";two.appendChild(d);d.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translate("+(Math.random()*26-20)+"px,"+(14+Math.random()*26)+"px) scale(.3)"}],{duration:750+Math.random()*350,easing:"ease-out"}).onfinish=function(){d.remove()}}
  /* fly from x=a to x=b; tell each letter when the star reaches its middle */
  function fly(a,b,ms,hit,end){var t0=0,k=0,lastD=0,ang=null;while(k<L.length&&(CUT[k]+CUT[k+1])/2<a)k++;
    requestAnimationFrame(function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/ms),x=a+(b-a)*p,y=yAt(x);
      st.style.left=x+"%";st.style.top=y+"%";st.style.opacity=Math.min(1,p*9,(1-p)*9);body.style.transform="rotate("+(x*5)+"deg)";var w=two.offsetWidth,g=Math.atan2((yAt(x+3)-yAt(x-3))/100*two.offsetHeight,6/100*w)*57.3;ang=ang===null?g:ang+(g-ang)*.09;tail.style.transform="rotate("+ang+"deg)";
      if(t-lastD>32){lastD=t;dust(x-2-Math.random()*6,y-6+Math.random()*16)}
      while(k<L.length&&(CUT[k]+CUT[k+1])/2<=x){hit(L[k],k);k++}
      if(p<1)requestAnimationFrame(step);else{st.style.opacity=0;end()}})}
  function flash(e,keep){e.animate([{opacity:0,filter:"brightness(1.1)"},{opacity:1,filter:"brightness(1.4) saturate(.8)",offset:.15},{opacity:1,filter:"brightness(1.3) saturate(.85)",offset:.45},{opacity:keep?1:0,filter:"brightness(1)"}],{duration:keep?650:1100,easing:"ease-out",fill:keep?"forwards":"none"})}
  function again(){setTimeout(function(){if(document.hidden||scrollY>innerHeight*.6){again();return}fly(-52,106,3600,function(e){flash(e,false)},again)},12000)}
  /* the opening */
  /* the first line as separate letters, laid exactly over the drawing */
  var kids=KID.map(function(k,i){var e=document.createElement("span"),g=new Image();e.className="sl-k";e.style.cssText="left:"+k[0]+"%;top:"+k[1]+"%;width:"+k[2]+"%;height:"+k[3]+"%;opacity:0";g.alt="";g.src="assets/slogan/k"+i+".webp";e.appendChild(g);
    if(k.length>4){var w=document.createElement("i");w.className="tw";w.style.cssText="left:"+k[4]+"%;top:"+k[5]+"%;width:"+(900/k[2])+"%;"+(i>4?"animation-delay:-.9s!important":"");if(i>4)w.style.setProperty("animation-delay","-.9s","important");e.appendChild(w)}
    one.appendChild(e);return e});
  var world=new Image();world.className="sl-w";world.alt="";world.src="assets/slogan/world.webp";two.appendChild(world);
  var playing=[];
  function play(){var j=one.offsetHeight*.13,M=moves(j);kids.forEach(function(e,i){e.style.opacity=1;
    e.animate([{opacity:0,transform:"translateY(-"+j*5+"px) rotate("+(i%2?20:-20)+"deg)"},{opacity:1,transform:"translateY(0) scale(1.12,.84)",offset:.6},{transform:"translateY(-"+j*.6+"px)",offset:.8},{opacity:1,transform:"none"}],{duration:760,delay:i*70,easing:"ease-out",fill:"backwards"}).onfinish=function(){
      playing.push(e.animate(M[PLAY[i][0]],{duration:PLAY[i][1]*1000,iterations:Infinity,easing:"ease-in-out"}))}})}
  /* rest while the title is scrolled out of view */
  if(window.IntersectionObserver)new IntersectionObserver(function(v){playing.forEach(function(a){v[0].isIntersecting?a.play():a.pause()})}).observe(one);
  function open(){one.classList.add("kids");root.classList.remove("slx");play();
  setTimeout(function(){fly(-52,106,4200,function(e){flash(e,true)},function(){setTimeout(function(){two.classList.remove("dim");two.classList.add("lit");L.forEach(function(e){e.getAnimations().forEach(function(a){a.cancel()})});again()},700)})},1500)}
  /* wait until the page is there and somebody is looking, so nobody misses the star */
  two.classList.add("dim");var w0=Date.now();(function ready(){if(document.hidden||document.getElementById("tsMe")||(document.readyState!=="complete"&&Date.now()-w0<3000)){setTimeout(ready,150);return}setTimeout(open,350)})();
})();
})();
