(()=>{
 'use strict';
 const compact=matchMedia('(max-width: 760px)');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let pending;
 function stop(){if(!pending)return; clearTimeout(pending.timer);pending=null}
 for(const event of ['wheel','touchstart','pointerdown','keydown','pagehide'])window.addEventListener(event,stop,{passive:true,capture:true});
 const routes=[
   ['.dw-inbox-nav button','.dw-inbox-nav + *'],['.st-inbox-nav button','.work-library #task-results, #task-results'],
   ['.dw-tabs [data-dw-tab]','.dw-kpis, .dw-tabs ~ .dw-list, .dw-tabs ~ section:not([hidden]), .dw-tabs ~ .dw-empty, .dw-tabs ~ .dw-filters'],
   ['.panel-nav [data-queue]','#list-results'],
   ['.rt-tabs [data-tab]','#rt-content'],
   ['#v3-biblioteca-view [data-lmode]','#v3-biblioteca-view .v3-split'],
   ['.dw-kpis [data-dw-kpi],.dw-kpis button','.dw-list,.dw-empty'],
 ];
 function view(){
   const task=pending;
   if(!task||!compact.matches||document.querySelector('dialog[open]')||performance.now()>task.end)return stop();
   const target=[...document.querySelectorAll(task.selector)].find(el=>el.offsetHeight);
   if(!target||target===task.before&&target.firstElementChild===task.child&&performance.now()<task.start+300){task.timer=setTimeout(view,70);return}
   const r=target.getBoundingClientRect();
   const inFrame=window!==window.top;
   const pad=inFrame?88:18;
   const y=r.top+(inFrame&&window.frameElement?window.frameElement.getBoundingClientRect().top:0);
   const h=inFrame&&window.frameElement?window.parent.innerHeight:innerHeight;
   stop();
   if(y>=pad-12&&y+Math.min(160,r.height)<=h-82)return;
   const margin=target.style.scrollMarginTop;
   target.style.scrollMarginTop=pad+'px';
   target.scrollIntoView({block:'start',inline:'nearest',behavior:reduced.matches?'instant':'smooth'});
   target.style.scrollMarginTop=margin;
 }
 document.addEventListener('click',ev=>{
   if(!compact.matches||ev.button||ev.altKey||ev.ctrlKey||ev.metaKey||ev.shiftKey||!ev.target.closest)return;
   const hit=routes.find(([from])=>ev.target.closest(from));
   if(!hit)return;
   stop();const selector=hit[1],before=document.querySelector(selector),start=performance.now();
   pending={selector,before,child:before?.firstElementChild,start,end:start+2600,timer:setTimeout(view,95)};
 },true);
})();


// Rótulos breves apenas quando houver pouco espaço. Mantém a descrição completa para leitores de tela.
(()=>{
 const narrow=matchMedia('(max-width: 480px)');
 const labels=new Map([['Acompanhamento da equipe','Equipe'],['Minhas atividades','Minhas'],['Modelos do setor','Modelos'],['Minhas requisições','Minhas'],['Enviadas por mim','Enviadas'],['Recebidas pelo setor','Recebidas'],['Todas as pastas','Pastas'],['Tarefas por departamento','Tarefas do setor'],['Do combinado à conferência','Checklists e rotinas']]);
 const selector='.dw-tabs [data-dw-tab] span:first-child,.st-inbox-nav button,.panel-nav a[data-queue],#v3-biblioteca-view [data-lmode],.portal-page-title h1';
 const memory=new WeakMap();
 function apply(el){
   if(el.children.length)return;
   const s=el.textContent.trim(),prior=memory.get(el);
   if(narrow.matches&&labels.has(s)){
     memory.set(el,{text:s,label:el.getAttribute('aria-label')});
     if(el.matches('span'))el.setAttribute('title',s);
     else if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label',s);
     el.textContent=labels.get(s);
   }else if(!narrow.matches&&prior&&s===labels.get(prior.text)){
     el.textContent=prior.text;
     if(!prior.label)el.removeAttribute('aria-label');
     if(el.matches('span'))el.removeAttribute('title');
     memory.delete(el);
   }
 }
 function refresh(){document.querySelectorAll(selector).forEach(apply)}
 refresh();narrow.addEventListener('change',refresh);
 const main=document.querySelector('#dept-work-app,#security-tasks,#main,main')||document.body;
 new MutationObserver(list=>{
   if(!narrow.matches)return;
   for(const change of list)for(const el of change.addedNodes){
     if(el.nodeType!==1)continue;
     if(el.matches(selector))apply(el);
     if(el.childElementCount)el.querySelectorAll(selector).forEach(apply);
   }
 }).observe(main,{childList:true,subtree:true});
})();
