/* "Kids' Stories Light Up the World" (Joy, Dec 25, 2026). The two lines are hand-drawn art and stay exactly as drawn.
   On opening: the first line drops in, then a little star flies along the second line and lights it letter by letter.
   After that the words stay still; every 14 seconds the star flies over "Light Up" once and it glows. */
(function(){
var root=document.documentElement,calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
/* where each letter ends, in % of the picture: L i g h t U P | the W o r l d */
var CUT=[0,9.8,13.6,20.2,26.3,32,42,50.2,61.5,78,83.4,89.7,93.5,100];
/* the star's way over the tops of the letters: [across %, down %] */
var WAY=[[-7,60],[3,33],[11,26],[20,44],[24,34],[29,26],[36,-8],[46,6],[56,38],[66,22],[77,14],[83,34],[88,24],[93,6],[101,-8]];
var STAR='<svg viewBox="0 0 24 24"><path d="M12 1.2l3.3 6.9 7.5.9-5.6 5.1 1.5 7.5L12 17.9l-6.7 3.7 1.5-7.5L1.2 9l7.5-.9z" fill="#fff2a0" stroke="#ffb01e" stroke-width="1.3" stroke-linejoin="round"/></svg>';
function yAt(x){for(var i=1;i<WAY.length;i++)if(x<=WAY[i][0]){var a=WAY[i-1],b=WAY[i],t=(x-a[0])/(b[0]-a[0]);t=t*t*(3-2*t);return a[1]+(b[1]-a[1])*t}return WAY[WAY.length-1][1]}
var tries=0;(function start(){
  var one=document.querySelector(".slw1"),two=document.querySelector(".slw2"),im=two&&two.querySelector("img");
  if(!one||!im||!im.complete||!im.naturalWidth){if(tries++<80)setTimeout(start,80);else root.classList.remove("slx");return}
  if(calm||!two.animate){root.classList.remove("slx");return}
  var L=CUT.slice(1).map(function(r,i){var e=document.createElement("i");e.className="sl-l";e.style.clipPath="inset(-6% "+(100-r)+"% -6% "+CUT[i]+"%)";two.appendChild(e);return e});
  var st=document.createElement("span");st.className="sl-st";st.innerHTML=STAR;two.appendChild(st);
  function dust(x,y){var d=document.createElement("i"),z=3+Math.random()*4;d.className="sl-d";d.style.cssText="left:"+x+"%;top:"+y+"%;width:"+z+"px;height:"+z+"px";two.appendChild(d);d.animate([{opacity:1,transform:"none"},{opacity:0,transform:"translate("+(Math.random()*26-20)+"px,"+(14+Math.random()*26)+"px) scale(.3)"}],{duration:750+Math.random()*350,easing:"ease-out"}).onfinish=function(){d.remove()}}
  /* fly from x=a to x=b; tell each letter when the star reaches its middle */
  function fly(a,b,ms,hit,end){var t0=0,k=0,lastD=0;while(k<L.length&&(CUT[k]+CUT[k+1])/2<a)k++;
    requestAnimationFrame(function step(t){if(!t0)t0=t;var p=Math.min(1,(t-t0)/ms),x=a+(b-a)*p,y=yAt(x);
      st.style.left=x+"%";st.style.top=y+"%";st.style.opacity=Math.min(1,p*9,(1-p)*9);st.style.transform="rotate("+(x*7)+"deg)";
      if(t-lastD>45){lastD=t;dust(x-1,y+3)}
      while(k<L.length&&(CUT[k]+CUT[k+1])/2<=x){hit(L[k],k);k++}
      if(p<1)requestAnimationFrame(step);else{st.style.opacity=0;end()}})}
  function flash(e,keep){e.animate([{opacity:0,filter:"brightness(1.1)"},{opacity:1,filter:"brightness(1.4) saturate(.8)",offset:.15},{opacity:1,filter:"brightness(1.3) saturate(.85)",offset:.45},{opacity:keep?1:0,filter:"brightness(1)"}],{duration:keep?650:1100,easing:"ease-out",fill:keep?"forwards":"none"})}
  function twinkle(){two.querySelectorAll(".tw").forEach(function(e,i){e.animate([{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"scale(1.25) rotate(30deg)"},{opacity:0,transform:"scale(.3)"}],{duration:700,delay:i*220,iterations:2})})}
  function again(){setTimeout(function(){if(document.hidden||scrollY>innerHeight*.6){again();return}fly(-7,58,1900,function(e,k){if(k<7)flash(e,false)},again)},14000)}
  /* the opening */
  two.classList.add("dim");root.classList.remove("slx");
  one.animate([{opacity:0,transform:"translateY(-46px) rotate(-2deg)"},{opacity:1,transform:"translateY(7px)",offset:.6},{transform:"translateY(-3px)",offset:.8},{opacity:1,transform:"none"}],{duration:900,easing:"ease-out"});
  setTimeout(function(){fly(-7,102,2700,function(e){flash(e,true)},function(){setTimeout(function(){two.classList.remove("dim");L.forEach(function(e){e.getAnimations().forEach(function(a){a.cancel()})});twinkle();again()},700)})},750);
})();
})();
