/* ========== Dec 16 2026 (v6): Star Bunny talks (layered art, moving mouth) ==========
   - Welcome screen when the app opens (one big talking bunny, "Let's start!").
   - Story Map: one question per screen, the bunny explains it, "I did it!" moves on.
   - Lessons page: the bunny tells the 4 things in every lesson before the lesson buttons show.
   Voice: a recorded MP3 when there is one, else the browser's own voice.
   Recorded voice: put each clip in the audio/ folder next to index.html, named as in BUN_FILES
   (audio/01-welcome.mp3 ... audio/27-lesson8-done.mp3, same numbers as the recording script).
   The app finds them by itself; the mouth then follows the recording. */
const BUN_FILES=[['welcome','01-welcome'],['lessons','02-lessons'],['lesson1','03-lesson1'],['who','04-who'],['when','05-when'],['where','06-where'],['doing','07-doing'],['problem','08-problem'],['tries','09-tries'],['silence','10-silence'],['aha','11-aha'],['l1end','12-lesson1-end'],['ok1','13-lesson1-done'],
  ...[2,3,4,5,6,7,8].flatMap((n,i)=>[['les'+n,(14+i*2)+'-lesson'+n],['ok'+n,(15+i*2)+'-lesson'+n+'-done']]),['recnow','28-record-now'],['vidnow','29-video-now'],
  ['les2how','30-lesson2-how'],['les2opt1','31-lesson2-option1'],['les2opt2','32-lesson2-option2'],['les2pick','33-lesson2-decide'],['les2go1','34-lesson2-go-option1'],['les2go2','35-lesson2-go-option2'],['waiting','72-waiting'],['les2rule','73-lesson2-remember'],['waiting2','74-lesson2-waiting'],
  ['step_scan','75-step-scan'],['step_rec','76-step-read-aloud'],['step_anim','77-step-video'],['step_l8review','78-lesson8-review'],['step_l8check','79-lesson8-check'],
  ['step_l8pub','80-lesson8-publish'],['step_l8talk','81-lesson8-author-talk'],['step_l8photo','82-lesson8-photo'],
  ...[1,2,3,4,5,6,7].map(n=>['ldone'+n,(82+n)+'-lesson'+(n+1)+'-done-short']),...[0,1,2,3,4,5,6,7].map(n=>['lesgo'+n,(90+n)+'-go-to-lesson'+(n+1)]),['lesauthor','98-you-are-an-author'],
  ['les3de','36-lesson3-dedication'],['les3gift','99-lesson3-gift'],['les3think','100-lesson3-who-to-surprise'],['les3map','104-lesson3-story-map'],['gametime','102-catch-a-book'],['les4ti','37-lesson4-title'],['les5fc','38-lesson5-cover'],['les6au','39-lesson6-author'],['les7bc','40-lesson7-back'],['les8talk','41-lesson8-talk'],
  ...Array.from({length:15},(_,i)=>['pg'+(i+4),(42+i)+'-page-'+String(i+4).padStart(2,'0')]),...Array.from({length:15},(_,i)=>['pg'+(i+4)+'b',(57+i)+'-page-'+String(i+4).padStart(2,'0')+'-draw-write'])];
