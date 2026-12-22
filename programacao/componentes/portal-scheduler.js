/* Portal 3.1: foreground read polling only. Autosave/upload queues keep their native timers. */
(()=>{
 if(typeof window==='undefined'||window.PortalScheduler)return;
 const jobs=new Map(),nativeSet=window.setTimeout.bind(window),nativeClear=window.clearTimeout.bind(window),nativeIntervalClear=window.clearInterval.bind(window);
 const skew=Math.random(),origin=Date.now();
 let timer=0,sequence=-100000,queued=false,parked=false,lastWake=-Infinity;
 function visible(){
   if(parked||document.hidden)return false;
   try{
     const frame=window.frameElement;
     if(frame&&(!frame.isConnected||frame.closest('[hidden]')||frame.ownerDocument.defaultView.getComputedStyle(frame).display==='none'))return false;
   }catch{}
   return true;
 }
 function next(ms,now){
   const due=origin+(Math.floor((now-origin)/ms)+1)*ms+Math.floor(Math.min(2100,ms*.075)*skew);
   return due-now<Math.min(800,ms*.2)?due+ms:due;
 }
 function disarm(){if(timer)nativeClear(timer);timer=0}
 function arm(){
   disarm();
   if(!jobs.size||!visible())return;
   let due=Infinity;
   for(const job of jobs.values())if(!job.running)due=Math.min(due,job.due);
   if(due!==Infinity)timer=nativeSet(tick,Math.max(50,due-Date.now()));
 }
 function schedule(){
   if(queued)return;
   queued=true;queueMicrotask(()=>{queued=false;arm()});
 }
 function report(error){if(typeof window.reportError==='function')window.reportError(error);else console.error(error)}
 function tick(){
   disarm();
   if(!visible())return;
   const now=Date.now();
   for(const [id,job]of jobs){
     if(job.running||job.due>now)continue;
     job.running=true;job.due=next(job.period,now);
     try{
       Promise.resolve(job.callback(...job.args)).catch(report).finally(()=>{
         if(jobs.has(id)){job.running=false;schedule()}
       });
     }catch(e){job.running=false;report(e)}
   }
   schedule();
 }
 function every(callback,period,...args){
   if(typeof callback!=='function')throw TypeError('Polling callback must be a function');
   period=Math.max(100,Number(period)||1000);
   const id=sequence--;
   jobs.set(id,{callback,period,args,running:false,due:next(period,Date.now())});schedule();
   return id;
 }
 function cancel(id){if(jobs.delete(id))schedule();else nativeIntervalClear(id)}
 // Nunca deixar ativo o temporizador que existia antes da retomada.
 function resume(event){
   disarm();
   if(!visible()){lastWake=-Infinity;return}
   const stamp=performance.now();
   if(event&&stamp-lastWake<700){schedule();return}
   lastWake=stamp;
   const now=Date.now();
   for(const job of jobs.values())if(!job.running)job.due=now;
   tick();
 }
 document.addEventListener('visibilitychange',resume);
 window.addEventListener('portal-frame-visibility',resume);
 window.addEventListener('pagehide',()=>{parked=true;lastWake=-Infinity;disarm()});
 window.addEventListener('pageshow',event=>{parked=false;if(event.persisted)resume(event)});
 window.PortalScheduler=Object.freeze({every,cancel,refresh:()=>resume()});
})();
