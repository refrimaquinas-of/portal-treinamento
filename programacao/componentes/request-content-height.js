'use strict';
// ResizeObserver only schedules work; changing the parent frame inside its delivery cycle
// can cause a cross-frame layout loop during login, pagination and font settling.
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else api.mount(root);})(typeof window==='object'?window:globalThis,function(){
 function create({measure,blocked,post,requestFrame,cancelFrame}){let pending=null,last=null,stopped=false;
  function flush(){pending=null;if(stopped||blocked())return;const height=measure();if(!Number.isFinite(height)||height<=0||height>=100000||height===last)return;last=height;post(height);}
  function schedule(){if(!stopped&&pending===null)pending=requestFrame(flush);}
  function stop(){stopped=true;if(pending!==null)cancelFrame(pending);pending=null;}
  return {schedule,stop};
 }
 function mount(win){const doc=win.document,app=doc.querySelector('#app');if(!app||doc.documentElement.dataset.portalContentHeight==='ready')return;doc.documentElement.dataset.portalContentHeight='ready';const control=create({measure:()=>Math.ceil(app.getBoundingClientRect().height)+32,blocked:()=>!!doc.querySelector('#dialog[open],#folder-window[open]'),post:height=>win.parent.postMessage({type:'portal-height',height},win.location.origin),requestFrame:fn=>win.requestAnimationFrame(fn),cancelFrame:id=>win.cancelAnimationFrame(id)});const observer=new win.ResizeObserver(control.schedule);observer.observe(app);for(const dialog of doc.querySelectorAll('#dialog,#folder-window'))dialog.addEventListener('close',control.schedule);win.addEventListener('resize',control.schedule);win.addEventListener('pagehide',event=>{if(!event.persisted){observer.disconnect();control.stop();}});
    win.addEventListener('pageshow',control.schedule);control.schedule();return control;}
 return {create,mount};
});