const BUN_MP3={};
BUN_FILES.forEach(([k,f])=>{const u='audio/'+f+'.mp3';try{fetch(u,{method:'HEAD',cache:'no-cache'}).then(r=>{if(r.ok&&!/text\/html/.test(r.headers.get('content-type')||''))BUN_MP3[k]=u}).catch(()=>{})}catch(_){}});
const BUN_SAY={
  lesson1:"Let's play! Let's make Lesson 1. Today, our goal is to finish your story map.",
  l1end:"Congratulations! You finished Lesson 1. You finished your Story Map. Let's save your story!",
  ok1:'Lesson 1 done!',ok2:"Let's give yourself a round of applause. Thank you for your hard work today. In lesson 3 we will begin to create our first special page: Dedication Page. You can discuss with your family or good friend who your book is dedicated to before the next lesson.",ok3:"Congratulations! You finished Lesson 3. Let's save your work, or go on to Lesson 4!",ok4:"Congratulations! You finished Lesson 4. Let's save your work, or go on to Lesson 5!",ok5:"Congratulations! You finished Lesson 5. Let's save your work, or go on to Lesson 6!",ok6:"Congratulations! You finished Lesson 6. Let's save your work, or go on to Lesson 7!",ok7:"Congratulations! You finished Lesson 7. Let's save your work, or go on to Lesson 8!",
  /* Lessons 2-8 (Joy, Dec 16 2:31 PM): a warm hello first, then Star Bunny teaches each page with examples */
  les2:"Welcome, Young Authors! Today is a very exciting day because today we begin creating the first story page of your book. Today, our goal is to finish 3 pages. Raise your hand if your story is completed.",
  les2rule:"Now, we will create your first story pages. Before you start drawing and writing, please remember: 1. Keep your drawing and writing away from the edges of the page. 2. Leave enough space around the page so nothing gets cut off during printing. 3. Remember to add the page number and keep it away from the edge as well. 4. Check your page before moving on: Is everything easy to see and inside the safe area?",
  les3:"Welcome, Young Authors! Today is a very exciting day! You will make a special decision—who you want to dedicate your book to. Today, our goal is to finish 7 pages.",
  les4:"Hi, my dear young authors! Welcome to Lesson 4. Today we will create your full title page, and pages 7, 8 and 9 of your book. Let's begin!",
  les5:"Hi, my dear young authors! Welcome to Lesson 5. Today we will create your front cover, and pages 10, 11 and 12 of your book. Let's begin!",
  les6:"Hi, my dear young authors! Welcome to Lesson 6. Today we will create your About the Author page, and pages 13, 14 and 15 of your book. Let's begin!",
  les7:"Hi, my dear young authors! Welcome to Lesson 7. Today we will create your back cover, and pages 16, 17 and 18 of your book. Let's begin!",
  les2how:"Look at your story. Who is the character? Then you can start drawing your who. Draw on page 1, and write on page 2. Or, you can draw and write on the same page. You have two options!",
  les2opt1:"Option 1: draw on one page, and write on the next page. Drawing on the left, writing on the right. Your story needs only 9 sentences. Look at these examples.",
  les2opt2:"Option 2: draw and write on the same page. Your story has 18 pages, one sentence on each page. Look at these examples.",
  les2pick:"Which one do you like, Option 1 or Option 2? Tell me your decision!",
  waiting:"When you finish, click I finished, and we will move forward. I'm waiting for you!",
  waiting2:"Click I finished when you finish your 3 story pages!",
  les2go1:"Great choice! Draw on one page, and write on the next page. It's your turn to create! Make pages 1, 2 and 3. Let's play the Creating in Silence game! Please click Next to start.",
  les2go2:"Great choice! Draw and write on the same page. It's your turn to create! Make pages 1, 2 and 3. Let's play the Creating in Silence game! Please click Next to start.",
  les3de:"Let us see what other young authors created. Now it's time for you to create your dedication page! Click I finished when you are done.",
  les3map:"Now create three more story pages: pages 4, 5 and 6. Look at your Story Map. Your whole story has 18 pages. Ready to create yours? OK, click the button below, and we'll play our Creating in Silence game.",
  les3gift:"Your book could be a gift for someone you love, such as your mom, dad, grandparents, brother, sister, teacher, best friend, or even your pet!",
  les3think:"Think about someone who makes your life brighter or inspires you. Who would you like to surprise with your very own published book?",
  gametime:"Catch a Book! When you feel tired, we have a game for you. Tap a falling bunny, and read a book!",
  les4ti:"First, your full title page. Write your book title and your full name, and draw a picture. No page number on this page!",
  les5fc:"First, your front cover. Write your book title and your full name. Draw a big picture, and color the whole background. No page number!",
  les6au:"First, your About the Author page. Draw yourself! Write your full name, how old you are, and what you love. No page number!",
  les7bc:"First, your back cover. Write three sentences about your story, and three sentences about you. Leave the bottom corner empty for the barcode, and color the whole background!",
  les8talk:"Then practice your author talk. Say your name and how old you are. Say the name of your book, what it is about, and your favorite part. Then say: Read my book!",
  pg4:"Page 4 is a writing page. Write one sentence about your drawing on page 3.",
  pg5:"Page 5 is a drawing page. Look at your Story Map: when and where. Draw the place where your story happens. Make it big, and use lots of colors!",
  pg6:"Page 6 is a writing page. Write when and where your story happens. Like this: It is 3:40 in the afternoon. The bunnies are in classroom 101. Now it's your time to create! Let's play the Creating in Silence game! Please click Next to start.",
  pg7:"Page 7 is a drawing page. Look at your Story Map: What are your characters doing? Draw it! Make it big, and use lots of colors!",
  pg8:"Page 8 is a writing page. Write what your characters are doing on page 7.",
  pg9:"Page 9 is a drawing page. Draw what your characters do next. Make it big, and use lots of colors! Now it's your time to create! Let's play the Creating in Silence game! Please click Next to start.",
  pg10:"Page 10 is a writing page. Write one sentence about your drawing on page 9.",
  pg11:"Page 11 is a drawing page. Look at your Story Map: the problem. Uh oh! What goes wrong? Draw it! Make it big, and use lots of colors!",
  pg12:"Page 12 is a writing page. Write down the problem. Now it's your time to create! Let's play the Creating in Silence game! Please click Next to start.",
  pg13:"Page 13 is a drawing page. Look at your Story Map: Try 1, Try 2, and Try 3. How do your characters try to fix the problem? Draw it! Make it big, and use lots of colors!",
  pg14:"Page 14 is a writing page. Write how your characters try to fix the problem.",
  pg15:"Page 15 is a drawing page. Draw more of the tries. Make it big, and use lots of colors! Now it's your time to create! Let's play the Creating in Silence game! Please click Next to start.",
  pg16:"Page 16 is a writing page. Write one sentence about your drawing on page 15.",
  pg17:"Page 17 is a drawing page. Look at your Story Map: the Aha moment! What did your characters learn? Draw it! Make it big, and use lots of colors!",
  pg18:"Page 18 is a writing page. Write what your characters learned. This is your last story page! Now it's your time to create! Let's play the Creating in Silence game! Please click Next to start.",
  pg4b:"Page 4. Draw and write on the same page. Look at your Story Map: when and where. When and where does your story happen? Write one sentence, and draw a picture for it.",
  pg5b:"Page 5. Draw and write on the same page. What happens next? Write one sentence, and draw a picture for it.",
  pg6b:"Page 6. Draw and write on the same page. What happens next? Write one sentence, and draw a picture for it. Now it's your time to create! Let's play the Creating in Silence game! Please click Next to start.",
  pg7b:"Page 7. Draw and write on the same page. Look at your Story Map: What are your characters doing? Write one sentence, and draw a picture for it.",
  pg8b:"Page 8. Draw and write on the same page. What happens next? Write one sentence, and draw a picture for it.",
  pg9b:"Page 9. Draw and write on the same page. What happens next? Write one sentence, and draw a picture for it. Now it's your time to create! Let's play the Creating in Silence game! Please click Next to start.",
  pg10b:"Page 10. Draw and write on the same page. Look at your Story Map: the problem. Uh oh! What goes wrong? Write one sentence, and draw a picture for it.",
  pg11b:"Page 11. Draw and write on the same page. What happens next? Write one sentence, and draw a picture for it.",
  pg12b:"Page 12. Draw and write on the same page. What happens next? Write one sentence, and draw a picture for it. Now it's your time to create! Let's play the Creating in Silence game! Please click Next to start.",
  pg13b:"Page 13. Draw and write on the same page. Look at your Story Map: Try 1, Try 2, and Try 3. How do your characters try to fix the problem? Write one sentence, and draw a picture for it.",
  pg14b:"Page 14. Draw and write on the same page. What happens next? Write one sentence, and draw a picture for it.",
  pg15b:"Page 15. Draw and write on the same page. What happens next? Write one sentence, and draw a picture for it. Now it's your time to create! Let's play the Creating in Silence game! Please click Next to start.",
  pg16b:"Page 16. Draw and write on the same page. Look at your Story Map: the Aha moment! What did your characters learn? Write one sentence, and draw a picture for it.",
  pg17b:"Page 17. Draw and write on the same page. What happens next? Write one sentence, and draw a picture for it.",
  pg18b:"Page 18. Draw and write on the same page. What happens next? Write one sentence, and draw a picture for it. This is your last story page! Now it's your time to create! Let's play the Creating in Silence game! Please click Next to start.",
  recnow:"Great job! Now read your pages out loud. I'm listening!",vidnow:"Wonderful reading! Now let's make your animation! Do you want to circle your characters and choose how they move? Or should I make it for you?",
  les8:"Hi, my dear young authors! Welcome to Lesson 8, our last lesson! Your book is almost ready. Today we look at every page, listen to your audio book, and watch your animation. Then we publish your book!",ok8:'Congratulations, young creator! You turned your imagination into a real book. You are an author. You are a creator!',
  welcome:"Hi, young creator! I'm Star Bunny. Welcome to Tiny Star! Together, we will turn your ideas into a real book. Let's start!",
  lessons:"You will make your own 23-page storybook in 8 lessons! In every lesson, you will do 4 things. Draw and write your pages. Scan and send them. Record your voice. And make your animation!",
  who:"Who is in your story? Is it a boy or a girl? A bunny or a fox? How tall are they? What does their face look like? Big eyes? What color is their hair? What color is their skin? In my story, there are three little bunnies: Amy, Eva, and Josie! Here are some words to help you. Write it down on your paper. If you don't know how to write it, draw your character! Now it's your time to write.",
  when:"When does your story happen? Is it spring, summer, autumn, or winter? Is it in the morning, at noon, in the afternoon, in the evening, or at midnight? What time is it? 3:35 a.m.? 7:45 p.m.? In my story, it is 3:40 in the afternoon. Here are some words to help you. Write it down on your paper. If you don't know how to write it, draw it! Now it's your time to write.",
  where:"Where does your story happen? At school, in Room 101, or in the gym? In the woods? What is the name of the woods? On an island? What is the name of the island? What does it look like? In my story, the bunnies are in classroom 101. Here are some words to help you. Write it down on your paper. If you don't know how to write it, draw the place! Now it's your time to write.",
  doing:"What are your characters doing? Are they playing a game? Going on a trip? Baking a cake? In my story, Amy, Eva, and Josie are learning to write stories. Here are some words to help you. Write it down on your paper. If you don't know how to write it, draw it! Now it's your time to write.",
  problem:"Uh oh! Every story needs a problem. What goes wrong? Did something get lost? Did something break? Is someone scared, sad, or stuck? In my story, suddenly, all the crayons and markers disappear! Here are some words to help you. Write it down on your paper. If you don't know how to write it, draw it! Now it's your time to write.",
  tries:"Now your characters try to fix the problem. They try three times! The first two tries do not work. The third try works! Listen to my story. Try 1: Amy, Eva, and Josie look in every corner of the classroom. No crayons! Oh no, it did not work. Try 2: They go to find the teacher. But the teacher is not there, and nobody can help. Oh no, it did not work again! Try 3: They find a stool with a hole in it. A bunny hole! They hop inside, and they find lots and lots of crayons, markers, and stickers! Hooray, it worked! Now it's your turn. Let's play the Creating in Silence game! Please click Next to start.",
  silence:"Now we're going to play a game called \"Creating in Silence.\" For the next 5 minutes, or 7 minutes, 10 minutes our classroom will be completely quiet so you can focus on your own ideas. This is your chance to let your imagination grow! Remember: No talking. If you really want to talk, write it down. Keep creating your story pages until the timer is up. Take a deep breath... and let the silence help your imagination. Ready? Let's begin!",
  aha:"Congratulations! You have done your Try, Try, Try. We are almost there! Now it's time to create the last part of your story: the Aha moment. Aha! What did you learn from your story? In my story, the bunnies learned: don't give up, keep trying! What did your characters learn? To be kind? To be brave? To help a friend? Here are some words to help you. Write your aha moment on your paper. If you don't know how to write it, draw it! Now it's your time to write."};
