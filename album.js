(()=>{
 const $=s=>document.querySelector(s), reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const back='album-back.svg', front=n=>'album-Puff-'+String(n).padStart(2,'0')+'.webp';
 const names=['Главный знаток снега','Пуфф-модельер','Мандариновый укротитель','Пуфф и Филимон','Повелитель сугробов','Мастер чаепитий','Печеньковое королевство','Звезда полуночного бала','Секретный агент Пуфф','Помощник Деда Мороза'];
 const prefix='puff-album-v1:', memory=new Set();
 function earn(n){memory.add(+n);try{localStorage.setItem(prefix+n,'1')}catch{}}
 function owned(n){
   if(AdventReading.load(String(n)).completed){earn(n);return true}
   try{return localStorage.getItem(prefix+n)==='1'}catch{return memory.has(+n)}
 }
 function clear(){memory.clear();for(let i=1;i<=10;i++)try{localStorage.removeItem(prefix+i)}catch{}}
 function preload(n){for(const url of [back,front(n)]){const img=new Image();img.src=url}}
 const dialog=document.createElement('dialog');
 dialog.className='puff-dialog';
 dialog.setAttribute('aria-labelledby','puff-heading');
 document.body.append(dialog);
 function screen(content,close){
   dialog.innerHTML='<button type="button" class="cross" aria-label="Закрыть">×</button>'+content;
   const leave=close||(()=>dialog.close());
   dialog.querySelector('.cross').onclick=leave;
   dialog.oncancel=e=>{e.preventDefault();leave()};
   if(!dialog.open)dialog.showModal();
   dialog.scrollTop=0;
   dialog.querySelector('.cross').focus({preventScroll:true});
 }
 function album(from,focus){
   const collected=names.map((_,i)=>owned(i+1)), collectedCount=collected.filter(Boolean).length;
   screen('<section class="puff-wrap"><h2 id="puff-heading">Моя коллекция</h2><p>Собрано '+collectedCount+' из 10</p><div class="puff-grid"></div><p>'+
   (collectedCount===10?'Все приключения Пуффа в сборе!':'Дочитай сказку, чтобы открыть карточку.')+'</p>'+
   (from?'<div class="puff-options"><button class="red-button home">На главную</button><button class="red-button peach again">Заново</button></div>':'')+'</section>');
   if(from){$('.home').onclick=()=>location.href='index.html';if(count()===10){const link=$('.home').cloneNode();link.className='red-button';link.textContent='Раскраска в Telegram';link.onclick=gift;$('.home').parentElement.before(link)};$('.again').onclick=()=>{dialog.close();from.restart()}}
   const grid=$('.puff-grid');
   names.forEach((name,i)=>{
     const n=i+1,b=document.createElement('button');
     b.className='puff-slot';b.disabled=!collected[i];
     b.innerHTML='<img alt="" src="'+(collected[i]?front(n):back)+'"><span>День '+n+'</span>';
     b.setAttribute('aria-label','День '+n+'. '+(collected[i]?name:'Карточка закрыта'));
     b.onclick=()=>inspect(n,from,dialog.scrollTop);
     grid.append(b);
   });
   if(focus){
     dialog.scrollTop=focus.scroll;
     grid.children[focus.n-1].focus({preventScroll:true});
   }else if(from){
     const dest=grid.children[from.n-1].firstChild;
     dest.scrollIntoView({block:'center',behavior:'instant'});
     const a=from.rect,b=dest.getBoundingClientRect();
     if(!reduced.matches){
       dest.style.position='relative';dest.style.zIndex=3;
       const move=dest.animate([{transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.top)+'px) scale('+a.width/b.width+')',transformOrigin:'top left'},{transform:'none',transformOrigin:'top left'}],{duration:850,easing:'cubic-bezier(.22,.65,.25,1)'});
       move.onfinish=()=>{dest.style.zIndex='';dest.animate([{filter:'drop-shadow(0 0 18px #ffca65)'},{filter:'drop-shadow(0 7px 8px #0004)'}],850)};
     }
   }
 }
 function dust(){
   if(reduced.matches)return;
   const c=$('.puff-dust'),ctx=c.getContext('2d'),w=c.width=innerWidth,h=c.height=innerHeight;
   const sparks=Array.from({length:420},(_,i)=>{
     const j=i%4,a=Math.random()*Math.PI*2,v=(.25+Math.random())*Math.min(w*.39,h*.38);
     return {x:w*[.23,.78,.35,.69][j],y:h*[.32,.43,.6,.22][j],vx:v*Math.cos(a),vy:v*Math.sin(a),delay:[0,200,850,1030][j],r:Math.random()*2+.6};
   });
   const start=performance.now();
   function frame(now){
     if(!c.isConnected)return;
     ctx.clearRect(0,0,w,h);ctx.shadowColor='#ffac27';ctx.shadowBlur=6;
     for(const s of sparks){
       const t=(now-start-s.delay)/1600;if(t<0||t>1)continue;
       const d=1-(1-t)**3;
       ctx.globalAlpha=(1-t)*(.6+.4*Math.sin(t*24+s.x));
       ctx.fillStyle=s.r>1.6?'#fff2a8':'#ffbf38';
       ctx.beginPath();ctx.arc(s.x+s.vx*d,s.y+s.vy*d+130*t*t,s.r,0,Math.PI*2);ctx.fill();
     }
     if(now-start<2700)requestAnimationFrame(frame);else c.remove();
   }
   requestAnimationFrame(frame);
 }
 function reward(day,restart){
   const n=+day;
   screen('<canvas class="puff-dust" aria-hidden="true"></canvas><section class="puff-wrap"><h2 id="puff-heading">Сказка прочитана!</h2><button class="puff-prize" disabled aria-label="Перенести в коллекцию"><img alt="" src="'+back+'"><img alt="'+names[n-1]+'" src="'+front(n)+'"></button><p aria-live="polite">Сюрприз от Пуффа…</p><div class="puff-options"><button class="red-button home">На главную</button><button class="red-button peach again">Заново</button></div></section>');
   const prize=$('.puff-prize'),img=prize.lastChild;
   $('.home').onclick=()=>location.href='index.html';if(count()===10){const link=$('.home').cloneNode();link.className='red-button';link.textContent='Раскраска в Telegram';link.onclick=gift;$('.home').parentElement.before(link)};
   $('.again').onclick=()=>{dialog.close();restart()};
   prize.onclick=()=>album({n,rect:prize.getBoundingClientRect(),restart});
   dust();
   Promise.all([img.decode().catch(()=>{}),new Promise(r=>setTimeout(r,reduced.matches?0:950))]).then(()=>{
     if(!prize.isConnected||!dialog.open)return;
     prize.classList.add('shown');
     setTimeout(()=>{
       if(!prize.isConnected)return;
       prize.disabled=false;
       prize.nextElementSibling.textContent='Наклейка в альбоме! Нажми на карточку, чтобы открыть коллекцию.';
     },reduced.matches?0:850);
   });
 }
 function inspect(n,from,scroll){
   const backToAlbum=()=>album(from,{n,scroll});
   screen('<section class="puff-view"><h2 id="puff-heading">'+names[n-1]+'</h2><div class="puff-zoom"><img draggable="false" src="'+front(n)+'" alt="'+names[n-1]+'"></div><div class="magnify"><button aria-label="Уменьшить">−</button><output>100%</output><button aria-label="Увеличить">+</button></div></section>',backToAlbum);
   const box=$('.puff-zoom'),img=box.firstChild,minus=$('.magnify button'),plus=$('.magnify button:last-child');
   let k=1,x=0,y=0,prev;
   const fingers=new Map(),clamp=(v,m)=>Math.max(-m,Math.min(m,v));
   function paint(){
     const w=box.clientWidth,h=box.clientHeight,fit=Math.min(w/1108,h/1420);
     x=clamp(x,Math.max(0,(1108*fit*k-w)/2));y=clamp(y,Math.max(0,(1420*fit*k-h)/2));
     img.style.transform='translate('+x+'px,'+y+'px) scale('+k+')';
     box.style.cursor=k>1?'grab':'zoom-in';
     minus.disabled=k<=1;plus.disabled=k>=4;$('.magnify output').value=Math.round(k*100)+'%';
   }
   function zoom(value,a=0,b=0,dx=0,dy=0){
     const old=k;k=Math.max(1,Math.min(4,value));
     x=a+(x-a)*k/old+dx;y=b+(y-b)*k/old+dy;paint();
   }
   minus.onclick=()=>zoom(k-.5);plus.onclick=()=>zoom(k+.5);
   function point(e){const b=box.getBoundingClientRect();return [e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2]}
   box.onwheel=e=>{e.preventDefault();zoom(k*Math.exp(-e.deltaY*.002),...point(e))};
   box.ondblclick=e=>zoom(k>1?1:2,...point(e));
   function gesture(){
     const [a,b]=fingers.values();if(!a)return null;
     return b?[(a[0]+b[0])/2,(a[1]+b[1])/2,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))]:[...a,1];
   }
   box.onpointerdown=e=>{box.setPointerCapture(e.pointerId);fingers.set(e.pointerId,point(e));prev=gesture()};
   box.onpointermove=e=>{
     if(!fingers.has(e.pointerId))return;
     fingers.set(e.pointerId,point(e));const p=gesture();
     zoom(k*p[2]/prev[2],prev[0],prev[1],p[0]-prev[0],p[1]-prev[1]);prev=p;
   };
   box.onpointerup=box.onpointercancel=box.onlostpointercapture=e=>{fingers.delete(e.pointerId);prev=gesture()};
   const observer=new ResizeObserver(()=>{if(box.isConnected)paint();else observer.disconnect()});observer.observe(box);paint();
 }
 const count=()=>Array.from({length:10},(_,i)=>i+1).filter(owned).length;
 function gift(){if(count()===10)location.assign('https://t.me/good_st_factory/13')}
 window.PuffAlbum={owned,count,gift,clear,earn,preload,reward};
 $('#open-album')?.addEventListener('click',()=>album());
})();
