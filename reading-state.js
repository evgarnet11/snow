/* Local reading bookmarks are independent from scratch-card unlocks. */
(() => {
  'use strict';
  const prefix='effi-den-puff-reading-v1:';
  const memory=new Map();
  function bounded(v,max=1){return Number.isFinite(Number(v)) ? Math.min(max,Math.max(0,Number(v))) : 0;}
  function normalize(raw){
    const p=raw && typeof raw==='object'?raw:{};
    const completed=p.completed===true;
    return {page:Math.floor(bounded(p.page,9999)),ratio:bounded(p.ratio),progress:completed?1:bounded(p.progress),completed};
  }
  function load(day){
    let s=memory.get(day);
    try{const saved=localStorage.getItem(prefix+day);if(saved!==null)s=JSON.parse(saved);}catch{}
    return normalize(s);
  }
  function save(day,value){
    const s=normalize(value);memory.set(day,s);
    try{localStorage.setItem(prefix+day,JSON.stringify(s));}catch{}
    return s;
  }
  function reset(day){return save(day,{page:0,ratio:0,progress:0,completed:false});}
  window.AdventReading={load,save,reset};
})();
