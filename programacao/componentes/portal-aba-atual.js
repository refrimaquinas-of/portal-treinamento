'use strict';
(() => {
  if (window !== parent) return;
  const key='portal.workspace.tab.v1';
  const reload=performance.getEntriesByType('navigation')[0]?.type==='reload';
  const area=location.pathname+location.search+location.hash;
  const account=()=>window.PortalAccount?.user?.id;
  function screens() {
    const main=document.getElementById('main');
    if (!main) return [];
    const views=[{path:'portal',root:main}];
    for (const frame of main.querySelectorAll('iframe')) {
      try {
        const doc=frame.contentDocument;
        if(doc?.body && doc.location.origin===location.origin) views.push({path:doc.location.pathname+doc.location.search.replace(/[?&]v=[a-f0-9]+/g,'')+doc.location.hash,root:doc.body});
      } catch {}
    }
    return views;
  }
  function tabs(root){
    return [...root.querySelectorAll('[role="tablist"] button[role="tab"]')].filter(b=>
      !b.disabled && b.getClientRects().length && !b.closest('dialog,form,[role="dialog"]'));
  }
  function identity(b) {
    if (b.id) return 'id:'+b.id;
    if (b.dataset.dwTab) return 'work:'+b.dataset.dwTab;
    const label=b.getAttribute('aria-label') || b.textContent.replace(/\s*\d+\s*$/,'').trim();
    return label ? 'label:'+label.slice(0,100) : '';
  }
  const viewsByArea=new Map(), attached=new WeakSet();
  let timer, restoring=false;
  const here=()=>location.pathname+location.search+location.hash;
  const currentKey=()=>JSON.stringify([account(),here()]);
  function watch(doc) {
    if(!doc || attached.has(doc))return;
    attached.add(doc);
    for(const event of ['pointerdown','keydown'])doc.addEventListener(event,cancel,true);
    doc.addEventListener('click',event=>{
      const b=event.target.closest?.('[role="tablist"] button[role="tab"]');
      if(!b || !event.isTrusted || !account() || b.closest('dialog,form,[role="dialog"]')) return;
      const route=here(),owner=account();
      requestAnimationFrame(()=>{if(route===here() && owner===account())save();});
    },true);
  }
  function save(){
    if(!account())return;
    const selected=[];
    for(const view of screens())for(const tab of tabs(view.root)){
      if(tab.getAttribute('aria-selected')==='true'&&identity(tab))selected.push({path:view.path,id:identity(tab)});
    }
    if(selected.length)viewsByArea.set(currentKey(),selected);
  }
  function cancel(){clearInterval(timer);restoring=false;}
  function restore(){
    cancel();
    const route=here(), owner=account(), saved=viewsByArea.get(currentKey());
    if(!owner||!saved?.length)return;
    let pending=saved.slice();
    restoring=true;
    const deadline=Date.now()+15000;
    timer=setInterval(()=>{
      if(Date.now()>deadline || here()!==route || owner!==account()){cancel();return;}
      for(const view of screens()){
        watch(view.root.ownerDocument);
        const visible=tabs(view.root);
        pending=pending.filter(item=>{
          if(view.path!==item.path)return true;
          const matches=visible.filter(b=>identity(b)===item.id);
          if(matches.length!==1)return true;
          const b=matches[0];if(b.getAttribute('aria-selected')!=='true')b.click();
          return false;
        });
      }
      if(!pending.length)cancel();
    },160);
  }
  watch(document);
  document.addEventListener('load',e=>{
    const f=e.target;
    if(f.tagName==='IFRAME'&&f.closest('#main')){try{watch(f.contentDocument);}catch{}}
  },true);
  addEventListener('hashchange',restore);
  addEventListener('pagehide',()=>{
    try{
      if(!restoring)save();
      const selected=viewsByArea.get(currentKey());
      if(account()&&selected?.length)sessionStorage.setItem(key,JSON.stringify({owner:account(),area:here(),selected}));
      else sessionStorage.removeItem(key);
    }catch{}
  });
  let previous;
  try{if(reload)previous=JSON.parse(sessionStorage.getItem(key));sessionStorage.removeItem(key);}catch{}
  if(previous?.area===area&&Array.isArray(previous.selected)){
    const deadline=Date.now()+15000;
    timer=setInterval(()=>{
      if(here()!==area||Date.now()>deadline){cancel();return;}
      if(!account())return;
      cancel();
      if(account()===previous.owner){viewsByArea.set(currentKey(),previous.selected);restore();}
    },100);
  }
})();