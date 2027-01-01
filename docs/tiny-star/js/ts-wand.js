/* After the shooting star has lit the title it follows the child's magic wand over the homepage (Aanya's idea, Dec 25, 2026).
   Computers: the star flies a little behind the mouse with a short gold tail and rests when the mouse rests.
   Phones and tablets: a tap throws a few small stars; scrolling stays free. Nothing here can be clicked. */
(function(){
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
var c=document.createElement("canvas"),g=c.getContext("2d"),D=Math.min(1.5,window.devicePixelRatio||1),W=0,H=0,INK=["240,140,0","255,206,60","255,255,255","246,160,20","255,190,40"];
c.setAttribute("aria-hidden","true");c.className="ts-wand";c.style.cssText="position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:120";
var on=false,running=false,last=0,still=0,mx=0,my=0,x=0,y=0,vx=0,vy=0,al=0,born=false,path=[],bits=[],turn=0;
function size(){W=innerWidth;H=innerHeight;c.width=Math.round(W*D);c.height=Math.round(H*D)}
function star(px,py,R,a){g.beginPath();for(var k=0;k<10;k++){var q=a-Math.PI/2+k*Math.PI/5,d=k%2?R*.47:R;g[k?"lineTo":"moveTo"](px+Math.cos(q)*d,py+Math.sin(q)*d)}g.closePath()}
function bit(px,py,s){bits.push({x:px,y:py,vx:(Math.random()-.5)*s,vy:(Math.random()-.6)*s,t:0,T:500+Math.random()*600,R:2.5+Math.random()*4,a:Math.random()*6,c:INK[Math.random()*5|0]})}
function wake(){if(!running){running=true;last=performance.now();if(!c.parentNode){document.body.appendChild(c);size()}requestAnimationFrame(step)}}
function step(t){var dt=Math.min(40,t-last),f=dt/16.7;last=t;g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);
  if(born){
    /* a soft spring: the star swings after the wand and stops beside it, never under it */
    var tx=mx-24,ty=my+30;vx+=(tx-x)*.035*f;vy+=(ty-y)*.035*f;var br=Math.pow(.78,f);vx*=br;vy*=br;x+=vx*f;y+=vy*f;var sp=Math.hypot(vx,vy);
    al+=((t-still<1400?1:0)-al)*(t-still<1400?.16:.05)*f;turn+=vx*.012*f;
    path.unshift([x,y,t]);while(path.length&&t-path[path.length-1][2]>420)path.pop();
    if(path.length>3&&sp>.6){var len=Math.min(1,sp/7);
      for(var h=0;h<9;h++){var o=(h-4)/4;g.beginPath();for(var i=0;i<path.length;i++){var p=path[i],n=path[Math.min(path.length-1,i+1)],m=path[Math.max(0,i-1)],dx=m[0]-n[0],dy=m[1]-n[1],L=Math.hypot(dx,dy)||1,u=i/path.length,w=o*8*Math.sin(Math.PI*Math.min(1,u*.9+.12));g[i?"lineTo":"moveTo"](p[0]-dy/L*w,p[1]+dx/L*w)}
        var e=path[path.length-1],gr=g.createLinearGradient(x,y,e[0],e[1]),k=INK[h%5];gr.addColorStop(0,"rgba("+k+","+.95*al*len+")");gr.addColorStop(1,"rgba("+k+",0)");g.strokeStyle=gr;g.lineWidth=h%2?1.3:2.6;g.lineCap=g.lineJoin="round";g.stroke()}
      if(Math.random()<.16*f*len)bit(x+(Math.random()-.5)*14,y+(Math.random()-.5)*14,.06)}
    if(al>.02){g.save();g.globalAlpha=al;/* a white edge and an orange line, so it is as clear on the yellow ground and on the books as in the sky */g.lineJoin="round";g.shadowColor="rgba(120,60,0,.45)";g.shadowBlur=7*D;star(x,y,16,turn);g.lineWidth=6;g.strokeStyle="#fff";g.stroke();g.shadowBlur=0;g.lineWidth=2.6;g.strokeStyle="#f08a00";g.stroke();g.fillStyle="#ffe04a";g.fill();g.restore()}}
  bits=bits.filter(function(b){b.t+=dt;if(b.t>b.T)return false;b.vy+=.00018*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.a+=.004*dt;var q=b.t/b.T;star(b.x,b.y,b.R*(1-.4*q),b.a);g.fillStyle="rgba("+b.c+","+(1-q)+")";g.fill();return true});
  if(al<.02&&born&&t-still>1400){born=false;path=[];al=0}
  if(born||bits.length)requestAnimationFrame(step);else{running=false;g.clearRect(0,0,W,H)}}
addEventListener("resize",function(){if(c.parentNode)size()});
addEventListener("pointermove",function(e){if(!on||e.pointerType!=="mouse")return;mx=e.clientX;my=e.clientY;still=performance.now();window.tsWandAt=still;if(!born){born=true;x=mx-24;y=my+30;vx=vy=0;path=[]}wake()},{passive:true});
document.documentElement.addEventListener("pointerleave",function(){still=0});
addEventListener("pointerup",function(e){if(!on||e.pointerType==="mouse")return;for(var i=0;i<9;i++)bit(e.clientX,e.clientY,.32);wake()},{passive:true});
/* it starts when the title is lit */
var n=0;(function wait(){if(document.querySelector(".slw2.lit")||n++>150){on=true;return}setTimeout(wait,200)})();
})();