const BUN_MAP=[['who','WHO','🧒',['boy','girl','bunny','fox','tall','tiny','big eyes','curly hair','brave','kind']],
  ['when','WHEN','🕒',['spring','summer','autumn','winter','morning','noon','evening','midnight','3:35 a.m.','7:45 p.m.']],
  ['where','WHERE','🏡',['school','Room 101','gym','woods','island','sunny','dark','tall trees','sandy beach','quiet']],
  ['doing','WHAT ARE THEY DOING?','🎈',['playing','learning','baking','reading','swimming','exploring','building','dancing']],
  ['problem','PROBLEM','😮',['lost','broken','stuck','scared','sad','disappear','a big storm','missing']],
  ['tries','3 TRIES','💡',null,'Next'],
  ['silence','CREATE IN SILENCE','🤫',null,'Start!'],
  ['try1','TRY 1','1️⃣',['looked','searched','every corner','not there','oh no!','it did not work']],
  ['try2','TRY 2','2️⃣',['asked','a friend','the teacher','nobody','again','oh no!']],
  ['try3','TRY 3','3️⃣',['found','a secret door','a hole','hopped','lots and lots','hooray!','it worked!']],
  ['did','I DID IT!','⭐',null],
  ['aha','AHA MOMENT','🌟',["don't give up",'keep trying','be kind','be brave','help a friend','work together']]];
/* Tiny Star colours, no purple */
const BUN_MAPCOL=['#f4b52e','#ff9330','#f477a6','#2f9df4','#f7826e','#ffb31a','#2f9df4','#5fb3ef','#3cb371','#86c784','#ffb31a','#ff9330'];
const BUN_STEPS=[['✏️','Draw & write','draw','#ff9330'],['📷','Scan & send','scan','#2f9df4'],['🎤','Record','record','#f477a6'],['✨','Animate','animation','#3cb371']];
const BUN_SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
/* one play/pause button for Star Bunny on every screen (Joy, Dec 16 5:52 PM): pause shows while she talks; tap to pause, tap to go on, tap again when she is done to hear it again */
const BUN_PLAY='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l10-6.8c.6-.4.6-1.2 0-1.6l-10-6.8C8.9 3.9 8 4.4 8 5.2z" fill="currentColor"/></svg>';
const BUN_PAUSE='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4.5" width="4.4" height="15" rx="1.4" fill="currentColor"/><rect x="13.6" y="4.5" width="4.4" height="15" rx="1.4" fill="currentColor"/></svg>';
let BUN_PAUSED=null;
const bunPPOn=who=>!!(typeof BUNT!=='undefined'&&BUNT&&BUNT.who===who);
function bunPPHTML(who,act,cls){const on=bunPPOn(who);return `<button class="bunpp${cls?' '+cls:''}${on?' on':''}" data-who="${who}" data-act="${act}" aria-label="${on?'Pause Star Bunny':'Play Star Bunny'}">${on?BUN_PAUSE:BUN_PLAY}</button>`}
function bunPPSync(){document.querySelectorAll('.bunpp').forEach(b=>{const on=bunPPOn(b.dataset.who);if(b.dataset.on===String(on))return;b.dataset.on=on;b.classList.toggle('on',on);b.innerHTML=on?BUN_PAUSE:BUN_PLAY;b.setAttribute('aria-label',on?'Pause Star Bunny':'Play Star Bunny')})}

/* very old browsers have no element.animate: the bunny then just stands still */
if(!Element.prototype.animate)Element.prototype.animate=function(){return {cancel(){},finish(){}}};
/* the art: one blob URL per layer, made once */
const BUN_SRC={};
for(const k in BUN_ART){try{const b=atob(BUN_ART[k].d.split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);BUN_SRC[k]=URL.createObjectURL(new Blob([u],{type:'image/webp'}))}catch(_){BUN_SRC[k]=BUN_ART[k].d}}
function bunImg(k,cls,data,origin){const p=BUN_ART[k];
  return `<img src="${BUN_SRC[k]}" alt=""${cls?` class="${cls}"`:''}${data?` data-k="${data}"`:''} style="left:${p.x}%;top:${p.y}%;width:${p.w}%;height:${p.h}%${origin?`;transform-origin:${origin}`:''}">`}
function bunHTML(who){
  return `<div class="bun" data-who="${who}" role="img" aria-label="Star Bunny"><div class="bn-g bn-jump"><div class="bn-g bn-breath">
  ${bunImg('cape','bn-cape')}${bunImg('feet_pair')}${bunImg('torso_star')}
  <div class="bn-g bn-head">
    <div class="bn-g bn-earLp" style="transform-origin:35.6% 35.7%">${bunImg('ear_left','bn-earL','','50% 95%')}</div>
    <div class="bn-g bn-earRp" style="transform-origin:56.3% 35.7%">${bunImg('ear_right_floppy','bn-earR','','12% 92%')}</div>
    ${bunImg('head_blank')}
    <div class="bn-g bn-eyes" style="transform-origin:49.8% 47.96%">${['open','half_closed','happy_closed','surprised'].map(k=>bunImg('eyes_'+k,'',k)).join('')}</div>
    <div class="bn-g bn-mouth">${['rest','MBP','A','E','O','FV'].map(k=>bunImg('mouth_'+k,'',k)).join('')}</div>
  </div>
  ${bunImg('arm_left','bn-armL','','25% 95%')}${bunImg('arm_right','bn-armR','','75% 95%')}
  </div></div></div>`}

/* moving the bunny (every copy with that name on the page, so a re-render mid-talk is fine) */
const bunAll=who=>[...document.querySelectorAll(`.bun[data-who="${who}"]`)];
const bunRM=matchMedia('(prefers-reduced-motion: reduce)');
function bunMouth(who,m){bunAll(who).forEach(b=>b.querySelectorAll('.bn-mouth img').forEach(e=>e.style.visibility=e.dataset.k===m?'visible':'hidden'))}
function bunEyes(who,m){bunAll(who).forEach(b=>b.querySelectorAll('.bn-eyes img').forEach(e=>e.style.visibility=e.dataset.k===m?'visible':'hidden'))}
function bunAnim(who,sel,k,o){if(bunRM.matches)return;bunAll(who).forEach(b=>{const e=b.querySelector(sel);if(e)e.animate(k,o)})}
function bunWave(who){if(bunRM.matches)return;[['.bn-armL',-1],['.bn-armR',1]].forEach(([s,d])=>bunAnim(who,s,[{transform:'none'},{transform:`rotate(${-22*d}deg)`},{transform:`rotate(${8*d}deg)`},{transform:`rotate(${-22*d}deg)`},{transform:`rotate(${8*d}deg)`},{transform:'none'}],{duration:1300,easing:'ease-in-out'}))}
function bunHop(who,h=14,n=1){const k=[];for(let i=0;i<n;i++)k.push({transform:'none'},{transform:'translateY(1%) scale(1.03,.97)'},{transform:`translateY(-${h/5.6}%) scale(.98,1.03)`});k.push({transform:'none'});bunAnim(who,'.bn-jump',k,{duration:420*n,easing:'ease-in-out'})}
function bunNod(who){bunAnim(who,'.bn-head',[{transform:'none'},{transform:'translateY(2.2%) scaleY(.985)'},{transform:'translateY(-.4%)'},{transform:'none'}],{duration:420,easing:'ease-in-out'})}
function bunHappy(who,ms=1600){bunEyes(who,'happy_closed');setTimeout(()=>bunEyes(who,'open'),ms)}
(function bunBlink(){document.querySelectorAll('.bun .bn-eyes').forEach(e=>{const o=[...e.children].find(i=>i.style.visibility!=='hidden'&&i.dataset.k==='open')||(!e.querySelector('img[style*="visible"]')&&e.children[0]);if(o&&!bunRM.matches)e.animate([{transform:'scaleY(1)'},{transform:'scaleY(.12)'},{transform:'scaleY(1)'}],{duration:190,easing:'ease-in-out'})});setTimeout(bunBlink,2200+Math.random()*3300)})();
(function bunTwitch(){if(!bunRM.matches)document.querySelectorAll('.bun .bn-earL').forEach(e=>e.animate([{transform:'none'},{transform:'rotate(-8deg)'},{transform:'rotate(3deg)'},{transform:'none'}],{duration:600}));setTimeout(bunTwitch,5000+Math.random()*5000)})();

