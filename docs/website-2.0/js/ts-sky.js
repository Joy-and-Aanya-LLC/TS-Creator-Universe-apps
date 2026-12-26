/* The painted yellow stars of the sky on the homepage twinkle (Joy, Dec 25, 2026).
   assets/sky-hero-calm.webp is the same sky without them; assets/sky-stars.webp holds the same painted stars, cut out.
   P: left, top, width, height in the picture (1774 x 887), then left, top in the sheet. The page starts with the sky without stars; this script puts them in. */
(function start(){
if(!document.querySelector(".h2-hero")){if((start.n=(start.n||0)+1)<200)setTimeout(start,50);return}
var P=[[94,32,57,55,2,2],[1672,35,56,55,61,2],[40,350,56,54,119,2],[1508,289,51,50,177,2],[1377,664,48,48,230,2],[164,688,52,50,280,2],[1673,761,48,46,334,2],[438,791,48,46,2,59],[920,785,42,40,52,59],[293,172,36,35,96,59],[31,530,26,26,134,59],[40,804,24,24,162,59],[487,111,24,23,188,59],[1231,147,24,23,214,59],[1419,806,21,21,240,59],[824,830,24,23,263,59],[1400,29,21,20,289,59],[195,107,19,20,312,59],[1371,438,20,20,333,59],[95,552,20,20,355,59],[1107,120,18,19,377,59],[1271,423,19,19,397,59],[1189,677,19,19,2,107],[714,89,18,18,23,107],[1731,582,17,18,43,107],[42,30,16,17,62,107],[1732,319,17,17,80,107],[213,336,18,17,99,107],[1565,556,16,17,119,107],[1001,574,16,17,137,107],[408,581,17,17,155,107],[236,838,16,17,174,107],[779,22,17,16,192,107],[40,134,17,16,211,107],[1404,169,16,16,230,107],[679,182,16,16,248,107],[828,200,16,16,266,107],[1458,387,16,16,284,107],[555,755,16,16,302,107],[1057,791,16,16,320,107],[1014,847,16,16,338,107],[1587,24,15,15,356,107],[289,27,16,15,373,107],[922,28,15,15,391,107],[1276,49,14,15,2,128],[546,232,15,15,18,128],[154,268,14,15,35,128],[866,272,15,15,51,128],[315,277,15,15,68,128],[725,333,15,15,85,128],[278,438,14,15,102,128],[267,633,17,15,136,128],[636,654,14,15,155,128],[696,686,16,15,171,128],[256,729,15,15,189,128],[1048,23,15,14,206,128],[1057,190,11,12,223,128],[1671,381,11,12,236,128],[788,621,15,14,249,128],[726,835,12,12,266,128],[389,846,15,14,280,128],[863,81,12,11,297,128],[383,311,10,11,311,128],[31,384,12,11,323,128],[1100,422,11,11,337,128],[1462,618,11,11,350,128],[515,670,11,11,363,128],[665,776,11,11,376,128],[497,358,10,10,389,128],[395,436,11,10,401,128],[903,607,11,10,2,145],[1303,663,10,10,15,145],[1735,835,10,10,27,145],[1362,847,10,10,39,145]];
var hero=document.querySelector(".h2-hero");if(!hero||!hero.animate)return;var still=matchMedia("(prefers-reduced-motion: reduce)").matches;
var calm=new Image(),sheet=new Image(),n=0;function go(){if(++n<2)return;
  var box=document.createElement("div"),pic=document.createElement("div"),all=[];box.className="sk-box";pic.className="sk-pic";box.setAttribute("aria-hidden","true");
  P.forEach(function(p,i){var r=function(k){var v=Math.sin(i*127.1+k*311.7)*43758.5453;return v-Math.floor(v)},e=document.createElement("i"),big=p[2]>30;
    e.style.cssText="left:"+p[0]+"px;top:"+p[1]+"px;width:"+p[2]+"px;height:"+p[3]+"px;background-position:-"+p[4]+"px -"+p[5]+"px";pic.appendChild(e);
    var T=(big?2600:1500)+r(1)*2400,low=big?.3:.08,up=big?1.18:1.5,t=(r(2)<.5?-1:1)*(big?12:20);
    if(!still)all.push(e.animate([{opacity:1,transform:"none"},{opacity:low,transform:"scale("+(big?.72:.5)+")",offset:.3+r(3)*.15},{opacity:1,transform:"scale("+up+") rotate("+t+"deg)",offset:.72},{opacity:1,transform:"none"}],{duration:T,delay:-r(4)*T,iterations:Infinity,easing:"ease-in-out"}))});
  box.appendChild(pic);hero.insertBefore(box,hero.firstChild);hero.classList.add("sk-on");
  /* same place as the picture: background-size cover, center top */
  function fit(){var w=box.clientWidth,h=box.clientHeight,z=Math.max(w/1774,h/887);pic.style.transform="translateX("+(w-1774*z)/2+"px) scale("+z+")"}
  fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(box);else addEventListener("resize",fit);
  if(window.IntersectionObserver)new IntersectionObserver(function(v){all.forEach(function(a){v[0].isIntersecting?a.play():a.pause()})}).observe(hero)}
calm.onload=sheet.onload=go;calm.src="assets/sky-hero-calm-2.webp";sheet.src="assets/sky-stars.webp";
})();
