(() => {
  'use strict';
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const layer=document.createElement('div');layer.className='cursor-sparkles';layer.setAttribute('aria-hidden','true');document.body.append(layer);
  let last=0,lastX=-100,lastY=-100;
  function sparkle(x,y,strong=false){
    while(layer.childElementCount>=28)layer.firstElementChild.remove();
    const dot=document.createElement('i');dot.className='cursor-sparkle';
    const size=strong?8+Math.random()*6:4+Math.random()*7;
    dot.style.left=x+'px';dot.style.top=y+'px';dot.style.setProperty('--size',size+'px');dot.style.setProperty('--dx',(Math.random()-.5)*42+'px');dot.style.setProperty('--dy',(-10-Math.random()*25)+'px');dot.style.setProperty('--spin',(Math.random()-.5)*120+'deg');
    dot.style.setProperty('--fade',(380+Math.random()*370)+'ms');
    layer.append(dot);
    dot.addEventListener('animationend',()=>dot.remove(),{once:true});
    setTimeout(()=>dot.remove(),850);
  }
  document.addEventListener('pointermove',e=>{
    const now=performance.now();if(now-last<34||Math.hypot(e.clientX-lastX,e.clientY-lastY)<8)return;
    if(e.pointerType==='touch'&&e.buttons===0)return;
    last=now;lastX=e.clientX;lastY=e.clientY;
    sparkle(e.clientX,e.clientY);
  },{passive:true});
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')sparkle(e.clientX,e.clientY,true);},{passive:true});
})();