/* ---- lip sync from the words ---- */
function bunShapes(w){w=w.toLowerCase();const o=[];let i=0;
  while(i<w.length){const two=w.slice(i,i+2),c=w[i];let s=null,st=1;
    if(/^(oo|ou|ow|oa|ew|ue|wh)$/.test(two)){s='O';st=2}
    else if(/^(ee|ea|ie|ey)$/.test(two)){s='E';st=2}
    else if(/^(th|sh|ch)$/.test(two)){s='FV';st=2}
    else if(c==='a')s='A';else if(c==='e'||c==='i')s=(c==='e'&&i===w.length-1&&w.length>2)?null:'E';
    else if(c==='o'||c==='u'||c==='w'||c==='r')s='O';else if(c==='y')s=i===w.length-1?'E':null;
    else if('mbp'.includes(c))s='MBP';else if('fv'.includes(c))s='FV';else if('sztdcjx'.includes(c))s='FV';
    else if(/[0-9]/.test(c))s=['E','O','A'][+c%3];
    if(s&&o[o.length-1]!==s)o.push(s);i+=st}
  if(!o.length)o.push('A');while(o.length>6)o.splice(o.length>>1,1);return o}
function bunTokens(t){const r=[],re=/[A-Za-z0-9'\-]+/g;let m;while(m=re.exec(t))r.push({s:m.index,e:m.index+m[0].length,w:m[0],i:r.length});return r}
const bunDur=tok=>Math.max(170,tok.w.length*68)/.9;
let BUNV=[];const bunLoadV=()=>{try{BUNV=speechSynthesis.getVoices()}catch(_){}};
if('speechSynthesis'in window){bunLoadV();speechSynthesis.addEventListener?.('voiceschanged',bunLoadV)}
function bunVoice(){const L=BUNV.filter(v=>v.lang&&v.lang.replace('_','-').toLowerCase().startsWith('en'));
  for(const p of ['Samantha','Ava','Allison','Google US English','Aria','Jenny','Zira','Karen','Moira']){const v=L.find(v=>v.name.includes(p));if(v)return v}
  return L.find(v=>/en-US/i.test(v.lang))||L[0]}

/* one talk at a time. T = {id,who,key,toks,onWord,onEnd,onFail} */
let BUNT=null,BUN_RUN=0,BUN_AUDIO=null,BUN_CTX=null,BUN_RAF=0,BUN_MT=[];
function bunClearMouth(){BUN_MT.forEach(clearTimeout);BUN_MT=[]}
function bunWord(T,tok,d){if(BUNT!==T)return;T.cur=tok.i;bunClearMouth();const sh=bunShapes(tok.w),st=Math.max(55,d/sh.length);
  sh.forEach((s,i)=>BUN_MT.push(setTimeout(()=>bunMouth(T.who,s),i*st)));
  BUN_MT.push(setTimeout(()=>bunMouth(T.who,'MBP'),sh.length*st),setTimeout(()=>bunMouth(T.who,'rest'),sh.length*st+260));
  if(Math.random()<.16)bunAnim(T.who,'.bn-head',[{transform:'none'},{transform:'translateY(1%) rotate(1.5deg)'},{transform:'none'}],{duration:500});
  if(T.onWord)T.onWord(tok.i,T.toks.length)}
function bunStop(){BUN_RUN++;BUN_PAUSED=null;const T=BUNT;BUNT=null;bunClearMouth();cancelAnimationFrame(BUN_RAF);
  try{if('speechSynthesis'in window)speechSynthesis.cancel()}catch(_){}
  if(BUN_AUDIO){try{BUN_AUDIO.pause()}catch(_){}BUN_AUDIO=null}
  if(T){bunMouth(T.who,'rest');bunAll(T.who).forEach(b=>b.classList.remove('talking'))}bunPPSync()}
function bunEnd(T){if(BUNT!==T)return;BUNT=null;bunClearMouth();cancelAnimationFrame(BUN_RAF);bunMouth(T.who,'rest');bunAll(T.who).forEach(b=>b.classList.remove('talking'));bunNod(T.who);bunPPSync();if(T.onEnd)T.onEnd()}
/* silent = move the mouth with no sound (when the phone would not let the voice start) */
function bunTimed(T,from,untilEnd){let i=from;
  const step=()=>{if(BUNT!==T)return;if(i>=T.toks.length){if(untilEnd)setTimeout(()=>bunEnd(T),300);else{i=Math.max(0,T.toks.length-4)}return}
    const tk=T.toks[i++],d=bunDur(tk);bunWord(T,tk,d);const gap=/[.!?,]/.test(T.text.slice(tk.e,tk.e+2))?320:70;BUN_MT.push(setTimeout(step,d+gap))};
  T.timer=true;step()}
function bunTalk(who,key,o={}){
  bunStop();const text=BUN_SAY[key]||'',toks=bunTokens(text);
  const T={id:++BUN_RUN,who,key,text,toks,...o,o};BUNT=T;bunPPSync();
  bunAll(who).forEach(b=>b.classList.add('talking'));bunEyes(who,'open');
  const from=Math.max(0,Math.min(text.length,o.from||0)),f0=Math.max(0,toks.findIndex(t=>t.s>=from));T.f0=f0;
  if(BUN_MP3[key])return bunMp3(T,BUN_MP3[key]);
  if(!('speechSynthesis'in window)||!window.SpeechSynthesisUtterance){bunFail(T);return T}
  const u=new SpeechSynthesisUtterance(from?text.slice(from):text);u.lang='en-US';const v=bunVoice();if(v)u.voice=v;u.rate=.9;u.pitch=1.45;
  let gotB=false,started=false;
  u.onstart=()=>{if(BUNT!==T)return;started=true;if(toks[f0])bunWord(T,toks[f0],bunDur(toks[f0]));setTimeout(()=>{if(!gotB&&BUNT===T&&!T.timer)bunTimed(T,f0+1,false)},450)};
  u.onboundary=e=>{if(BUNT!==T||(e.name&&e.name!=='word')||T.timer)return;gotB=true;const c=e.charIndex+from,t=toks.find(t=>c>=t.s&&c<t.e)||toks.find(t=>t.s>=c);if(t)bunWord(T,t,bunDur(t))};
  u.onend=()=>{if(BUNT===T)bunEnd(T)};
  u.onerror=e=>{if(BUNT!==T)return;if(!started)bunFail(T);else bunEnd(T)};
  try{speechSynthesis.cancel();speechSynthesis.speak(u)}catch(_){bunFail(T);return T}
  setTimeout(()=>{if(!started&&BUNT===T&&!T.failed){try{speechSynthesis.cancel()}catch(_){}bunFail(T)}},1600);
  return T}
function bunFail(T){if(BUNT!==T||T.failed)return;T.failed=true;if(T.onFail&&T.onFail(T)===false)return;bunTimed(T,T.f0||0,true)}
/* a recorded voice: the mouth follows how loud the recording is */
let BUN_EL=null,BUN_AN=null;
function bunEl(){if(BUN_EL)return BUN_EL;const a=new Audio();a.preload='auto';a.setAttribute('playsinline','');BUN_EL=a;return a}
/* the mouth reads the recording's loudness; only hook this up during a tap, when phones let the sound play */
function bunRoute(){if(BUN_AN)return;try{BUN_CTX=BUN_CTX||new (window.AudioContext||window.webkitAudioContext)();BUN_CTX.resume();if(BUN_CTX.state==='closed')return;
  const s=BUN_CTX.createMediaElementSource(bunEl());const an=BUN_CTX.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=.5;s.connect(an);an.connect(BUN_CTX.destination);BUN_AN=an}catch(_){}}
async function bunMp3(T,src){
  try{if(BUN_CTX&&BUN_CTX.state!=='running')await BUN_CTX.resume()}catch(_){}
  const a=bunEl();a.onended=null;a.src=src;BUN_AUDIO=a;const an=BUN_AN;
  try{await a.play()}catch(_){if(BUN_AUDIO===a)BUN_AUDIO=null;bunFail(T);return T}
  if(T.f0||T.at){const go=()=>{if(BUN_AUDIO===a&&a.duration)a.currentTime=T.at?Math.min(T.at,a.duration-.05):T.f0/T.toks.length*a.duration};if(a.duration)go();else a.addEventListener('loadedmetadata',go,{once:true})}
  const td=new Float32Array(1024),fd=new Uint8Array(512);let peak=.05,quiet=0,last='rest',lastT=0;
  const loop=t=>{if(BUNT!==T||BUN_AUDIO!==a)return;
    if(an){an.getFloatTimeDomainData(td);an.getByteFrequencyData(fd);let s=0;for(const x of td)s+=x*x;const rms=Math.sqrt(s/td.length);peak=Math.max(peak*.996,rms,.02);const lv=rms/peak;
      let w=0,ws=0;for(let i=2;i<fd.length;i++){w+=fd[i];ws+=fd[i]*i}const hz=w?ws/w*BUN_CTX.sampleRate/1024:0;
      let sh;if(lv<.14){quiet++;sh=quiet>10?'rest':'MBP'}else{quiet=0;sh=lv>.72?(hz>2200?'E':'A'):lv>.42?(hz<1300?'O':'A'):(hz>2600?'FV':'O')}
      if(sh!==last&&t-lastT>75){bunMouth(T.who,sh);last=sh;lastT=t}}
    else bunMouth(T.who,Math.floor(t/120)%2?'A':'O');
    if(a.duration){T.cur=Math.min(T.toks.length-1,Math.floor(a.currentTime/a.duration*T.toks.length));if(T.onWord)T.onWord(T.cur,T.toks.length)}
    BUN_RAF=requestAnimationFrame(loop)};
  BUN_RAF=requestAnimationFrame(loop);
  a.onended=()=>{if(BUN_AUDIO===a){BUN_AUDIO=null;bunEnd(T)}};
  return T}

/* ---- the big talking screen (Welcome, Story Map) ---- */
let TS=null; // {steps:[{key,label,emo,color}],i,btn,done,who}
function tsOpen(cfg){tsClose(true);TS={i:0,...cfg};
  const el=document.createElement('div');el.className='tsx';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label',cfg.name||'Star Bunny');
  document.body.appendChild(el);document.body.style.overflow='hidden';tsDraw();if(cfg.wait===0)tsSay(true);else setTimeout(()=>tsSay(true),cfg.wait||350)}
function tsDraw(){const el=document.querySelector('.tsx');if(!el||!TS)return;const st=TS.steps[TS.i],n=TS.steps.length;
  el.style.setProperty('--c',st.color||'#ff9330');
  el.innerHTML=`<div class="tstop"><button class="tsxbtn" data-act="tsclose" aria-label="Close">${I('x')}</button><div class="tsbar" aria-hidden="true"><span style="width:${n>1?((TS.i+1)/n*100):0}%"></span></div></div>
  <div class="tsstage${st.label?' withq':''}${st.quiet?' quiet':''}${!TS.half&&st.ex&&st.ex.includes('page-guide')?' small':''}" data-act="tssay">${st.quiet&&TS.sil?tsTimerHTML():''}<i class="tw" style="left:8%;top:10%"></i><i class="tw" style="left:86%;top:16%;animation-delay:.8s"></i><i class="tw" style="left:80%;top:60%;animation-delay:1.5s"></i><i class="tw" style="left:10%;top:56%;animation-delay:2.1s"></i><i class="tw" style="left:48%;top:4%;animation-delay:1.1s"></i>
    ${st.quiet&&TS.sil?`<img class="tsmed" src="bunny-meditating.webp" alt="Star Bunny creating in silence">`:`<div class="tsbun">${bunHTML('ts')}</div>`}
  </div>
  ${st.label?`<div class="tsq"><span class="tsemo" aria-hidden="true">${st.emo||''}</span><span>${esc(st.label)}</span></div>${st.tries?`<div class="tstries">${['Try 1','Try 2','Try 3'].map((t,i)=>`<span class="${i<2?'no':'yes'}"><b>${t}</b><i aria-hidden="true">${i<2?'❌':'✅'}</i></span>`).join('')}</div>`:''}${st.rules?`<ol class="tsrules">${st.rules.map(r=>`<li>${esc(r)}</li>`).join('')}</ol>`:''}${st.mins?`<ol class="tsrules"><li>No talking.</li><li>Want to talk? Write it down.</li><li>Keep creating until the timer is up.</li></ol>`:''}${st.mins?`<div class="tsmins" role="group" aria-label="Pick your time">${[5,7,10].map(m=>`<button class="${TS.mins==m?'on':''}" data-act="tsmin" data-m="${m}" aria-pressed="${TS.mins==m}"><b>${m}</b><span>min</span></button>`).join('')}</div>`:''}${st.smap?tsSmapHTML(st.smap):''}${st.ex?lesExGal(st.ex,st.ex.includes('page-guide')?'tsex guide':'tsex',st.color):''}${st.ex2?lesExGal(st.ex2,'tsex tsex2',st.color):''}${st.words?`<div class="tswords">${st.words.map(w=>`<span>${esc(w)}</span>`).join('')}</div>`:''}`:''}
  ${st.quiet?'':tsPlayHTML(st)}
  <div class="tsfoot">${st.game&&TS.sil?`<button class="tsgame" data-act="gmopen" aria-label="Catch a Book"><span aria-hidden="true">📖</span>Catch a Book</button>`:''}${st.btns?`<div class="tsbtns${st.row?' tsrow':''}">${st.btns.map((b,i)=>`<button class="tsgo${i?'':' tsgo2'}" data-act="tsbtn" data-i="${i}">${b[0]}</button>`).join('')}</div>`:`<button class="tsgo" data-act="tsnext"${st.mins&&!TS.mins?' disabled':''}>${st.btn?esc(st.btn):(TS.i<n-1?'I did it!':'I did it!')}</button>`}</div>`;
  bunMouth('ts','rest');bunEyes('ts','open');tsPhase(false);tsTick();bunPPSync()}
/* lessons (Joy, Dec 16 4:39 PM): Star Bunny talks big, half body; when she gets to the example, the example comes up big and she gets small */
function tsPhase(show){const el=document.querySelector('.tsx');if(!el||!TS)return;const st=TS.steps[TS.i],on=!!TS.half&&!st.quiet&&!st.mins,has=!!(st.ex||st.ex2||st.rules);
  el.classList.toggle('tstalk',on&&!(show&&has));el.classList.toggle('tsshow',on&&show&&has)}
function tsCaption(i){const el=document.querySelector('.tscap');if(!el||!BUNT)return;const T=BUNT,tx=T.text;
  /* show only the sentence being said, the word being said lit up */
  const tk=T.toks[i];if(!tk)return;let a=tx.lastIndexOf('. ',tk.s-1),b=Math.max(tx.lastIndexOf('! ',tk.s-1),tx.lastIndexOf('? ',tk.s-1));a=Math.max(a,b);a=a<0?0:a+2;
  let e=tx.slice(tk.s).search(/[.!?](\s|$)/);e=e<0?tx.length:tk.s+e+1;
  if(el.dataset.s!=String(a)){el.dataset.s=a;let h='',p=a;T.toks.filter(t=>t.s>=a&&t.e<=e).forEach(t=>{h+=esc(tx.slice(p,t.s))+`<span data-i="${t.i}">${esc(tx.slice(t.s,t.e))}</span>`;p=t.e});el.innerHTML=h+esc(tx.slice(p,e))}
  el.querySelectorAll('span').forEach(s=>s.classList.toggle('on',+s.dataset.i===i))}
function tsSay(auto,from){if(!TS)return;from=from||0;const el=document.querySelector('.tsx');if(!el)return;if(TS.steps[TS.i].quiet)return;const st=TS.steps[TS.i],n=TS.steps.length,base=TS.i/n,bar=el.querySelector('.tsbar span');
  el.classList.remove('needtap');
  if(TS.i===0&&!st.label&&!from)bunWave('ts');
  tsPhase(!!st.exNow&&!from);tsPlayAt(from?Math.max(0,BUN_SAY[st.key]?bunTokens(BUN_SAY[st.key]).findIndex(t=>t.s>=from):0):0,0);
  bunTalk('ts',st.key,{from,onWord:(i,m)=>{tsPlayAt(i,m);if(TS&&TS.steps[TS.i]===st&&BUNT){const a=BUNT.toks[i],b=BUNT.toks[i+1];if(a&&b&&/^(these|like)$/i.test(a.w)&&/^(examples?|this)$/i.test(b.w))tsPhase(true)}if(st.tries&&BUNT){const k=BUNT.toks.filter(t=>t.w==='Try'&&t.i<=i).length;document.querySelectorAll('.tstries span').forEach((c,j)=>c.classList.toggle('on',j<k))}if(bar&&n==1)bar.style.width=Math.round((i+1)/m*100)+'%';tsCaption(i);if(/^(uh|oh)$/i.test(BUNT&&BUNT.toks[i]?BUNT.toks[i].w:''))bunEyes('ts','surprised');else if(i>0&&BUNT&&/^(uh|oh)$/i.test(BUNT.toks[i-1].w))setTimeout(()=>bunEyes('ts','open'),400)},
    onEnd:()=>{if(TS&&TS.steps[TS.i]===st){tsPhase(true);tsPlayAt(-1,0)}if(st.tries)document.querySelectorAll('.tstries span').forEach(c=>c.classList.add('on'));if(bar&&n==1)bar.style.width='100%';const c=document.querySelector('.tscap');if(c)c.querySelectorAll('span').forEach(s=>s.classList.remove('on'));bunHappy('ts');bunHop('ts',14,1);if(TS&&TS.i===0&&!st.label)bunWave('ts');if(st.then&&TS&&TS.steps[TS.i]===st)setTimeout(()=>{if(TS&&TS.steps[TS.i]===st&&!BUNT)bunTalk('ts',st.then,{onWord:i=>tsCaption(i)})},500)},
    onFail:()=>{if(!auto)return;/* the phone wants a tap before the voice can play */
      document.querySelector('.tsx')?.classList.add('needtap');bunStop();return false}})}
document.addEventListener('pointerdown',e=>{if(!TS||!document.querySelector('.tsx.needtap'))return;if(!e.target.closest('.tsx')||e.target.closest('button'))return;tsSay(false)},true);
/* the play bar (Joy, Dec 16 4:42 PM): drag it back to hear a part again, or tap back one sentence.
   With the browser voice it jumps to the start of a sentence; with Aanya's recordings it goes to the exact spot. */
const tsSents=t=>{const r=[0],re=/(?<!\b\d)[.!?:]\s+(?=[A-Z0-9])/g;let m;while(m=re.exec(t))r.push(m.index+m[0].length);return r};
function tsPlayHTML(st){const t=BUN_SAY[st.key];if(!t)return '';const k=bunTokens(t),n=k.length||1;
  const ticks=tsSents(t).slice(1).map(c=>{const i=k.findIndex(x=>x.s>=c);return i<0?'':`<i style="left:${(i/n*100).toFixed(1)}%"></i>`}).join('');
  return `<div class="tsplay">${bunPPHTML('ts','tssay','tspp')}
  <div class="tsseek" role="slider" tabindex="0" aria-label="Where Star Bunny is in what she says" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><div class="tstrack">${ticks}<span class="tsfill"></span></div><b class="tsknob"></b></div></div>`}
let TS_W=-1;
function tsPlayAt(i,m){const sk=document.querySelector('.tsx .tsseek');if(!sk||!TS)return;const t=BUN_SAY[TS.steps[TS.i].key]||'',n=bunTokens(t).length||1;
  if(sk.classList.contains('drag'))return;const f=i<0?1:Math.min(1,(m?(i+1)/m:i/n));TS_W=i<0?n:i;tsKnob(sk,f)}
function tsKnob(sk,f){sk.style.setProperty('--f',(f*100).toFixed(2)+'%');sk.setAttribute('aria-valuenow',Math.round(f*100))}
/* go to a point on the bar: a recording jumps there; the browser voice starts again at that sentence */
function tsSeek(f){if(!TS)return;const st=TS.steps[TS.i],t=BUN_SAY[st.key];if(!t)return;const k=bunTokens(t);f=Math.max(0,Math.min(1,f));
  if(BUNT&&BUN_AUDIO&&BUN_AUDIO.duration&&BUNT.key===st.key){BUN_AUDIO.currentTime=f*BUN_AUDIO.duration;tsPhase(false);return}
  const tk=k[Math.min(k.length-1,Math.floor(f*k.length))];const c=tk?tk.s:0,S=tsSents(t);let from=0;S.forEach(x=>{if(x<=c)from=x});
  if(f>=.995)from=S[S.length-1];tsSay(false,from)}
function tsBack(){if(!TS)return;const st=TS.steps[TS.i],t=BUN_SAY[st.key];if(!t)return;const k=bunTokens(t),S=tsSents(t);
  const w=BUNT&&BUNT.key===st.key?Math.max(0,TS_W):k.length,c=w>=k.length?t.length:k[w].s;
  let j=0;S.forEach((x,q)=>{if(x<=c)j=q});
  /* just started a sentence (or finished talking)? go to the one before */
  const fi=k.findIndex(x=>x.s>=S[j]);if(w>=k.length)j=S.length-1;else if(w-fi<3)j=Math.max(0,j-1);
  tsSay(false,S[j])}
document.addEventListener('pointerdown',e=>{const sk=e.target.closest('.tsx .tsseek');if(!sk||!TS)return;e.preventDefault();
  const at=ev=>{const r=sk.getBoundingClientRect();return Math.max(0,Math.min(1,(ev.clientX-r.left)/r.width))};
  sk.classList.add('drag');tsKnob(sk,at(e));try{sk.setPointerCapture(e.pointerId)}catch(_){}
  const mv=ev=>tsKnob(sk,at(ev)),up=ev=>{sk.removeEventListener('pointermove',mv);sk.removeEventListener('pointerup',up);sk.removeEventListener('pointercancel',up);sk.classList.remove('drag');if(ev.type=='pointerup')tsSeek(at(ev))};
  sk.addEventListener('pointermove',mv);sk.addEventListener('pointerup',up);sk.addEventListener('pointercancel',up)});
document.addEventListener('keydown',e=>{const sk=e.target.closest&&e.target.closest('.tsx .tsseek');if(!sk||!TS)return;
  if(e.key=='ArrowLeft'){e.preventDefault();tsBack()}
  if(e.key=='ArrowRight'){e.preventDefault();const t=BUN_SAY[TS.steps[TS.i].key]||'',k=bunTokens(t),S=tsSents(t),c=TS_W>=0&&k[TS_W]?k[TS_W].s:0,nx=S.find(x=>x>c);if(nx!=null)tsSay(false,nx)}});
function tsClose(quiet){bunStop();tsSilEnd();document.querySelector('.tsx')?.remove();document.body.style.overflow='';const T=TS;TS=null;if(!quiet&&T&&T.close)T.close()}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a||!TS)return;const act=a.dataset.act;
  if(act=='tssay'){if(a.classList.contains('tsstage')&&BUNT)return;tsSay(false)}
  if(act=='tsclose')tsClose(false);
  if(act=='tsback')tsBack();
  if(act=='tsbtn'){const b=(TS.steps[TS.i].btns||[])[+a.dataset.i];if(!b)return;bunStop();tsClose(true);b[1]()}
  if(act=='tsmin'){TS.mins=+a.dataset.m;document.querySelectorAll('.tsmins button').forEach(b=>{const on=b===a;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});const g=document.querySelector('.tsx .tsgo');if(g)g.disabled=false}
  if(act=='tsnext'){const st=TS.steps[TS.i];if(st.mins){if(!TS.mins)return;bunStop();tsSilStart(TS.mins)}
    if(st.quiet)tsStar(st.key=='did');if(st.key=='did')tsSilEnd();
    if(TS.i<TS.steps.length-1){TS.i++;tsDraw();if(TS.step)TS.step(TS.i);tsSay(false)}else{const T=TS;bunStop();tsClose(true);if(T.done)T.done()}}});

