'use strict';
/* Keep embedded request dialogs in the visible viewport without moving/reloading the iframe. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else{root.PortalFrameViewport=api;api.mount(root);}})(typeof window!=='undefined'?window:globalThis,function(){
 const properties=['position','top','left','right','bottom','width','height','min-height','max-height','max-width','margin','box-sizing','transform','animation'];
 const positive=(value,fallback)=>Number.isFinite(value)&&value>0?value:fallback;
 function viewport(view){
  const width=Math.max(1,Math.floor(positive(view.width,positive(view.layoutWidth,1)))),height=Math.max(1,Math.floor(positive(view.height,positive(view.layoutHeight,1))));
  return {width,height,left:Math.max(0,Number.isFinite(view.left)?view.left:0),top:Math.max(0,Number.isFinite(view.top)?view.top:0)};
 }
 function trustedMessage(event,origin,frame){return !!frame&&event.origin===origin&&event.source===frame.contentWindow&&event.data&&typeof event.data==='object'&&(event.data.type==='portal-modal'&&typeof event.data.open==='boolean'||event.data.type==='portal-height'&&Number.isFinite(event.data.height)&&event.data.height>0&&event.data.height<100000);}
 function createController({getFrame,getViewport}){
  let state=null;
  function restore(){if(!state)return;const {frame,saved}=state;state=null;for(const [name,prior]of Object.entries(saved))if(prior.value)frame.style.setProperty(name,prior.value,prior.priority);else frame.style.removeProperty(name);}
  function refresh(){
   const frame=getFrame();if(state&&state.frame!==frame)restore();
   if(!frame||frame.isConnected===false||!frame.classList.contains('service-modal-open')){restore();return;}
   if(!state)state={frame,saved:Object.fromEntries(properties.map(name=>[name,{value:frame.style.getPropertyValue(name),priority:frame.style.getPropertyPriority(name)}]))};
   const box=viewport(getViewport()),css={position:'fixed',top:box.top+'px',left:box.left+'px',right:'auto',bottom:'auto',width:box.width+'px',height:box.height+'px','min-height':'0px','max-height':box.height+'px','max-width':box.width+'px',margin:'0px','box-sizing':'border-box',transform:'none',animation:'none'};
   for(const [name,value]of Object.entries(css))if(frame.style.getPropertyValue(name)!==value||frame.style.getPropertyPriority(name))frame.style.setProperty(name,value);
  }
  function rememberHeight(height,padding=0){if(!state||state.frame!==getFrame()||!Number.isFinite(height)||height<=0||height>=100000)return;const extra=Number.isFinite(padding)?Math.max(0,padding):0;state.saved.height={value:(height+extra)+'px',priority:''};}
  return {refresh,rememberHeight,restore,get active(){return !!state;}};
 }
 function mount(win){
  if(win.document.documentElement.dataset.portalFrameViewport==='ready')return;win.document.documentElement.dataset.portalFrameViewport='ready';
  const doc=win.document,getFrame=()=>doc.getElementById('real-service');let scheduled=false,lastFrame=null;
  const controller=createController({getFrame,getViewport:()=>({width:win.visualViewport?.width,height:win.visualViewport?.height,left:win.visualViewport?.offsetLeft,top:win.visualViewport?.offsetTop,layoutWidth:doc.documentElement.clientWidth||win.innerWidth,layoutHeight:win.innerHeight})});
  function schedule(){if(scheduled)return;scheduled=true;win.requestAnimationFrame(()=>{scheduled=false;controller.refresh();});}
  win.addEventListener('message',event=>{
   const frame=getFrame();if(!trustedMessage(event,win.location.origin,frame))return;
   if(event.data.type==='portal-height'){let padding=0;try{padding=parseFloat(win.getComputedStyle(frame.contentDocument.body).paddingBottom)||0;}catch{}controller.rememberHeight(event.data.height,padding);}
   // Run after the existing message handlers, including their inline list-height assignment.
   schedule();
  });
  win.addEventListener('resize',schedule);win.visualViewport?.addEventListener('resize',schedule);win.visualViewport?.addEventListener('scroll',schedule);
  function start(){lastFrame=getFrame();new win.MutationObserver(()=>{const next=getFrame();if(next!==lastFrame){lastFrame=next;schedule();}}).observe(doc.body,{childList:true,subtree:true});schedule();}
  if(doc.body)start();else doc.addEventListener('DOMContentLoaded',start,{once:true});
  return controller;
 }
 return {viewport,trustedMessage,createController,mount};
});
