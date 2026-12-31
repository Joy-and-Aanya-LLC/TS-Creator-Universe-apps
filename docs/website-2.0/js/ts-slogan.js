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
  var st=document.createElement("span");st.className="sl-st";st.innerHTML='<div class="sl-body">'+STAR+"</div>";var body=st.firstChild,sky=document.createElement("canvas");sky.className="sl-sky";two.appendChild(sky);two.appendChild(st);
  /* the tail: one loose, bending stroke of a dry brush, like the gold strokes painted in the sky behind the bunny and the UFO */
  var g=sky.getContext("2d"),glit=[],INK=["244,190,62","250,206,88","236,172,44","255,222,120","247,198,72"];
  function way(x){var t=0,k;for(k=-3;k<=3;k++)t+=yAt(x+k*1.7);return t/7}
  function grain(i,x){var v=Math.sin(i*91.7+Math.floor(x*2.6)*12.9898)*43758.5453;return v-Math.floor(v)}
  function star5(x,y,R,a,n){g.beginPath();for(var k=0;k<n*2;k++){var q=a+k*Math.PI/n,d=k%2?R*(n===4?.26:.45):R;g[k?"lineTo":"moveTo"](x+Math.cos(q)*d,y+Math.sin(q)*d)}g.closePath();g.fill()}
  /* the end of the way: the gold brush stroke painted in the sky behind the UFO. The star flies along it and melts into it.
     The points are places in the sky picture (1774 x 887, drawn like background-size:cover, center top). */
  var STROKE=[[1455,157],[1521,136],[1599,137],[1662,160],[1711,196],[1730,234],[1713,272],[1675,304],[1628,332]],END=101,hook=null,hookLen=0;
  /* the beginning: the gold stroke painted behind the bunny, from its lower tip up and over. The star comes out of it. */
  var FROM=[[104,352],[66,326],[45,290],[56,256],[92,226],[150,196],[220,175],[300,162],[372,158]],START=3,come=null,comeLen=0,padL=0,padR=0;
  function curve(c,k,to){var o=[],i,t,L=0;for(i=1;i<to;i++){var a=c[i-1],b=c[i],d=c[i+1],e=c[i+2]||[2*d[0]-b[0],2*d[1]-b[1]];for(t=0;t<1;t+=.05){var f=function(n){return .5*(2*b[n]+(d[n]-a[n])*t+(2*a[n]-5*b[n]+4*d[n]-e[n])*t*t+(3*b[n]-a[n]-3*d[n]+e[n])*t*t*t)};o.push([f(0),f(1)])}}
    o.push(c[to]);o[0][2]=0;for(i=1;i<o.length;i++){L+=Math.hypot(o[i][0]-o[i-1][0],(o[i][1]-o[i-1][1])*k);o[i][2]=L}return o}
  function along(o,d){var i=1;while(i<o.length-1&&o[i][2]<d)i++;var a=o[i-1],b=o[i],f=Math.max(0,Math.min(1,(d-a[2])/((b[2]-a[2])||1)));return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}
  function findHook(){hook=come=null;padL=two.offsetWidth*.75;padR=two.offsetWidth*1.15;var hero=document.querySelector(".h2-hero");if(!hero||innerWidth<761)return;var h=hero.getBoundingClientRect(),r=two.getBoundingClientRect(),z=Math.max(h.width/1774,h.height/887),
      k=r.height/r.width,spot=function(q){return[(h.left+h.width/2+(q[0]-887)*z-r.left)/r.width*100,(h.top+q[1]*z-r.top)/r.height*100]},c=STROKE.map(spot);
    padL=Math.max(padL,r.left-h.left+20);padR=Math.max(padR,h.right-r.right);
    if(c[c.length-1][0]>END+20){hook=curve([[95,way(95)],[END,way(END)]].concat(c),k,c.length+1);hookLen=hook[hook.length-1][2]}
    c=FROM.map(spot);if(c[c.length-1][0]<START-4){c.unshift(c[0]);c.push([START,way(START)],[START+6,way(START+6)]);come=curve(c,k,c.length-2);comeLen=come[come.length-1][2]}}
  function place(v){if(v>END&&hook)return along(hook,v-END);if(v<START&&come)return along(come,comeLen-START+v);return[v,way(v)]}
  function paint(x,on,t,dt,len){var W=two.offsetWidth,H=two.offsetHeight,D=Math.min(1.5,window.devicePixelRatio||1),cw=Math.round((W+padL+padR)*D),ch=Math.round(H*3.3*D);if(sky.width!==cw||sky.height!==ch){sky.width=cw;sky.height=ch;sky.style.left=-padL+"px";sky.style.width=W+padL+padR+"px"}
    g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cw,ch);g.setTransform(D,0,0,D,padL*D,H*1.3*D);g.lineCap="round";
    if(on>0){var n=64,p=[],k,i,wide=W*.03*(.45+.55*len),now=t*.0011,bow=Math.min(come?Math.max(0,Math.min(1,(x-START-4)/34)):1,hook?Math.max(0,1-Math.max(0,x-END+22)/40):1);
      /* the middle of the stroke: it leaves the star, sweeps away in a soft bow and sways a little */
      for(k=0;k<=n;k++){var u=k/n,q=x-u*56*(1-.12*u)*len;var z=place(q);p.push([z[0]/100*W,z[1]/100*H+H*bow*(.62*u*u*Math.sin(now+.9)+.1*u*Math.sin(u*5-now*2.2))])}
      /* one bristle: a long thin mark, pointed at both ends, following the bow */
      var rnd=function(a,b){var v=Math.sin(a*127.1+b*311.7)*43758.5453;return v-Math.floor(v)},at=function(u){var f=Math.min(n-.001,Math.max(0,u*n)),c=f|0,v=f-c,a=p[c],b=p[c+1],dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1;return[a[0]+dx*v,a[1]+dy*v,-dy/m,dx/m]};
      var hair=function(o,from,to,thick,ink,sd){if(to-from<.02)return;var c=Math.max(7,Math.round((to-from)*34)),A=[],B=[],k;for(k=0;k<=c;k++){var v=k/c,u=from+(to-from)*v,q=at(u),body=Math.sin(Math.PI*Math.pow(u*.94+.06,.55)),s=wide*o*(.22+1*body)+Math.sin(u*8+sd)*wide*.1,h=thick*.5*Math.pow(Math.sin(Math.PI*Math.min(1,v*.93+.05)),.65)*(.78+.44*rnd(sd,k));A.push([q[0]+q[2]*(s+h),q[1]+q[3]*(s+h)]);B.unshift([q[0]+q[2]*(s-h),q[1]+q[3]*(s-h)])}
        g.fillStyle="rgba("+ink+","+.96*on+")";g.beginPath();A.concat(B).forEach(function(z,i){g[i?"lineTo":"moveTo"](z[0],z[1])});g.closePath();g.fill()};
      hair(0,.0,.5,wide*.8,INK[2],3);hair(.25,.02,.62,wide*.42,INK[0],4);hair(-.3,.03,.56,wide*.42,INK[0],5);
      for(i=0;i<30;i++){var o=(i-14.5)/14.5,ab=Math.abs(o),a0=.01+.1*ab+.07*rnd(i,1),b0=(.98-.42*ab)*(.62+.38*rnd(i,2)),th=wide*(.07+.13*rnd(i,3)),mid=a0+(b0-a0)*(.45+.25*rnd(i,4));
        hair(o,a0,mid,th*1.25,INK[i%5],i);hair(o+.05,mid+.02+.05*rnd(i,5),b0,th*.8,INK[(i+2)%5],i+.5)}
      /* a few loose hairs beside it, like the broken lines around the strokes in the sky */
      [[1.65,.16,.3],[1.7,.34,.56],[1.62,.62,.72],[-1.6,.1,.26],[-1.66,.3,.44],[-1.58,.5,.66],[2.2,.4,.5],[2.25,.54,.7],[-2.1,.42,.54],[-2.05,.6,.7]].forEach(function(z,i){hair(z[0],z[1],z[2],wide*(.07+.05*rnd(i,9)),INK[i%5],i+40)});
      if(Math.random()<dt/95){var c=p[4+(Math.random()*n*.7|0)];glit.push({x:c[0]+(Math.random()-.5)*wide*3,y:c[1]+(Math.random()-.5)*wide*3,vx:(Math.random()-.5)*W*.00004,vy:H*.00003*Math.random(),t:0,T:1100+Math.random()*1300,R:W*(.006+Math.random()*.008),a:Math.random()*6,s:(Math.random()-.5)*.003,c:INK[Math.random()*5|0],n:5,w:Math.random()*6})}}
    glit=glit.filter(function(z){z.t+=dt;if(z.t>z.T)return false;z.vy+=H*.0000005*dt;z.x+=z.vx*dt;z.y+=z.vy*dt;z.a+=z.s*dt;var f=z.t/z.T,al=Math.min(1,f*8)*Math.pow(1-f,.8)*(.62+.38*Math.sin(z.t*.013+z.w));g.fillStyle="rgba("+z.c+","+al+")";star5(z.x,z.y,z.R*(1-.35*f),z.a,z.n);return true})}
  /* fly from x=a to x=b; tell each letter when the star reaches its middle */
  function fly(a,b,ms,hit,end,first){var t0=0,k=0,last=0,over=false,box=two.parentNode;findHook();
    var speed=(b-a)/ms;if(first)come=null; /* the very first time it is already there, right beside "Light" */
    if(come){a=START-comeLen;speed*=1.2}if(hook)b=END+hookLen;
    while(k<L.length&&(CUT[k]+CUT[k+1])/2<a)k++;
    requestAnimationFrame(function step(t){if(!t0)t0=last=t;var dt=Math.min(60,t-last),x=a+speed*(t-t0),far=hook?Math.max(0,(x-END-hookLen*.45)/(hookLen*.55)):0,len=come?Math.min(1,(x-a)/56):first?Math.min(1,.3+(x-a)/40):1,on;last=t;if(come||first)box.style.zIndex=1; /* in front of the painted sky, behind the bunny, the phone and the children */
      if(hook){/* near the end the star gets small and the tail is drawn into the painted stroke */
        if(x>=b)len=Math.max(0,1-(x-b)/46);on=(first?1:Math.min(1,(x-a)/14))*(len>0?Math.min(1,len*3):0);if(x>END+2)box.style.zIndex=1}
      else on=Math.min(1,first?1:(x-a)/14,Math.max(0,(b-x)/16));
      var q=place(Math.min(x,b)),z=1-.62*Math.min(1,far);if(window.tsCape){var bx=two.getBoundingClientRect();window.tsCape(bx.left+q[0]/100*bx.width)}
      st.style.left=q[0]+"%";st.style.top=q[1]+"%";st.style.opacity=hook&&x>b?Math.max(0,1-(x-b)/9):on;body.style.transform="rotate("+(x*5)+"deg) scale("+z+")";paint(Math.min(x,b),on,t,dt,len);
      while(k<L.length&&(CUT[k]+CUT[k+1])/2<=x){hit(L[k],k);k++}
      if(!over&&x>=Math.min(b,END+3)){over=true;end()}
      if(on>0||x<b||glit.length)requestAnimationFrame(step);else{st.style.opacity=0;box.style.zIndex=""}})}
  function flash(e,keep){e.animate([{opacity:0,filter:"brightness(1.1)"},{opacity:1,filter:"brightness(1.4) saturate(.8)",offset:.15},{opacity:1,filter:"brightness(1.3) saturate(.85)",offset:.45},{opacity:keep?1:0,filter:"brightness(1)"}],{duration:keep?650:1100,easing:"ease-out",fill:keep?"forwards":"none"})}
  function again(){return; /* Joy, Dec 30, 2026: no more flying star; the title is lit once and stays lit */ setTimeout(function(){if(document.hidden||scrollY>innerHeight*.6||performance.now()-(window.tsWandAt||-1e6)<4000){again();return} /* while the star follows the wand (ts-wand.js) it does not fly alone */fly(-52,106,3600,function(e){flash(e,false)},again)},12000)}
  /* the opening */
  /* the first line as separate letters, laid exactly over the drawing */
  var kids=KID.map(function(k,i){var e=document.createElement("span"),g=new Image();e.className="sl-k";/* on computers "Kids'" and "Stories" stand a little further apart (Joy, Dec 25, 2026) */e.style.cssText="left:"+(k[0]+(innerWidth>760?(i<5?-1.9:1.9):0))+"%;top:"+k[1]+"%;width:"+k[2]+"%;height:"+k[3]+"%;opacity:0";g.alt="";g.src="assets/slogan/k"+i+".webp";e.appendChild(g);
    if(k.length>4){var w=document.createElement("i");w.className="tw";w.style.cssText="left:"+k[4]+"%;top:"+k[5]+"%;width:"+(i>4?47:62.5)+"%;clip-path:"+(i>4?"polygon(52.2% 3.4%,64.9% 32.1%,99.3% 34.3%,74.6% 58.2%,73.1% 95.5%,47.8% 76.9%,17.2% 96.3%,29.1% 61.9%,1.1% 46.3%,37.3% 33.6%)":"polygon(48.8% 1.7%,60.4% 27.1%,99.6% 23.3%,77.1% 48.3%,82.9% 86.7%,54.6% 73.3%,27.9% 98.3%,31.2% 63.8%,0.8% 49.6%,36.2% 34.6%)")+";"+(i>4?"animation-delay:-.9s!important":"");if(i>4)w.style.setProperty("animation-delay","-.9s","important");e.appendChild(w)}
    one.appendChild(e);return e});
  var world=new Image();world.className="sl-w";world.alt="";world.src="assets/slogan/world.webp";two.appendChild(world);
  var playing=[];
  function play(){var j=one.offsetHeight*.13,M=moves(j);kids.forEach(function(e,i){e.style.opacity=1;
    e.animate([{opacity:0,transform:"translateY(-"+j*5+"px) rotate("+(i%2?20:-20)+"deg)"},{opacity:1,transform:"translateY(0) scale(1.12,.84)",offset:.6},{transform:"translateY(-"+j*.6+"px)",offset:.8},{opacity:1,transform:"none"}],{duration:760,delay:i*70,easing:"ease-out",fill:"backwards"}).onfinish=function(){
      playing.push(e.animate(M[PLAY[i][0]],{duration:PLAY[i][1]*1000,iterations:Infinity,easing:"ease-in-out"}))}})}
  /* rest while the title is scrolled out of view */
  if(window.IntersectionObserver)new IntersectionObserver(function(v){playing.forEach(function(a){v[0].isIntersecting?a.play():a.pause()})}).observe(one);
  function open(){one.classList.add("kids");root.classList.remove("slx");play();
  setTimeout(function(){fly(-5,106,2900,function(e){flash(e,true)},function(){setTimeout(function(){two.classList.remove("dim");two.classList.add("lit");L.forEach(function(e){e.getAnimations().forEach(function(a){a.cancel()})});again()},700)},true)},120)}
  /* wait until the page is there and somebody is looking, so nobody misses the star */
  two.classList.add("dim");var w0=Date.now();(function ready(){if(document.hidden||document.getElementById("tsMe")||(!Array.prototype.every.call(one.parentNode.querySelectorAll("img"),function(i){return i.complete})&&Date.now()-w0<2500)){setTimeout(ready,60);return}open()})();
})();
})();
