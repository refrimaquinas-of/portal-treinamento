'use strict';
// Um encaixe por tela. O guia nunca procura lacunas entre os itens durante a leitura.
(()=>{
 if (window !== window.top || window.DedeDock) return;

 const mobile = matchMedia('(max-width:760px)');
 const coarse = matchMedia('(pointer:coarse)');
 const view = window.visualViewport;
 const seenDocs = new WeakSet();
 let pending = false;
 let observed = [];
 const resize = window.ResizeObserver && new ResizeObserver(schedule);
 function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(()=>{ pending = false; sync(); });
 }
 function observeLayout(nodes) {
  if (!resize || (nodes.length === observed.length && nodes.every((n,i)=>observed[i]===n))) return;
  resize.disconnect();
  observed = nodes;
  for (const n of nodes) if(n) resize.observe(n);
 }
 function listen(doc) {
  if (!doc?.body || seenDocs.has(doc)) return;
  seenDocs.add(doc);
  const w=doc.defaultView;
  for (const name of ['focusin','focusout','close','cancel']) doc.addEventListener(name,schedule,true);
  // Só interessam janelas, navegação e camadas. Nada percorre as mensagens ou os cartões.
  const events = new w.MutationObserver(records=>{
   for (const rec of records) {
    if (rec.type==='attributes' || [...rec.addedNodes,...rec.removedNodes].some(n=>
        n.nodeType===1 && (n.matches('dialog,iframe,.sidebar,.p3-tabbar,.p3-more,#dede-guide') ||
        (n.childElementCount && n.querySelector('dialog[open],.p3-tabbar,.sidebar'))))) {
     schedule();break;
    }
   }
  });
  events.observe(doc.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  const shell = new w.MutationObserver(schedule);
  shell.observe(doc.body,{attributes:true,attributeFilter:['class']});
  shell.observe(doc.documentElement,{attributes:true,attributeFilter:['class','data-portal-area']});
  doc.addEventListener('load',ev=>{if(ev.target?.tagName==='IFRAME') schedule()},true);
 }
 function obstructed(bar) {
  const body=document.body;
  if (body.matches('.login-page,.service-modal-open,.social-overlay-open,.profile-dialog-open,.portal-search-open,.dede-chat-open') || document.documentElement.classList.contains('tablet-drawer')
      || document.querySelector('.p3-more.p3-open') || bar?.classList.contains('p3-hidden')) return true;
  const docs=[document];
  for(const f of document.querySelectorAll('iframe')) {
   try {
    if (!f.contentDocument?.body || f.closest('[hidden],[inert]') || !f.getClientRects().length || getComputedStyle(f).visibility==='hidden') continue;
    listen(f.contentDocument);docs.push(f.contentDocument);
   } catch {}
  }
  const keyboard=(mobile.matches||coarse.matches) && view && view.height < innerHeight-120 && view.scale<=1.1;
  for(const doc of docs) {
   const active=doc.activeElement;
   if (doc.querySelector('dialog[open]') || doc.querySelector('#routine-module')?.shadowRoot?.querySelector('dialog[open]')) return true;
   if (keyboard && (active?.shadowRoot?.activeElement||active)?.matches('textarea,select,input,[contenteditable=true]')) return true;
  }
  return false;
 }
 const set=(e,name,value)=>{if(e.style.getPropertyValue(name)!==value)e.style.setProperty(name,value)};
 function dock(h,mode,compact) {
  if (h.dataset.dock!==mode) h.dataset.dock=mode;
  h.classList.toggle('dede-compact',compact);
 }
 function point(h,x,y) {
  const left=Math.round(x)+'px',top=Math.round(y)+'px';
  set(h,'--dede-left',left);set(h,'--dede-top',top);
  h.classList.toggle('dede-label-right',x<225);
 }
 function coordinates() {
  if (typeof dedePosition==='undefined'||!dedePosition||mobile.matches||coarse.matches) return null;
  return Number.isFinite(dedePosition.x)&&Number.isFinite(dedePosition.y)?dedePosition:null;
 }
 function free(h,pos) {
  dock(h,'free',false);
  const x=Math.max(8,Math.min(innerWidth-80,pos.x)),y=Math.max(8,Math.min(innerHeight-86,pos.y));
  point(h,x,y);
 }
 // Uma escolha por conta neste navegador. O computador mantém a ajuda na lateral.
 let ownerKey=null,dismissed=false;
 function prepare(host,id) {
  const key=id==null||id==='' ? '' : 'portal-dede-mobile-hidden:'+id;
  if(key!==ownerKey) {
   ownerKey=key;dismissed=false;
   try { if(key)dismissed=localStorage.getItem(key)==='1'; } catch {}
  }
  host.classList.toggle('dede-dismissed',dismissed);
  if(host.querySelector('.dede-dismiss'))return;
  const close=document.createElement('button');
  close.type='button';close.className='dede-dismiss';
  close.setAttribute('aria-label','Ocultar o Dedé');
  close.title='Ocultar o Dedé';
  close.innerHTML='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
  close.addEventListener('click',event=>{
   event.stopPropagation();
   if(!mobile.matches||!host.isConnected)return;
   setDismissed(true);
   if(!event.detail)document.querySelector('[data-p3-more]')?.focus({preventScroll:true});
  });
  host.append(close);
 }
 function setDismissed(hide) {
  dismissed=hide;
  document.getElementById('dede-guide')?.classList.toggle('dede-dismissed',hide);
  if(!ownerKey)return;
  try {
   if(hide)localStorage.setItem(ownerKey,'1');
   else localStorage.removeItem(ownerKey);
  }catch{} // Navegação privada pode bloquear a gravação. A aba ainda lembra a escolha.
 }
 window.addEventListener('storage',event=>{
  if(!ownerKey || (event.key!==ownerKey && event.key!==null))return;
  dismissed=event.newValue==='1';
  document.getElementById('dede-guide')?.classList.toggle('dede-dismissed',dismissed);
 });
 function sync() {
  const host=document.getElementById('dede-guide');
  if(!host){observeLayout([]);return}
  const shell=!host.classList.contains('dede-standalone');
  if(shell)prepare(host,window.PortalAccount?.user?.id);
  else if(!host.querySelector('.dede-dismiss'))prepare(host);
  const immersive=document.querySelector('#main #real-service[src$="#atendimentos"],#main>#real-service[data-wa-fullscreen]') ||
      (mobile.matches && document.querySelector('#main>iframe[data-conecta-frame]'));
  const bar=shell && mobile.matches && !immersive ? document.querySelector('nav.p3-tabbar'):null;
  const rail=shell && !mobile.matches && !immersive ? document.querySelector('.sidebar'):null;
  const nav=rail?.querySelector('#portal-navigation,.main-nav');
  const foot=nav?.querySelector(':scope > [data-real-logout]');
  const account=nav?.querySelector(':scope > [data-action=account]');
  observeLayout([rail,nav,foot,account,bar]);
  host.classList.toggle('dede-obstructed',obstructed(bar));
  if(host.classList.contains('dede-moving')) return;
  const pos=coordinates();
  const rect=rail?.getBoundingClientRect();
  const fixedRail=rect && rect.width>=60 && rect.left>=-1 && getComputedStyle(rail).position==='fixed';
  if (pos) free(host,pos);
  else if (bar && bar.offsetHeight && document.documentElement.classList.contains('p3-mobile')) {
   dock(host,'bar',true);
   set(host,'--dede-bar-height',bar.offsetHeight+'px');
  } else if (fixedRail && foot && account && rect.width>=216 && !coarse.matches &&
      foot.offsetHeight && account.offsetHeight) {
   dock(host,'rail',false);
   const a=account.getBoundingClientRect(),f=foot.getBoundingClientRect();
   const x=nav.getBoundingClientRect().right-72;
   point(host,x,Math.max(8,Math.min(innerHeight-86,(a.top+f.bottom-78)/2)));
  } else if(fixedRail && nav && rect.height>=360) {
   dock(host,'mini',true);
   const gap=parseFloat(getComputedStyle(rail).paddingBottom)||0;
   point(host,rect.left+(rect.width-48)/2,rect.bottom-gap-48);
  } else {
   // Nas páginas independentes o rodapé mantém espaço para alcançar todo o conteúdo.
   dock(host,'corner',true);
  }
  if(host.dataset.positionReady!=='1')host.dataset.positionReady='1';
 }
 window.DedeDock=Object.freeze({sync,free,schedule,prepare,isDismissed:()=>dismissed,show:()=>setDismissed(false)});
 for (const name of ['dede-ready','resize','pageshow','hashchange','orientationchange','dede-position-change']) window.addEventListener(name,schedule);
 for (const media of [mobile,coarse]) media.addEventListener('change',schedule);
 view?.addEventListener('resize',schedule);
 document.addEventListener('dede-session-ended',()=>{ownerKey=null;dismissed=false;observeLayout([]);schedule()});
 if(document.body)listen(document);
 else document.addEventListener('DOMContentLoaded',()=>{listen(document);schedule()},{once:true});
 schedule();
})();
