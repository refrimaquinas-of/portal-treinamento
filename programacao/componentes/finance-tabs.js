// Um só documento para as filas da mesma área. Pedidos, cadastros e mudança de conta continuam no roteador.
window.PortalFinanceTabs=(()=>{
 let active=null, selected='', uid=null;
 const parse=hash=>{
   const found=/^#(financeiro|comercial\/financeiro)(?:\/([\w-]+))?$/.exec(hash);
   if(!found)return null;
   const key=found[2]||'todos';
   return window.FinanceNavigation?.topics.some(t=>t.key===key)?{key,base:found[1],area:found[1].split('/')[0]}:null;
 };
 function change(from,to){
   const before=parse(from),after=parse(to),account=window.PortalAccount;
   if(!before||!after||before.base!==after.base||!account?.member||!account.user?.id||
    account.modules?.financeiro===false||window.PortalModuleState?.financeiro===false)return false;
   const frame=document.querySelector('#main #finance-service');
   const tab=document.querySelector('#main .finance-process-tabs [data-finance-topic="'+after.key+'"]');
   if(!tab||!frame||frame.hidden||frame.inert||frame.dataset.portalResume||document.querySelector('dialog[open]'))return false;
   try{
     const child=frame.contentWindow;
     if(!child?.PortalFinanceQueue?.switchTo(after.area,after.key,account.user.id))return false;
   }catch{return false}
   selected=to;uid=account.user.id;active=frame;
   for(const t of tab.parentElement.querySelectorAll('[data-finance-topic]')){
     t.classList.toggle('active',tab===t);
     if(tab===t)t.setAttribute('aria-current','page');else t.removeAttribute('aria-current');
   }
   revealTab(tab);
   window.PortalFlow?.title();
   return true;
 }
 function revealTab(tab){
   const chooser=document.querySelector('#main [data-fin-select]');
   if(chooser)chooser.value=tab.dataset.financeTopic;
   const rail=tab.parentElement;
   if(rail.scrollWidth<=rail.clientWidth+1)return;
   const box=rail.getBoundingClientRect(),rect=tab.getBoundingClientRect();
   if(rect.left<box.left+6)rail.scrollLeft-=box.left+6-rect.left;
   else if(rect.right>box.right-6)rail.scrollLeft+=rect.right-box.right+6;
 }
 const current=()=>!!active&&active.isConnected&&selected===location.hash&&window.PortalAccount?.user?.id===uid&&active===document.querySelector('#main #finance-service');
 function consume(event){
   if(!event?.newURL||!current())return false;
   const from=parse(new URL(event.oldURL).hash),to=parse(new URL(event.newURL).hash);
   return !!from&&from.base===to?.base;
 }
 function reselect(event,tab){
   const frame=document.querySelector('#main #finance-service');
   const child=frame?.contentWindow;
   if(!child||frame.hidden||frame.inert||frame.dataset.portalResume)return;
   if(child.location.hash.startsWith('#processo/')){
     event.preventDefault();revealTab(tab);return;
   }
   if(child.PortalFinanceQueue?.backToQueue?.(window.PortalAccount?.user?.id,tab.dataset.financeTopic))event.preventDefault();
 }
 function controls(area,key){
   if(!['comercial','financeiro'].includes(area))return '';
   const options=FinanceNavigation.forArea(area).map(t=>'<option value="'+t.key+'"'+(key===t.key?' selected':'')+'>'+t.label+(t.pending?' · Em definição':'')+'</option>').join('');
   return '<div class="ff-small-nav"><select data-fin-select aria-label="Processo financeiro">'+options+'</select><button type="button" data-fin-shortcuts aria-expanded="false">'+
     '<svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" fill="none" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>Atalhos</button></div>';
 }
 function toggleShortcuts(open){
   const btn=document.querySelector('#main [data-fin-shortcuts]');
   if(!btn)return;
   btn.setAttribute('aria-expanded',String(open));
 }
 window.addEventListener('click',event=>{
   const link=event.target.closest('a[href^="#"]');
   if(!link||link.hash===location.hash||event.defaultPrevented)return;
   const child=document.querySelector('#main #finance-service')?.contentWindow;
   if(child?.PortalFinanceQueue?.confirmExit(event,link)){
     const prior=document.querySelector('#main [data-finance-topic][aria-current=page]');
     if(prior)revealTab(prior);
   }
 },true);
 document.addEventListener('change',event=>{
   const pick=event.target.closest('#main [data-fin-select]');
   if(!pick)return;
   const tab=Array.from(document.querySelectorAll('#main [data-finance-topic]')).find(t=>t.dataset.financeTopic===pick.value);
   toggleShortcuts(false);
   tab?.click();
 });
 document.addEventListener('click',event=>{
   const btn=event.target.closest('#main [data-fin-shortcuts]');
   if(btn)toggleShortcuts(btn.getAttribute('aria-expanded')!=='true');
   else if(event.target.closest('#main [data-dw-tab-strip] a,#main [data-team-work-links] a'))toggleShortcuts(false);
 });
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&document.querySelector('#main [data-fin-shortcuts][aria-expanded=true]')){
     toggleShortcuts(false);document.querySelector('#main [data-fin-shortcuts]')?.focus({preventScroll:true});
   }
 });
 return {change,current,consume,revealTab,reselect,controls};
})();
