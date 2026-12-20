(() => {
  'use strict';
  if('scrollRestoration' in history) history.scrollRestoration='manual';
  const $=id=>document.getElementById(id);
  const day=String(new URLSearchParams(location.search).get('day')||'1');
  const story=window.ADVENT_STORIES?.[day];
  const main=$('reader-main'),title=$('story-title'),sheet=$('reading-sheet'),image=$('scene-image'),text=$('scene-text'),scroller=$('reader-text-scroll'),actions=$('reader-actions'),pageIndicator=$('page-indicator'),progressFill=$('reader-progress-fill'),progressBar=progressFill.parentElement;
  const returnURL='index.html#day-'+day, calendarLink=$('calendar-link');
  calendarLink.href=returnURL;
  if(!story||!story.pages?.length){title.hidden=true;sheet.hidden=true;$('reader-unavailable').hidden=false;pageIndicator.hidden=true;$('font-button').hidden=true;document.body.classList.add('unavailable-story');return;}
  document.title=story.title+' — Новый год начинается со сказки';
  title.textContent=story.title;$('toolbar-story-title').textContent=story.title;
  const pages=story.pages,len=pages.length,words=pages.map(p=>p.paragraphs.reduce((n,s)=>n+s.trim().split(/\s+/).filter(Boolean).length,0)),total=words.reduce((a,b)=>a+b,0);
  let state=AdventReading.load(day);
  if(state.completed)PuffAlbum.earn(day);
  state.page=Math.min(state.page,len-1);
  let index=state.page,restoring=false,renderToken=0,scrollFrame=0;
  const clamp=v=>Math.max(0,Math.min(1,v));
  const isPane=()=>getComputedStyle(scroller).overflowY==='auto';
  function walked(i,fraction){return clamp((words.slice(0,i).reduce((a,b)=>a+b,0)+words[i]*clamp(fraction))/total);}
  function updateBar(){const p=state.completed?100:Math.min(99,Math.round(state.progress*100));progressFill.style.width=p+'%';progressBar.setAttribute('aria-valuenow',String(p));}
  function persist(){state.page=index;state=AdventReading.save(day,state);updateBar();}
  function maxScroll(){return isPane()?Math.max(0,scroller.scrollHeight-scroller.clientHeight):Math.max(0,document.documentElement.scrollHeight-window.innerHeight);}
  function getScroll(){return isPane()?scroller.scrollTop:window.scrollY;}
  function setScroll(ratio){const top=Math.round(maxScroll()*clamp(ratio));if(isPane())scroller.scrollTop=top;else window.scrollTo({top,behavior:'instant'});}
  function snapshot(){
    if(restoring)return;
    const max=maxScroll();state.ratio=max?clamp(getScroll()/max):0;
    const box=text.getBoundingClientRect();
    const visible=isPane()?clamp((scroller.scrollTop+scroller.clientHeight)/Math.max(1,scroller.scrollHeight)):(box.height?clamp((window.innerHeight-box.top)/box.height):0);
    state.progress=Math.max(state.progress,walked(index,visible));
    persist();
  }
  function restart(){state=AdventReading.reset(day);index=0;render(0);}
  function reward(){PuffAlbum.reward(day,restart);}
  function finish(){
    if(index!==len-1||state.completed)return;
    state.completed=true;
    state.progress=1;
    persist();
    PuffAlbum.earn(day);
    showActions();
    reward();
  }
  function button(label,className,onClick,dir){
    const b=document.createElement('button');b.type='button';b.className='red-button '+className;
    if(dir){
      const span=document.createElement('span');span.className='nav-label';span.textContent=label;b.append(span);
      const svg=document.createElementNS('http://www.w3.org/2000/svg','svg'),path=document.createElementNS('http://www.w3.org/2000/svg','path');
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','nav-chevron');
      path.setAttribute('d',dir==='prev'?'M14 6l-6 6 6 6':'M10 6l6 6-6 6');svg.append(path);b.append(svg);
      b.setAttribute('aria-label',dir==='prev'?'Предыдущий эпизод':'Следующий эпизод');
    }else b.textContent=label;
    b.addEventListener('click',onClick);return b;
  }
  function previous(){if(index===0)return;snapshot();index--;state.ratio=0;render(0);}
  function showActions(){
    actions.replaceChildren();const last=index===len-1;actions.classList.toggle('final-actions',last);
    if(last&&!state.completed){
      if(index>0)actions.append(button('Назад','restart-button',previous));
      actions.append(button('Закончить сказку','',finish));
    }else if(last){
      actions.append(button('Карточка Пуффа','',reward),button('На главную','restart-button',()=>location.href='index.html'),button('Заново','restart-button',restart));if(PuffAlbum.count()===10)actions.append(button('Раскраска','restart-button',PuffAlbum.gift));
    }else{
      const prev=button('Назад','page-step prev-button',previous,'prev');prev.disabled=index===0;
      const next=button('Дальше','page-step',()=>{if(index>=len-1)return;snapshot();state.progress=Math.max(state.progress,walked(index,1));index++;state.ratio=0;render(0);},'next');next.disabled=index===len-1;
      const dots=document.createElement('div');dots.className='episode-dots';dots.setAttribute('aria-label','Эпизод '+(index+1)+' из '+len);
      for(let j=0;j<len;j++){const dot=document.createElement('i');dot.className=j===index?'current':j<index?'past':'';dot.setAttribute('aria-hidden','true');dots.append(dot);}
      actions.append(prev,dots,next);
    }
  }
  function render(ratio){
    const token=++renderToken;restoring=true;main.setAttribute('aria-busy','true');setScroll(0);
    if(index===len-1)PuffAlbum.preload(day);
    const p=pages[index];pageIndicator.textContent=(index+1)+' из '+len;
    image.alt=p.alt;image.src=p.image;image.loading='eager';image.decoding='async';
    text.replaceChildren(...p.paragraphs.map(value=>{const el=document.createElement('p');el.textContent=value;return el;}));
    showActions();state.ratio=clamp(ratio);persist();
    if(pages[index+1]){const preload=new Image();preload.src=pages[index+1].image;}
    Promise.all([typeof image.decode==='function'?image.decode().catch(()=>{}):Promise.resolve(),document.fonts?.ready??Promise.resolve()]).then(()=>{
      requestAnimationFrame(()=>{if(token!==renderToken)return;setScroll(ratio);requestAnimationFrame(()=>{if(token!==renderToken)return;restoring=false;main.setAttribute('aria-busy','false');state.ratio=clamp(ratio);persist();if(index===len-1)snapshot();});});
    });
  }
  const fontButton=$('font-button'),fontMenu=$('font-menu'),fontKey='effi-den-puff-reader-font-v1';
  const sizes=['normal','large','xlarge'];
  let size='normal';
  try{const saved=localStorage.getItem(fontKey);if(sizes.includes(saved))size=saved;}catch{}
  function applySize(value){size=value;document.body.dataset.textSize=value;for(const b of fontMenu.querySelectorAll('[data-size]'))b.setAttribute('aria-pressed',String(b.dataset.size===value));}
  function closeFont(){fontMenu.hidden=true;fontButton.setAttribute('aria-expanded','false');}
  applySize(size);
  fontButton.addEventListener('click',()=>{fontMenu.hidden=!fontMenu.hidden;fontButton.setAttribute('aria-expanded',String(!fontMenu.hidden));});
  document.addEventListener('pointerdown',e=>{if(!fontMenu.hidden&&!fontMenu.contains(e.target)&&!fontButton.contains(e.target))closeFont();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!fontMenu.hidden){closeFont();fontButton.focus();}});
  fontMenu.addEventListener('click',e=>{const value=e.target.closest('[data-size]')?.dataset.size;if(!sizes.includes(value))return;snapshot();const ratio=state.ratio;restoring=true;applySize(value);try{localStorage.setItem(fontKey,value);}catch{}closeFont();fontButton.focus({preventScroll:true});requestAnimationFrame(()=>{setScroll(ratio);requestAnimationFrame(()=>{restoring=false;state.ratio=ratio;persist();});});});
  const viewer=$('image-viewer'),viewport=$('zoom-viewport'),viewerImg=$('viewer-image'),one=$('zoom-one'),two=$('zoom-two');
  let scale=1,previousFocus=null,fitWidth=1,fitHeight=1,touches=new Map(),gesture=null;
  const zoomValue=$('zoom-value');
  const clampScale=v=>Math.min(2,Math.max(1,v));
  function fit(){
    const aspect=(viewerImg.naturalWidth&&viewerImg.naturalHeight)?viewerImg.naturalWidth/viewerImg.naturalHeight:4/3;
    const bounds=viewport.getBoundingClientRect();
    fitWidth=Math.max(1,Math.min(bounds.width,bounds.height*aspect));fitHeight=fitWidth/aspect;
  }
  function pointAt(x,y){
    const b=viewerImg.getBoundingClientRect();
    return {x:Math.max(0,Math.min(1,(x-b.left)/Math.max(1,b.width))),y:Math.max(0,Math.min(1,(y-b.top)/Math.max(1,b.height)))};
  }
  function centre(){const b=viewport.getBoundingClientRect();return {x:b.left+viewport.clientWidth/2,y:b.top+viewport.clientHeight/2};}
  function zoom(value,anchor=null,target=null){
    target ||= centre();anchor ||= pointAt(target.x,target.y);
    scale=clampScale(value);
    viewerImg.style.width=(fitWidth*scale)+'px';viewerImg.style.height=(fitHeight*scale)+'px';
    one.setAttribute('aria-pressed',String(scale<=1.001));two.setAttribute('aria-pressed',String(scale>=1.999));
    zoomValue.textContent=Math.round(scale*100)+'%';viewport.style.cursor=scale>1?'grab':'default';
    const b=viewerImg.getBoundingClientRect();
    viewport.scrollLeft+=b.left+b.width*anchor.x-target.x;
    viewport.scrollTop+=b.top+b.height*anchor.y-target.y;
  }
  function resetZoom(){
    fit();zoom(1,{x:.5,y:.5},centre());viewport.scrollLeft=0;viewport.scrollTop=0;
  }
  function openViewer(){
    snapshot();closeFont();previousFocus=document.activeElement;
    touches.clear();gesture=null;
    viewerImg.src=pages[index].image;viewerImg.alt=pages[index].alt;
    viewer.showModal();requestAnimationFrame(resetZoom);$('viewer-close').focus({preventScroll:true});
    if(viewerImg.decode)viewerImg.decode().then(()=>{if(viewer.open&&!touches.size){const c=centre(),a=pointAt(c.x,c.y);fit();zoom(scale,a,c);}}).catch(()=>{});
  }
  function closeViewer(){if(viewer.open)viewer.close();}
  $('scene-image-button').addEventListener('click',openViewer);$('inspect-image').addEventListener('click',openViewer);
  $('viewer-close').addEventListener('click',closeViewer);$('viewer-done').addEventListener('click',closeViewer);
  viewer.addEventListener('close',()=>{previousFocus?.focus?.({preventScroll:true});touches.clear();gesture=null;});
  one.addEventListener('click',()=>zoom(1,{x:.5,y:.5},centre()));two.addEventListener('click',()=>zoom(2));
  function startGesture(){
    const p=[...touches.values()];
    if(p.length>=2){
      const mid={x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2};
      gesture={type:'pinch',distance:Math.max(1,Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)),scale,anchor:pointAt(mid.x,mid.y)};
    }else if(p.length===1)gesture={type:'pan',x:p[0].x,y:p[0].y,left:viewport.scrollLeft,top:viewport.scrollTop};
    else gesture=null;
  }
  viewport.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    if(touches.size>=2)return;
    e.preventDefault();touches.set(e.pointerId,{x:e.clientX,y:e.clientY});viewport.setPointerCapture(e.pointerId);
    startGesture();if(scale>1)viewport.style.cursor='grabbing';
  });
  viewport.addEventListener('pointermove',e=>{
    if(!touches.has(e.pointerId)||!gesture)return;e.preventDefault();
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const p=[...touches.values()];
    if(gesture.type==='pinch'&&p.length>=2){
      const mid={x:(p[0].x+p[1].x)/2,y:(p[0].y+p[1].y)/2};
      const d=Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y);
      zoom(gesture.scale*d/gesture.distance,gesture.anchor,mid);
    }else if(gesture.type==='pan'&&p.length===1&&scale>1){
      viewport.scrollLeft=gesture.left+gesture.x-p[0].x;viewport.scrollTop=gesture.top+gesture.y-p[0].y;
    }
  });
  for(const type of ['pointerup','pointercancel','lostpointercapture'])viewport.addEventListener(type,e=>{if(touches.delete(e.pointerId))startGesture();viewport.style.cursor=scale>1?'grab':'default';});
  // Desktop mouse wheel and keyboard scroll remain native; pinch is confined to the picture.
  window.addEventListener('resize',()=>{if(viewer.open){const c=centre(),anchor=pointAt(c.x,c.y);fit();zoom(scale,anchor,c);startGesture();}});
  function scheduleSnapshot(){if(restoring||viewer.open)return;if(scrollFrame)cancelAnimationFrame(scrollFrame);scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;snapshot();});}
  scroller.addEventListener('scroll',scheduleSnapshot,{passive:true});window.addEventListener('scroll',scheduleSnapshot,{passive:true});
  window.addEventListener('pagehide',()=>{if(!restoring)snapshot();else persist();});document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&!restoring)snapshot();});
  calendarLink.addEventListener('click',()=>{if(!restoring)snapshot();});
  render(state.ratio);
})();
