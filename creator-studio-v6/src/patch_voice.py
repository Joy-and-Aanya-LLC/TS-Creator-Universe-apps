# Voice fixes for the animation book (Dec 2026): H.264+AAC first, keep the audio graph running, warn when the video has no sound.
import sys
OLD_VT="const VIDEO_TYPES=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus','video/webm'];"
NEW_VT=("// H.264+AAC first (plays everywhere). Plain 'video/mp4' last: in Chrome it means VP9+Opus inside MP4, which iPhone/QuickTime play with no sound.\n"
"const VIDEO_TYPES=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2','video/webm;codecs=vp8,opus','video/webm;codecs=vp9,opus','video/webm','video/mp4'];")
HELP=("async function hasSound(b){const AC=window.AudioContext||window.webkitAudioContext;if(!AC||!b)return null;const c=new AC();"
"try{const ab=await b.arrayBuffer();const buf=await new Promise((res,rej)=>{const p=c.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)});"
"let pk=0;for(let ch=0;ch<buf.numberOfChannels;ch++){const d=buf.getChannelData(ch);for(let i=0;i<d.length;i+=50){const v=Math.abs(d[i]);if(v>pk)pk=v}}return pk>.01}"
"catch(_){return null}finally{try{c.close()}catch(_){}}}\n")
def sub(s,a,b,n=1):
    c=s.count(a)
    if c!=n: sys.exit(f'patch_voice: expected {n} of {a[:70]!r}, found {c}')
    return s.replace(a,b)
s=sub(s,OLD_VT,NEW_VT)
s=sub(s,"async function decodeAll(",HELP+"async function decodeAll(")
if "mix.connect(dest);" in s:   # v4+ : already has a mix node
    s=sub(s,"const mix=ctx.createGain();mix.connect(dest);",
          "const mix=ctx.createGain();mix.connect(dest);try{const ka=ctx.createGain();ka.gain.value=.0001;mix.connect(ka);ka.connect(ctx.destination)}catch(_){}")
else:                           # v2/v3: sources went straight to dest
    s=sub(s,"const dest=ctx.createMediaStreamDestination();const sw=swooshBuf(ctx);",
          "const dest=ctx.createMediaStreamDestination();const sw=swooshBuf(ctx);const mix=ctx.createGain();mix.connect(dest);try{const ka=ctx.createGain();ka.gain.value=.0001;mix.connect(ka);ka.connect(ctx.destination)}catch(_){}")
    s=sub(s,"gn.gain.value=1.15;src.connect(gn).connect(dest);","gn.gain.value=1.15;src.connect(gn).connect(mix);")
    s=sub(s,"gn.gain.value=.22;n.connect(gn).connect(dest);","gn.gain.value=.22;n.connect(gn).connect(mix);")
# sound check before showing the result
s=sub(s,"  ANIM={video,audio",
      "  let warn='';if(P.some(k=>recOf(k))&&!P.some(k=>bufs[k]))warn='We could not hear the voice recordings on this device, so the video has no sound. Tap \"Change a recording\" and record the pages again.';\n"
      "  else if(P.some(k=>bufs[k])&&(await hasSound(video))===false)warn='This video came out with no sound on this device. Please tap \"Make it again\". If it is still quiet, use Safari on iPhone/iPad or Chrome on a computer.';\n"
      "  ANIM={video,audio")
s=sub(s,"AN={stage:'done',video,audio,",
      "AN={stage:'done',warn,video,audio,")
s=sub(s,"<p style=\"margin:0;font-weight:700\">${I('check')} Your animation book is ready!</p>",
      "${AN.warn?`<p style=\"margin:0;font-weight:700;color:#b42318\" role=\"alert\">${esc(AN.warn)}</p><button class=\"btn btn-white\" data-act=\"animmake\">Make it again</button>`:`<p style=\"margin:0;font-weight:700\">${I('check')} Your animation book is ready!</p>`}")
