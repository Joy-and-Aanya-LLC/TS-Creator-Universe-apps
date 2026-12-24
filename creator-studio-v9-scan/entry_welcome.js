function welcomeOpen(){
  const old=document.getElementById('tsEntry');if(old)old.remove();
  const box=document.createElement('div');box.id='tsEntry';
  box.setAttribute('style','position:fixed;inset:0;z-index:9000;background:#1d3a7a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;padding:24px;font-family:Nunito,system-ui,sans-serif');
  const btn=(label,color,fn)=>{const b=document.createElement('button');b.textContent=label;b.setAttribute('style','min-width:260px;min-height:76px;border:0;border-radius:999px;background:'+color+';color:#fff;font:900 26px Grandstander,Nunito,sans-serif;box-shadow:0 6px 0 rgba(0,0,0,.25);cursor:pointer');b.onclick=fn;return b};
  const close=()=>box.remove();
  const ready=()=>{close();go('home')};
  const help=()=>{
    box.innerHTML='';
    const v=document.createElement('video');v.src='media/prepare-your-pages.mp4';v.controls=true;v.playsInline=true;v.setAttribute('style','max-width:92vw;max-height:70vh;border-radius:18px;background:#000');
    const go2=btn('Start',"#ff9330",()=>{close();go('home')});
    box.append(v,go2);
  };
  const t=document.createElement('p');t.textContent='Ready?';t.setAttribute('style','color:#fff;font:900 34px Grandstander,Nunito,sans-serif;margin:0');
  box.append(t,btn('Ready','#ff9330',ready),btn('Help','#2a8ce8',help));
  document.body.appendChild(box);
}