/* Create in Silence: the child picks 5, 7 or 10 minutes; Star Bunny stays quiet on Try 1, 2, 3 and I did it */
function tsSilStart(m){tsSilEnd();if(!TS)return;const show=0;TS.sil={total:m*60,end:Date.now()+show+m*60000};TS.silT=setInterval(tsTick,250);if(show)setTimeout(bunShow,120)}
/* a silent little show before the quiet work: hop, spin, wave the star, sparkles */
function bunShow(){if(!document.querySelector('.tsx .tsstage.quiet'))return;const st=document.querySelector('.tsx .tsstage');
  bunEyes('ts','happy_closed');bunMouth('ts','E');bunHop('ts',18,2);
  setTimeout(()=>{bunAnim('ts','.bn-jump',[{transform:'none'},{transform:'scaleX(-1)'},{transform:'none'},{transform:'scaleX(-1)'},{transform:'none'}],{duration:900,easing:'ease-in-out'});bunEyes('ts','open')},880);
  setTimeout(()=>{bunWave('ts');bunEyes('ts','surprised');bunMouth('ts','O');
    if(st)for(let k=0;k<9;k++){const e=document.createElement('i');e.className='tsmagic';e.setAttribute('aria-hidden','true');e.textContent=k%3?'✨':'⭐';const a=k/9*Math.PI*2;e.style.setProperty('--x',Math.round(Math.cos(a)*150)+'px');e.style.setProperty('--y',Math.round(Math.sin(a)*120-60)+'px');e.style.animationDelay=(k*40)+'ms';st.appendChild(e);setTimeout(()=>e.remove(),1700)}},1850);
  setTimeout(()=>{bunEyes('ts','happy_closed');bunMouth('ts','rest');bunHop('ts',10,1)},2700);
  setTimeout(()=>bunEyes('ts','open'),3400)}
