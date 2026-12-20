(() => {
  'use strict';
  const total=10, storageKey='effi-den-puff-opened-v1';
  // A new visit starts at the invitation; reader-return anchors stay intact.
  if(!location.hash){
    if('scrollRestoration' in history)history.scrollRestoration='manual';
    window.addEventListener('pageshow',e=>{if(!e.persisted&&!location.hash)window.scrollTo({top:0,behavior:'instant'});});
  }
  let opened=new Set();
  try{const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');if(Array.isArray(saved))opened=new Set(saved.filter(n=>Number.isInteger(n)&&n>=1&&n<=total));}catch{}
  const cards=document.getElementById('cards'), garland=document.getElementById('mini-garland'), lights=document.querySelector('.tree-lights'), heroProgress=document.getElementById('hero-progress'), calendarProgress=document.getElementById('calendar-progress'), giftButton=document.getElementById('gift-button'), giftStatus=document.getElementById('gift-status'), toast=document.getElementById('toast');
  let toastTimer;
  function notify(msg){toast.textContent=msg;toast.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('visible'),3400);}
  const lightPositions=[[98,16],[94,24],[98,29],[91,34],[95,36],[99,42],[93,47],[97,52],[91,56],[98,60],[93,64],[97,68],[89,40],[92,22],[96,14],[94,51],[99,49],[89,58],[97.5,72],[99,80]];
  lightPositions.forEach(([x,y],i)=>{const e=document.createElement('i');e.className='tree-light';e.style.left=x+'%';e.style.top=y+'%';e.style.setProperty('--delay',i*.17+'s');e.dataset.stage=String(Math.floor(i/2)+1);lights.append(e);});
  const star=document.createElement('i');star.className='tree-light star';star.textContent='✦';star.style.left='95.5%';star.style.top='4%';star.style.setProperty('--delay','0s');star.dataset.stage=String(total);lights.append(star);
  for(let i=1;i<=total;i++){const s=document.createElement('span');garland.append(s);}
  for(let i=0;i<26;i++){const s=document.createElement('i');s.style.left=(47+Math.random()*38)+'%';s.style.top=(10+Math.random()*49)+'%';s.style.setProperty('--duration',(6+Math.random()*6)+'s');s.style.setProperty('--delay',(-Math.random()*12)+'s');document.querySelector('.snowflakes').append(s);}
  function update(){
    const n=opened.size;heroProgress.textContent=n+' из '+total+' сказок открыто';
    [...lights.children].forEach(e=>e.classList.toggle('on',Number(e.dataset.stage)<=n));
    [...garland.children].forEach((e,i)=>e.classList.toggle('on',i<n));
    calendarProgress.textContent=n===0?'Открой первую сказку и зажги огонёк на ёлочке!':n===total?'Ура! На ёлочке зажглись все огоньки!':'Открыто '+n+' из '+total+' сказок. Ёлочка становится ярче!';
    const read=PuffAlbum.count(),ready=read===total;
    document.getElementById('gift-heading').innerHTML=ready?'Ура! Все 10 сказок прочитаны!':'Когда ты всё прочитаешь,<br class="gift-break"> откроется забавная книга-раскраска';
    giftButton.disabled=!ready;giftButton.closest('.gift').classList.toggle('unlocked',ready);
    giftStatus.textContent=ready?'Пуфф приготовил для тебя подарок!':'Прочитано '+read+' из 10 сказок';
  }
  function spark(photo,x,y){for(let i=0;i<13;i++){const e=document.createElement('i');e.className='spark';e.style.left=x+'%';e.style.top=y+'%';const a=Math.random()*Math.PI*2,r=35+Math.random()*90;e.style.setProperty('--dx',Math.cos(a)*r+'px');e.style.setProperty('--dy',Math.sin(a)*r+'px');photo.append(e);e.addEventListener('animationend',()=>e.remove(),{once:true});}}
  function reveal(photo,n,canvas,x=50,y=50){
    if(opened.has(n))return;
    opened.add(n);try{localStorage.setItem(storageKey,JSON.stringify([...opened]));}catch{}
    photo.classList.add('open');photo.querySelector('.keyboard-open').remove();canvas.setAttribute('aria-hidden','true');spark(photo,x,y);update();
    notify(opened.size===total?'Все огоньки зажжены! Подарок открыт!':'Зажглись новые огоньки на ёлочке!');
  }
  function drawScratch(canvas,n){
    const w=360,h=480;canvas.width=w;canvas.height=h;const c=canvas.getContext('2d',{willReadFrequently:true});
    const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#b39a66');g.addColorStop(.25,'#dfc69a');g.addColorStop(.5,'#b7a383');g.addColorStop(.76,'#d7bc83');g.addColorStop(1,'#8d7958');c.fillStyle=g;c.fillRect(0,0,w,h);
    let seed=n*341;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
    c.globalAlpha=.16;
    for(let i=0;i<12500;i++){c.fillStyle=random()>.48?'#fff5d8':'#4d422d';c.fillRect(random()*w,random()*h,random()*2.5+.5,random()*1.1+.4);}
    c.globalAlpha=1;c.strokeStyle='#fff5d6b0';c.lineWidth=1.5;c.strokeRect(10,10,w-20,h-20);
    function snowflake(x,y,r,opacity){c.save();c.translate(x,y);c.globalAlpha=opacity;c.strokeStyle='#fff3ce';c.lineWidth=2.4;for(let a=0;a<6;a++){c.save();c.rotate(a*Math.PI/3);c.beginPath();c.moveTo(0,0);c.lineTo(0,-r);c.moveTo(0,-r*.56);c.lineTo(-r*.25,-r*.78);c.moveTo(0,-r*.56);c.lineTo(r*.25,-r*.78);c.stroke();c.restore();}c.restore();}
    snowflake(180,232,42,.95);snowflake(65,126,20,.7);snowflake(292,344,25,.65);snowflake(289,91,13,.45);snowflake(80,368,15,.5);
    c.textAlign='center';c.textBaseline='middle';c.shadowColor='#3c302c80';c.shadowBlur=3;c.font='38px Belarus,Georgia,serif';c.fillStyle='#fffaf0';c.fillText('День '+n,180,55);c.shadowBlur=0;c.font='18px Arial,sans-serif';c.fillStyle='#fff8e9';c.fillText('Потри пальчиком',180,418);
    return c;
  }
  for(let n=1;n<=total;n++){
    const photo=document.createElement('article');photo.className='photo reveal'+(opened.has(n)?' open':'');photo.id='day-'+n;photo.setAttribute('aria-label','День '+n);photo.innerHTML='<div class="photo-inner"><img class="cover" alt="Обложка сказки, день '+n+'" src="card-'+n+'.webp"><span class="cover-day">День '+n+'</span><canvas class="scratch" aria-hidden="true"></canvas><button class="photo-reveal" aria-label="Сказка дня '+n+'"></button><button class="keyboard-open sr-only" type="button">Открыть день '+n+'</button></div><div class="reading-progress" role="progressbar" aria-label="Прогресс чтения сказки '+n+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>';cards.append(photo);
    const canvas=photo.querySelector('canvas'), keyboard=photo.querySelector('.keyboard-open'), button=photo.querySelector('.photo-reveal');
    button.addEventListener('click',()=>{location.href='reader.html?day='+n;});
    if(opened.has(n)){keyboard.remove();continue;}
    let ctx=drawScratch(canvas,n), previous=null, active=null,lastCheck=0;
    // Redraw font once it becomes available, unless a reader has already touched the card.
    document.fonts.ready.then(()=>{if(!previous&&!opened.has(n)&&!canvas.dataset.touched)ctx=drawScratch(canvas,n);});
    function pos(e){const r=canvas.getBoundingClientRect();const p=new DOMPoint(e.clientX,e.clientY);const quad=canvas.getBoxQuads?.()[0];if(quad){const ux=quad.p2.x-quad.p1.x,uy=quad.p2.y-quad.p1.y,vx=quad.p4.x-quad.p1.x,vy=quad.p4.y-quad.p1.y,dx=p.x-quad.p1.x,dy=p.y-quad.p1.y,det=ux*vy-uy*vx;return {x:(dx*vy-dy*vx)/det*canvas.width,y:(dy*ux-dx*uy)/det*canvas.height};}return{x:(e.clientX-r.left)/r.width*canvas.width,y:(e.clientY-r.top)/r.height*canvas.height};}
    function erase(p,check=false){canvas.dataset.touched='1';ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=66;ctx.beginPath();ctx.moveTo(previous?.x??p.x,previous?.y??p.y);ctx.lineTo(p.x,p.y);ctx.stroke();ctx.beginPath();ctx.arc(p.x,p.y,33,0,Math.PI*2);ctx.fill();previous=p;
      if(check||performance.now()-lastCheck>130){lastCheck=performance.now();const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;let clear=0,count=0;for(let y=4;y<canvas.height;y+=9)for(let x=4;x<canvas.width;x+=9){count++;if(data[(y*canvas.width+x)*4+3]<32)clear++;}if(clear/count>.50)reveal(photo,n,canvas,p.x/canvas.width*100,p.y/canvas.height*100);}
    }
    canvas.addEventListener('pointerdown',e=>{if(opened.has(n))return;active=e.pointerId;canvas.setPointerCapture(e.pointerId);previous=null;erase(pos(e));e.preventDefault();});
    canvas.addEventListener('pointermove',e=>{if(e.pointerId===active&&!opened.has(n))erase(pos(e));});
    function finish(e){if(e.pointerId===active){if(!opened.has(n)&&previous)erase(previous,true);previous=null;active=null;}}
    canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);
    keyboard.addEventListener('click',()=>{reveal(photo,n,canvas);button.focus();});
  }
  giftButton.addEventListener('click',PuffAlbum.gift);
  const resetDialog=document.getElementById('reset-dialog');
  function resetCalendar(){
    opened.clear();
    PuffAlbum.clear();
    try{localStorage.removeItem(storageKey);}catch{}
    for(let day=1;day<=total;day++)window.AdventReading?.reset(String(day));
    location.replace(location.pathname+location.search);
  }
  document.getElementById('reset-calendar').addEventListener('click',()=>{
    if(typeof resetDialog.showModal==='function'){
      resetDialog.returnValue='cancel';
      resetDialog.showModal();
    }else if(window.confirm('Закрыть все карточки и сбросить прогресс чтения на этом устройстве?'))resetCalendar();
  });
  resetDialog.addEventListener('close',()=>{if(resetDialog.returnValue==='reset')resetCalendar();});

  function updateReadingBars(){
    cards.querySelectorAll('.photo').forEach((photo,i)=>{
      const done=PuffAlbum.owned(i+1);
      const progress=done?1:Math.min(.99,AdventReading.load(String(i+1)).progress);
      photo.querySelector('.cover-day').textContent=done?'✓ Прочитано':'День '+(i+1);
      photo.querySelector('.photo-reveal').setAttribute('aria-label','Сказка дня '+(i+1)+(done?', прочитано':''));
      const bar=photo.querySelector('.reading-progress');bar.setAttribute('aria-valuenow',String(Math.round(progress*100)));
      bar.querySelector('span').style.width=(progress*100)+'%';
      bar.classList.toggle('has-progress',progress>0);
    });
  }
  updateReadingBars();
  window.addEventListener('pageshow',updateReadingBars);window.addEventListener('pageshow',update);window.addEventListener('storage',update);
  window.addEventListener('storage',updateReadingBars);
  if(/^#day-\d+$/.test(location.hash)){requestAnimationFrame(()=>{document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'center',behavior:'instant'});});}
  update();
  if('IntersectionObserver' in window){document.documentElement.classList.add('js-ready');const io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');io.unobserve(e.target);}}),{threshold:.08});document.querySelectorAll('.reveal').forEach(e=>io.observe(e));}
})();

