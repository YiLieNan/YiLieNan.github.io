/* Add the column to the existing Learning category without altering theme templates. */
(() => {
  if (window.__ysyxColumnEntry) return;
  window.__ysyxColumnEntry = true;
  let queued=false;
  function update() {
    queued=false;
    let path;
    try{path=decodeURIComponent(location.pathname);}catch{return;}
    if (!/^\/categories\/学习\/?(?:page\/\d+\/?)?$/.test(path)) return;
    const wrap=document.querySelector('#main .archives-outer-wrap .category-wrap');
    if (!wrap || wrap.querySelector('[data-ysyx-column-entry]')) return;
    const item=document.createElement('div');
    item.className='archives-category-list-item ysyx-category-entry';
    item.dataset.ysyxColumnEntry='1';
    const a=document.createElement('a');
    a.className='archives-category-list-link';
    a.href='/ysyx/';
    a.textContent='一生一芯 · 学习记录';
    item.append(a);
    wrap.append(item);
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(update);}}
  function start(){
    schedule();
    const content=document.querySelector('#wrap')||document.body;
    if(content)new MutationObserver(schedule).observe(content,{childList:true,subtree:true});
    document.addEventListener('pjax:complete',schedule);
    document.addEventListener('pjax:success',schedule);
    window.addEventListener('popstate',schedule);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