function tsSilEnd(){if(TS&&TS.silT){clearInterval(TS.silT);TS.silT=0}if(TS)TS.sil=null}
function tsTimerHTML(){return `<div class="tstimer" role="timer" aria-label="Time left"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="tstr0"/><circle cx="60" cy="60" r="52" class="tstr1" pathLength="100"/></svg><b>0:00</b><i aria-hidden="true">🤫</i></div>`}
function tsTick(){const t=document.querySelector('.tsx .tstimer');if(!t||!TS||!TS.sil)return;const left=Math.min(TS.sil.total,Math.max(0,Math.ceil((TS.sil.end-Date.now())/1000)));
  t.querySelector('b').textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0');t.querySelector('.tstr1').style.strokeDashoffset=String(100-left/TS.sil.total*100);
  if(!left&&!t.classList.contains('up')){t.classList.add('up');t.querySelector('i').textContent='⏰'}}
/* a star on the screen when a step is done; a big one at the end of the tries */
function tsStar(big){const el=document.createElement('div');el.className='tsstar'+(big?' big':'');el.setAttribute('aria-hidden','true');
  el.innerHTML='<span>⭐</span>'+(big?'<i style="--x:-120px;--y:-90px">✨</i><i style="--x:120px;--y:-80px">✨</i><i style="--x:-100px;--y:100px">⭐</i><i style="--x:110px;--y:110px">⭐</i>':'');
  document.body.appendChild(el);setTimeout(()=>el.remove(),big?2400:1100)}

