/* The children's hair on the UFO and the ears of the drawing bunny wave softly all the time (Joy, Dec 25, 2026).
   assets/ufo-hair.png and assets/bunny-ears.png: red = how far a spot may move (0 on faces and clothes, most at the tips), green = its own rhythm.
   Without WebGL, or with "reduce motion" on, the still picture stays. Pauses when it is out of sight. The capes are in ts-cape.js. */
(function start(){
var u=document.querySelector(".ufo-flight"),b=[].filter.call(document.querySelectorAll(".ts-hphone"),function(x){return x.offsetParent!==null})[0];
if(!u||!b){if((start.n=(start.n||0)+1)<200)setTimeout(start,100);if(!u||start.n<200)return}
if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
wave(u,"assets/ufo-friends-e559982fad.webp","assets/ufo-hair.png",1,null);
if(b)wave(b,"assets/hero-bunny-m.webp","assets/bunny-ears.png",3,b.querySelector(".hp-phone"));
/* box: the element that shows the picture; img: its <img>, or null when the picture is the background of the box */
function wave(box,picSrc,mapSrc,amp,img){
var pic=new Image(),map=new Image(),n=0,tx=[];pic.onload=map.onload=function(){if(++n===2)go()};pic.src=picSrc;map.src=mapSrc;
function go(){
  var c=document.createElement("canvas"),g=c.getContext("webgl",{premultipliedAlpha:true,alpha:true,antialias:false});if(!g)return;
  c.className="ts-hair";c.setAttribute("aria-hidden","true");c.style.cssText="position:absolute;left:0;top:0;width:100%;height:auto;max-width:none;pointer-events:none;"+(img?"":"z-index:-1");
  function sh(t,s){var o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o}
  var p=g.createProgram();g.attachShader(p,sh(g.VERTEX_SHADER,"attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}"));
  g.attachShader(p,sh(g.FRAGMENT_SHADER,"precision highp float;varying vec2 v;uniform sampler2D P,M;uniform float t,A;void main(){vec4 m=texture2D(M,v);float f=m.g*20.;float x=sin(t*1.9+f-v.y*17.)*.75+sin(t*3.1+f*1.7-v.y*30.)*.3+.15;float y=sin(t*2.3+f*1.3-v.x*24.)*.55;gl_FragColor=texture2D(P,v-A*m.r*vec2(x*.0095,y*.0125));}"));
  g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))return;g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);var a=g.getAttribLocation(p,"a");g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  function tex(i,src,pre){g.activeTexture(g.TEXTURE0+i);var x=tx[i]||(tx[i]=g.createTexture());g.bindTexture(g.TEXTURE_2D,x);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,pre);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,src);[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k,g.LINEAR)});[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T].forEach(function(k){g.texParameteri(g.TEXTURE_2D,k,g.CLAMP_TO_EDGE)})}
  tex(1,map,false);g.uniform1i(g.getUniformLocation(p,"P"),0);g.uniform1i(g.getUniformLocation(p,"M"),1);g.uniform1f(g.getUniformLocation(p,"A"),amp);var T=g.getUniformLocation(p,"t"),w0=0,seen=true,last=0;
  function fit(){var w=Math.min(1800,Math.round((img||box).offsetWidth*Math.min(3,window.devicePixelRatio||1)));if(!w||w===w0)return;w0=w;c.width=w;c.height=Math.round(w*pic.naturalHeight/pic.naturalWidth);
    /* the picture is first drawn at the size it is shown, so it stays as sharp as before */
    var k=document.createElement("canvas"),q=k.getContext("2d");k.width=c.width;k.height=c.height;q.imageSmoothingQuality="high";q.drawImage(pic,0,0,k.width,k.height);tex(0,k,true);g.viewport(0,0,c.width,c.height);draw(performance.now())}
  function draw(now){g.uniform1f(T,now/1000);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);g.drawArrays(g.TRIANGLE_STRIP,0,4)}
  fit();if(!w0)return setTimeout(go,500);
  box.style.isolation="isolate";if(img){img.parentNode.insertBefore(c,img.nextSibling);place()}else box.insertBefore(c,box.firstChild);box.classList.add("has-hair");
  function place(){if(img){c.style.left=img.offsetLeft+"px";c.style.top=img.offsetTop+"px";c.style.width=img.offsetWidth+"px"}}
  c.addEventListener("webglcontextlost",function(){seen=false;c.remove();box.classList.remove("has-hair")});
  if(window.ResizeObserver)new ResizeObserver(all).observe(img||box);addEventListener("resize",all);function all(){fit();place()};
  if(window.IntersectionObserver)new IntersectionObserver(function(v){var s=v[v.length-1].isIntersecting;if(s&&!seen){seen=true;requestAnimationFrame(tick)}else seen=s}).observe(box);
  function tick(now){if(!seen)return;if(now-last>30){last=now;draw(now)}requestAnimationFrame(tick)}
  requestAnimationFrame(tick);
}
}
})();
