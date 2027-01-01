/* My page: one panel that slides in over any page, like Poki (Joy, Dec 25, 2026).
   Signed in: the child's own page from the account (new-website/my-page.html?panel).
   Not signed in: the little profile kept on this device (book.html#me-panel), with a Log in button. */
(function(){
var was="",onshut=null;
/* phones: nothing may stick out sideways, or the whole page (and this panel) becomes wider than the screen */
var st=document.createElement("style");st.textContent="html,body{overflow-x:clip;max-width:100vw}";(document.head||document.documentElement).appendChild(st);
function signedIn(){return false;try{return !!JSON.parse(localStorage.getItem("ts.family.session")||"null")}catch(e){return false}}
function shut(){var f=document.getElementById("tsMe");if(!f)return;f.remove();document.documentElement.style.overflow=was;var c=onshut;onshut=null;if(c)c()}
function open(c){if(document.getElementById("tsMe"))return;onshut=c||null;was=document.documentElement.style.overflow;var f=document.createElement("iframe");f.id="tsMe";f.title="My page";f.allow="autoplay; microphone; camera";f.style.cssText="position:fixed;inset:0;z-index:4000;width:100%;height:100%;border:0;background:transparent;color-scheme:light";f.src=signedIn()?"new-website/my-page.html?panel":"book.html#me-panel";document.body.appendChild(f);document.documentElement.style.overflow="hidden";f.onload=function(){try{f.contentWindow.focus()}catch(e){}}}
window.TSPanel={open:open,shut:shut,signedIn:signedIn};
document.addEventListener("click",function(e){var p=e.target.closest&&e.target.closest('a[href="#login"]');if(p){e.preventDefault();e.stopPropagation();location.href="new-website/account.html#kids";return}var a=e.target.closest&&e.target.closest('a[href="#my-page"]');if(!a)return;e.preventDefault();e.stopPropagation();open()},true);
addEventListener("message",function(e){if(e.origin!==location.origin)return;var d=e.data;if(d==="tsMeClose")shut();else if(d==="tsMeOut")setTimeout(function(){history.replaceState(null,"",location.pathname);location.reload()},700);else if(d&&d.tsBun>0){document.querySelectorAll(".ufo-av img,#hmAcct img,#acct img").forEach(function(i){i.src="book-img/av/bunny-"+String(d.tsBun).padStart(2,"0")+"-256.webp"})}else if(d&&typeof d.tsGo==="string"){onshut=null;shut();location.href="book.html#"+encodeURIComponent(d.tsGo)}});
addEventListener("keydown",function(e){if(e.key==="Escape")shut()});
function first(){if(location.hash!=="#panel")return;history.replaceState(null,"",location.pathname+location.search);open()}
addEventListener("hashchange",first);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",first);else first();
})();
