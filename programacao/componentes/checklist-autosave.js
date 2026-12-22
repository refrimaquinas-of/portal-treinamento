'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChecklistAutosave=api;})(typeof globalThis==='object'?globalThis:this,()=>{
 const interval=30000;
 function start({save,isActive,onError=()=>{},schedule=setInterval,cancel=clearInterval}){
  let stopped=false,running=null;
  function flush(){if(stopped||running||!isActive())return running||Promise.resolve();running=Promise.resolve().then(save).catch(onError).finally(()=>{running=null;});return running;}
  const timer=schedule(flush,interval);
  return {flush,stop(){stopped=true;cancel(timer);}};
 }
 return {interval,start};
});