/* Welcome screen: every time the app opens (not when an Adventure link opens a step) */
function welcomeOpen(){tsOpen({name:'Welcome',steps:[{key:'welcome',btn:"Let's start!",color:'#ff9330'}],wait:600,
  done:()=>{if(S.screen!=='lessons')go('lessons');lesIntroMaybe(true)},close:()=>{if(S.screen!=='lessons')go('lessons');lesIntroMaybe(true)}})}
/* My Story Map on a page screen (Joy, Dec 16 7:19 PM): seen while Star Bunny talks; red frame on the parts these pages are about */
const BUN_SMAP=['who','when','where','doing','problem','try1','try2','try3','aha'];
function tsSmapHTML(red){return `<div class="tssmap" role="img" aria-label="My Story Map. The red frame shows ${red.join(' and ')}.">${BUN_SMAP.map(k=>{const i=BUN_MAP.findIndex(m=>m[0]==k),[,lab,emo]=BUN_MAP[i];return `<span class="${red.includes(k)?'red':''}" style="--c:${BUN_MAPCOL[i]}"><i aria-hidden="true">${emo}</i>${esc(lab)}</span>`}).join('')}</div>`}
/* Story Map: one question at a time */
function storyMapOpen(){tsOpen({name:'Story Map',wait:0,steps:BUN_MAP.map(([key,label,emo,words,btn],i)=>({key,label,emo,words,btn,tries:key=='tries',mins:key=='silence',quiet:/^(try[123]|did)$/.test(key),color:BUN_MAPCOL[i]})),
  done:()=>{lesTick('l1map');const L=LS();L.yay=L.yay||{};if(!L.yay[0]){L.yay[0]=Date.now();put('lessons',L)}les1End()}})}
/* end of Lesson 1: the big bunny says well done; save to my profile (a grown-up signs up) or go on to Lesson 2 */
function les1End(){LES_N=0;if(S.screen!=='lesson')go('lesson');else render(false);
  tsOpen({name:'Lesson 1 done',wait:0,steps:[{key:'l1end',color:'#ff9330',btns:[
    ['💾 Save to my profile',()=>{if(!lesNeedSign(0,'save')){lesTick('save0');toast('Saved to your author profile!');lesStart(1)}}],
    [`Lesson 2 ${I('right')}`,()=>lesStart(1)]]}],
    close:()=>{render(false)}});
  celebrate(3200,null,true)}

/* Lessons page: the 4 things in every lesson, then the lesson buttons */
let LES_TALK=false,LES_SEG=0;
const lesIntroDone=()=>!!LS().intro;
function lesSteps(){return `<ol class="lessteps" aria-label="In every lesson">${BUN_STEPS.map((s,i)=>`<li class="${!LES_TALK&&lesIntroDone()||LES_SEG>i?'on':''}" style="--sc:${s[3]}"><span class="lesstepn">${i+1}</span><span class="lessteps-e" aria-hidden="true">${s[0]}</span><span>${esc(s[1])}</span></li>`).join('')}</ol>`}
function lesSeg(n){LES_SEG=n;document.querySelectorAll('.lessteps li').forEach((l,i)=>{const on=i<n;if(on&&!l.classList.contains('on')&&!bunRM.matches)l.animate([{transform:'scale(.7)'},{transform:'scale(1.12)'},{transform:'none'}],{duration:450,easing:'ease-out'});l.classList.toggle('on',on)})}
function lesIntro(){if(S.screen!=='lessons')return;LES_TALK=true;LES_SEG=0;render(false);
  const T0=bunTokens(BUN_SAY.lessons),at=BUN_STEPS.map(s=>{const k=T0.findIndex(t=>t.w.toLowerCase()===s[2]);return k<0?T0.length:k});
  bunTalk('les','lessons',{onWord:i=>{let n=0;at.forEach(k=>{if(i>=k)n++});if(n!==LES_SEG)lesSeg(n)},
    onEnd:()=>{LES_TALK=false;LES_SEG=4;const L=LS();if(!L.intro){L.intro=Date.now();put('lessons',L)}if(S.screen==='lessons'){render(false);bunHappy('les');bunHop('les',12,1)}}})}
function lesIntroMaybe(now){if(S.screen!=='lessons'||LES_TALK||TS||lesIntroDone())return;if(now)lesIntro();else setTimeout(()=>{if(S.screen==='lessons'&&!LES_TALK&&!TS&&!lesIntroDone())lesIntro()},400)}
function lesIntroSkip(){bunStop();LES_TALK=false;LES_SEG=4;const L=LS();if(!L.intro){L.intro=Date.now();put('lessons',L)}render(false)}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
  if(act=='lesintro'){if(BUNT&&BUNT.who==='les')return;if(lesIntroDone()){LES_TALK=false;bunTalk('les',lesDone(7)?'lesauthor':'lesgo'+lesNow(),{onEnd:()=>bunHappy('les')})}else lesIntro()}
  if(act=='lesskip')lesIntroSkip()});
/* leaving the Lessons page stops the bunny */
document.addEventListener('click',e=>{const g=e.target.closest('[data-go],[data-act="lesopen"]');if(g&&BUNT&&BUNT.who==='les'){bunStop();if(LES_TALK){LES_TALK=false}}},true);

/* phones only let a page talk after a tap: the first tap anywhere opens the voice for the rest of the visit */
let BUN_OPEN=false;
['pointerdown','touchend','click'].forEach(ev=>document.addEventListener(ev,()=>{if(BUN_OPEN||!('speechSynthesis'in window)||!window.SpeechSynthesisUtterance)return;BUN_OPEN=true;
  try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u)}catch(_){}},{capture:true,passive:true}));
let BUN_AOPEN=false;
['pointerdown','touchend','click'].forEach(ev=>document.addEventListener(ev,()=>{if(BUN_AOPEN||!Object.keys(BUN_MP3).length)return;BUN_AOPEN=true;
  try{const a=bunEl();bunRoute();if(!a.src){a.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';a.play().catch(()=>{})}}catch(_){}},{capture:true,passive:true}));
/* every lesson page: Star Bunny says what we will do (Lesson 1 in place of the old Welcome card) */
function lesSay(auto){const b=document.querySelector('.les1rep');if(!document.querySelector('.les1bun'))return;LES_SAID=LES_N+':'+lesPageKey(LES_N);b&&b.classList.remove('pulse');
  bunTalk('l1',lesPageKey(LES_N),{onEnd:()=>{bunHappy('l1');bunHop('l1',10,1)},
    onFail:()=>{if(!auto)return;const r=document.querySelector('.les1rep');if(r)r.classList.add('pulse');bunStop();return false}})}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;if(a.dataset.act=='les1say'){if(BUNT&&BUNT.who==='l1')return;lesSay(false)}});
/* leaving a lesson page, or starting a task there, stops the bunny there */
document.addEventListener('click',e=>{const g=e.target.closest('[data-go],[data-act^="les"]');if(g&&g.dataset.act!=='les1say'&&BUNT&&BUNT.who==='l1')bunStop()},true);

/* the play/pause button (and tapping Star Bunny on a lesson page) pauses her and goes on from the same word */
function bunWhere(){try{return S.screen+'|'+(S.screen==='lesson'?LES_N:'')+'|'+(TS?(TS.name||'')+':'+TS.i:'')}catch(_){return ''}}
function bunPause(){const T=BUNT;if(!T)return;const at=BUN_AUDIO&&BUN_AUDIO.duration?BUN_AUDIO.currentTime:0,tk=T.toks[T.cur!=null?T.cur:(T.f0||0)];
  const P={who:T.who,key:T.key,o:T.o||{},from:tk?tk.s:0,at,where:bunWhere()};bunStop();BUN_PAUSED=P;bunPPSync()}
function bunResume(){const P=BUN_PAUSED;BUN_PAUSED=null;if(!P)return;const o={...P.o};delete o.o;bunTalk(P.who,P.key,{...o,from:P.from,at:P.at})}
document.addEventListener('click',e=>{const b=e.target.closest('.bunpp,.les1bun');if(!b)return;const who=b.dataset.who||'l1';
  if(BUNT&&BUNT.who===who){e.stopImmediatePropagation();e.preventDefault();bunPause();return}
  if(BUN_PAUSED&&BUN_PAUSED.who===who){if(BUN_PAUSED.where===bunWhere()){e.stopImmediatePropagation();e.preventDefault();bunResume();return}BUN_PAUSED=null}},true);

/* Catch a Book (Joy, Dec 16 7:22 PM; named 7:27 PM): a break while creating in silence. Crayon bunnies from our website fall down;
   tap one and a book opens to read: the child's own book so far (pages they scanned), or the example pages if none yet.
   Closing it goes back to where the child was; the timer keeps running. */
let GM=null;
const GM_ORDER=()=>['fc','ti','de',...STORY,'au','bc'];
function gmBook(){const own=GM_ORDER().map(k=>S.pages&&S.pages[k]).filter(Boolean);
  return own.length?{own:true,pages:own}:{own:false,pages:['title-1','dedication-mom','dedication-dad','story-1','story-2','story-3'].map(f=>'examples/'+f+'.webp')}}
function gmOpen(){bunStop();document.querySelector('.gmx')?.remove();GM={read:null,pg:0};
  const el=document.createElement('div');el.className='gmx';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-label','Catch a Book');
  document.body.appendChild(el);gmDraw();setTimeout(()=>{if(GM&&!GM.read)bunTalk('gm','gametime',{onEnd:()=>bunHappy('gm')})},350)}
function gmDraw(){const el=document.querySelector('.gmx');if(!el||!GM)return;const R=GM.read;
  el.innerHTML=`<div class="gmtop"><button class="tsxbtn" data-act="gmclose" aria-label="${R?'Back to the bunnies':'Close'}">${I(R?'left':'x')}</button><b class="gmttl">CATCH A BOOK</b><span class="gmsp"></span></div>
  ${R?`<div class="gmbook"><p class="gmbookttl">${R.own?'📖 My book':'📖 Young authors\' pages'}</p>
    <div class="gmpage"><img src="${R.pages[GM.pg]}" alt="Page ${GM.pg+1} of ${R.pages.length}"></div>
    <div class="gmturn"><button class="tsgo gmprev" data-act="gmpg" data-d="-1" aria-label="Previous page"${GM.pg?'':' disabled'}>${I('left')}</button><b>${GM.pg+1} / ${R.pages.length}</b><button class="tsgo" data-act="gmpg" data-d="1" aria-label="Next page"${GM.pg<R.pages.length-1?'':' disabled'}>${I('right')}</button></div></div>`
  :`<div class="gmhead"><div class="gmbun">${bunHTML('gm')}</div>${bunPPHTML('gm','gmsay','lesrep')}</div>
    <div class="gmsky">${[1,2,3,4,5,6,7].map((n,i)=>`<button class="gmfall" data-act="gmtap" style="left:${[4,60,30,74,14,46,82][i]}%;animation-duration:${[9,11,10,12,9.5,10.5,11.5][i]}s;animation-delay:${-[0,3,6,1.5,8,4.5,7][i]}s" aria-label="Bunny with a book"><img src="rain/b${n}.webp" alt=""><span aria-hidden="true">📖</span></button>`).join('')}</div>`}`}
function gmClose(){if(GM&&GM.read){GM.read=null;gmDraw();return}if(BUNT&&BUNT.who==='gm')bunStop();BUN_PAUSED=null;document.querySelector('.gmx')?.remove();GM=null;if(!document.querySelector('.tsx'))document.body.style.overflow=''}
function gmTap(b){if(!GM||GM.read||GM.busy)return;GM.busy=true;if(BUNT&&BUNT.who==='gm')bunStop();b.classList.add('hop');
  setTimeout(()=>{if(!GM)return;GM.busy=false;GM.read=gmBook();GM.pg=0;gmDraw()},700)}
document.addEventListener('click',e=>{const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
  if(act=='gmopen')gmOpen();if(act=='gmclose')gmClose();if(act=='gmtap')gmTap(a);
  if(act=='gmpg'&&GM&&GM.read){GM.pg=Math.max(0,Math.min(GM.read.pages.length-1,GM.pg+(+a.dataset.d)));gmDraw()}
  if(act=='gmsay'&&GM)bunTalk('gm','gametime',{onEnd:()=>bunHappy('gm')})});
