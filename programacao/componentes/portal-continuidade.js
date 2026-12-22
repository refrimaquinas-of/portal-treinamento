'use strict';
/* Retorno é memória da aba e da pessoa, nunca um histórico de dados no navegador. */
(()=>{
 if(window.PortalContinuity)return;
 const doc=document,root=doc.documentElement;
 const outer=()=>{try{return parent!==window&&parent.location.origin===location.origin?parent:null}catch{return null}};
 const identity=()=>{try{return (window.PortalAccount||outer()?.PortalAccount)?.user?.id||''}catch{return ''}};
 const route=()=>location.pathname+location.search+(location.hash||'#inicio');
 const field='input,textarea,select,[contenteditable=true]';
 const skip='.support-messages,.wa-messages,.v3-wa-messages,[data-history-thread],[data-wa-thread],.rm-message-log,[data-scroll-manual],textarea,input,select';
 const shadowHosts=new WeakSet(),dialogs=new WeakMap(),scrolled=new Set(),pages=new Map();
 let cancel=()=>{},prior=null,restoreId=0,pendingBack=0,lastRoute=route(),lastUser=identity(),lastSpot=null;
 const actual=el=>el?.nodeType===1;
 function trace(el){
   if(!actual(el))return '';
   const piece=e=>{
    if(e.id)return '#'+CSS.escape(e.id);
    const c=Array.from(e.classList).filter(x=>/^[\w-]{2,}$/.test(x)&&!/^(?:active|selected|is-|p3-|pm-|open|loading)/.test(x)).slice(0,2);
    const attrs=['data-board-stage','data-stage','data-card-id','data-cid','data-tab','data-id','data-md','data-value','data-dx','data-section','data-column','data-task','data-action','data-key','name','href'];
    const a=attrs.filter(k=>e.hasAttribute(k)&&e.getAttribute(k).length<120&&!/^(?:https?:|mailto:|tel:)/.test(e.getAttribute(k))).slice(0,2);
    if(!a.length&&!c.length)return e.localName+':nth-child('+(Array.prototype.indexOf.call(e.parentNode?.children||[],e)+1)+')';
    return e.localName+c.map(x=>'.'+CSS.escape(x)).join('')+a.map(k=>'['+k+'="'+CSS.escape(e.getAttribute(k))+'"]').join('');
   };
   const target=el.getRootNode();
   const host=target!==doc&&target.host?trace(target.host):'';
   if(target!==doc&&!host)return '';
   let path='',node=el;
   try{
    for(let i=0;node&&i<6;i++,node=node.parentElement){
     path=piece(node)+(path?' > '+path:'');
     if(node.id&&target.getElementById(node.id)===node)return host?host+' >>> '+path:path;
     if(!node.parentElement||i===0||i===4){
      const found=target.querySelectorAll(path);
      if(found.length===1&&found[0]===el)return host?host+' >>> '+path:path;
     }
     if(node.id)break;
    }
   }catch{}
   return '';
 }
 function locate(original,selector){
  if(original?.isConnected)return original;
  if(!selector)return null;
  try{return selector.split(' >>> ').reduce((base,path,i)=>(i?base?.shadowRoot:base)?.querySelector(path),doc)}catch{return null}
 }
 function remember(el){
  if(!actual(el)||el===doc.scrollingElement||el.matches(skip))return;
  if(el.scrollTop||el.scrollLeft){
    scrolled.add(el);
    if(scrolled.size>48)scrolled.delete(scrolled.values().next().value);
  }else scrolled.delete(el);
 }
 function snap(origin,includeFrames=false,keep=true){
   const items=[];
   for(let el=actual(origin)?origin:doc.activeElement;el;el=el.parentElement)if(el.scrollTop||el.scrollLeft)remember(el);
   for(const el of scrolled){
     if(!el.isConnected){scrolled.delete(el);continue}
     if(!el.clientHeight||!el.clientWidth||el.closest('dialog:not([open]),[inert][hidden]')||!el.scrollLeft&&!el.scrollTop)continue;
     items.push({el:keep?el:null,path:trace(el),x:el.scrollLeft,y:el.scrollTop});
   }
   const sub=[];
   if(includeFrames){
     for(const frame of doc.querySelectorAll('#main iframe:not([hidden])')){
       try{
         if(frame.clientHeight&&frame.contentWindow.PortalContinuity&&!frame.matches('[data-wa-fullscreen]'))sub.push({path:trace(frame),state:frame.contentWindow.PortalContinuity.snap(null,false,false)});
       }catch{}
     }
   }
   const replay=actual(origin)&&!origin.matches(field)&&origin!==doc.body?origin:null;
   return {x:window.scrollX,y:window.scrollY,items,sub,user:identity(),where:route(),focus:keep?replay:null,path:trace(replay),time:performance.now()};
 }
 function apply(state,withFocus=false){
  if(!state||state.where!==route()||state.user!==identity())return false;
  const at=(el,x,y)=>{
   if(Math.abs(el.scrollLeft-x)>.55||Math.abs(el.scrollTop-y)>.55)el.scrollTo({top:y,left:x,behavior:'instant'});
   return Math.abs(el.scrollLeft-x)<1.1&&Math.abs(el.scrollTop-y)<1.1;
  };
  let ok=!!doc.scrollingElement&&at(doc.scrollingElement,state.x,state.y);
  for(const item of state.items){
    const el=locate(item.el,item.path);
    if(el?.clientHeight){if(!at(el,item.x,item.y))ok=false}
    else if(item.path)ok=false;
  }
  for(const sub of state.sub){
    try{const f=locate(null,sub.path);if(!f?.contentWindow?.PortalContinuity?.apply(sub.state))ok=false}catch{}
  }
  if(withFocus&&state.path&&(!doc.activeElement||doc.activeElement===doc.body||doc.activeElement.closest?.('dialog:not([open])'))){
    const el=locate(state.focus,state.path);
    if(el?.getClientRects().length)el.focus({preventScroll:true});
  }
  return ok;
 }
 function restore(state){
   if(!state||state.user!==identity()||state.where!==route())return;
   cancel();const id=++restoreId;
   let frame,timer,stable=0,attempts=0,done=false;
   const started=performance.now();
   const mo=new MutationObserver(schedule);
   cancel=()=>{done=true;clearTimeout(timer);cancelAnimationFrame(frame);mo.disconnect()};
   function run(){
    frame=0;if(done||id!==restoreId)return;
    if(route()!==state.where||identity()!==state.user||performance.now()-started>9200){cancel();return}
    const ready=root.dataset.portalArea!=='pending'&&!doc.body?.classList.contains('service-modal-open');
    stable=apply(state,ready)&&ready?stable+1:0;attempts++;
    if(stable>2&&performance.now()-started>550||attempts>60){cancel();return}
    timer=setTimeout(schedule,attempts<4?70:220)
   }
   function schedule(){
    if(frame||done)return;
    clearTimeout(timer);frame=requestAnimationFrame(run)
   }
   mo.observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['data-portal-area','hidden']});
   schedule();
 }
 function interrupt(){
   cancel();
   try{outer()?.PortalContinuity?.interrupt()}catch{}
 }
 function stash(){
   if(lastRoute!==route())return;
   if(lastSpot?.where===lastRoute&&performance.now()-lastSpot.time<18&&lastSpot.full&&identity()===lastUser)return lastSpot;
   if(identity()!==lastUser){pages.clear();lastUser=identity();lastSpot=null}
   lastSpot=snap(doc.activeElement,true,false);lastSpot.full=true;
   pages.delete(lastRoute);pages.set(lastRoute,lastSpot);
   if(pages.size>64)pages.delete(pages.keys().next().value);
   return lastSpot;
 }

 function arrive(event){
   const next=route(),user=identity();
   if(next===lastRoute)return;
   cancel();
   if(user!==lastUser){pages.clear();lastSpot=null;lastUser=user}
   if(lastSpot&&lastSpot.where===lastRoute)pages.set(lastRoute,lastSpot);
   const old=lastRoute;
   lastSpot=null;lastRoute=next;prior=null;
   const target=pages.get(next);
   const child=old.startsWith(next+'/'),direct=/^#(?:real-pedido|pedido|financeiro\/pedido|uso-consumo\/pedido|checklists\/run)\//.test(old.slice(old.indexOf('#')));
   const returning=performance.now()<pendingBack||child||direct||event.type==='pageshow'&&event.persisted;
   pendingBack=0;
   if(returning&&target&&!/^#atendimentos/.test(location.hash))restore(target)
 }
 function activate(ev){
   if(ev.type==='keydown'&&!['Enter',' '].includes(ev.key))return;
   const el=ev.composedPath().find(x=>x?.matches?.('button,a[href],summary,[tabindex],[role=button],input[type=submit],[data-action]'));
   if(!el)return;
   if(ev.type!=='click'||el!==prior?.focus||performance.now()-prior.time>48)prior=snap(el,false,true);
   if(el.closest('dialog[open]'))return;
   const label=el.getAttribute('aria-label')||el.getAttribute('title')||el.textContent?.trim().slice(0,45)||'';
   if(/^(?:←\s*|voltar\b|retornar\b|fechar\b|cancelar\b|retomar\b)/i.test(label)||el.matches('[data-back],[data-close]'))pendingBack=performance.now()+1800;
   if(el.matches('a[href],[data-route],[data-tab],[data-back]')||pendingBack>performance.now())stash();
 }
 function onOpen(d){
   if(dialogs.has(d))return;
   const snapShot=prior&&prior.where===route()&&performance.now()-prior.time<2500?prior:snap(doc.activeElement);
   dialogs.set(d,snapShot);
   window.PortalEffects?.enter(d,snapShot.focus);
 }
 function onClose(d){
   if(d.open||!dialogs.has(d))return;
   const state=dialogs.get(d);dialogs.delete(d);
   if(state.where!==route()||state.user!==identity())return;
   if(doc.querySelector('dialog[open]')&&!state.focus?.closest('dialog[open]'))return;
   restore(state)
 }
 const openings=new MutationObserver(entries=>{
   for(const change of entries){
    if(change.type==='attributes'){
     const d=change.target;if(d.localName==='dialog')d.open?onOpen(d):onClose(d);
    }else for(const node of change.addedNodes)if(node.nodeName==='DIALOG'&&node.open)onOpen(node)
   }
 });
 openings.observe(root,{attributes:true,subtree:true,childList:true,attributeFilter:['open']});
 doc.addEventListener('beforetoggle',e=>{if(e.target.localName==='dialog'&&e.newState==='open')onOpen(e.target)},true);
 doc.addEventListener('close',e=>onClose(e.target),true);
 // O foco pode estar no quadro do Financeiro ou do setor. A tecla não
 // atravessa o quadro. Encaminhe ao botão original, com a proteção de rascunho.
 if(outer())addEventListener('keydown',ev=>{
   if(ev.key!=='Escape'||ev.repeat||ev.isComposing||ev.defaultPrevented||!ev.isTrusted)return;
   if(doc.fullscreenElement||doc.activeElement?.matches('select,[role=combobox],[aria-expanded=true]'))return;
   if(doc.querySelector('dialog[open],[role=dialog]:not([hidden]):not([aria-hidden=true]),[aria-haspopup][aria-expanded=true]'))return;
   const frame=window.frameElement,d=frame?.closest('dialog[open]');
   if(!d||frame.ownerDocument.activeElement!==frame||frame.ownerDocument.fullscreenElement)return;
   const close=d.querySelector('.portal-sheet-close,[data-dw-modal-close]');
   if(!close||close.disabled||!close.getClientRects().length)return;
   ev.preventDefault();
   close.click();
 });
 // Escape tem o mesmo destino do botão Fechar, inclusive no detalhe aberto pela fila.
 doc.addEventListener('cancel',e=>{
   const d=e.target;
   if(e.defaultPrevented||d.id!=='dialog'||!location.hash.startsWith('#pedido/')||location.pathname!=='/_service/index.html')return;
   const button=d.querySelector('header [data-action=close]');
   if(!button)return;
   e.preventDefault();button.click();
 },true);
 const clicked=ev=>{if(ev.isTrusted)interrupt()};
 for(const type of ['keydown','pointerdown','wheel','touchstart','input']){
   addEventListener(type,clicked,{capture:true,passive:true})
 }
 doc.addEventListener('click',activate,true);
 doc.addEventListener('keydown',activate,true);
 doc.addEventListener('scroll',ev=>{
  const el=ev.target;
  if(el!==doc)remember(el);
  if(route()!==lastRoute||doc.querySelector('dialog[open]')||root.dataset.portalArea==='pending')return;
  if(el===doc)lastSpot={x:scrollX,y:scrollY,where:route(),time:performance.now(),items:lastSpot?.items||[],sub:lastSpot?.sub||[],user:identity()};
 },{passive:true,capture:true});
 window.navigation?.addEventListener('navigate',ev=>{
   if(!ev.hashChange&&!ev.destination?.sameDocument)return;
   stash();
   if(ev.navigationType==='traverse')pendingBack=performance.now()+2600;
 });
 addEventListener('popstate',arrive,true);
 addEventListener('hashchange',arrive,true);
 addEventListener('pageshow',arrive);
 addEventListener('pagehide',()=>{cancel();prior=null;scrolled.clear()});
 function prepare(d,r,retry){
  const box=doc.createElement('section');
  box.className='pc-summary';
  const close=d.querySelector('header button');
  const row=doc.createElement('div');
  row.className='pc-summary-card';
  const q=window.PortalOrders;
  row.innerHTML='<h2>'+q.esc(r.title||'Detalhes')+'</h2><div class="po-tags">'+(r.status?q.phase(r.status):'')+(r.due?q.queueTime(r):'')+'</div>'+(r.requestedBy?'<p>Solicitado por <b>'+q.esc(r.requestedBy)+'</b></p>':'')+'<div class="pc-loading" role="status" aria-label="Abrindo detalhes"><i></i><i></i><i></i></div>';
  box.append(row);d.append(box);
  let frame,listener,timer,ver=0;
  function stop(){
    ver++;clearTimeout(timer);listener?.disconnect();listener=null;
    frame?.removeEventListener('load',inspect)
  }
  d.addEventListener('close',stop,{once:true});
  function fail(message){
    stop();delete box.dataset.wait;
    const error=doc.createElement('p');error.role='alert';error.textContent=message;
    const button=doc.createElement('button');button.className='btn';button.type='button';button.textContent='Tentar de novo';
    button.onclick=()=>{box.replaceChildren(row);close?.focus({preventScroll:true});if(frame?.isConnected)watch(frame);retry()};
    box.replaceChildren(error,button);
  }
  function inspect(){
    if(!frame?.isConnected||!d.open)return;
    let sub;
    try{sub=frame.contentDocument;if(!sub||sub.URL==='about:blank')return}catch{return}
    if(!sub?.body)return;
    const h=sub.documentElement,hasContent=sub.querySelector('dialog[open],#pf-service-failure,[data-pc-failure]');
    if((hasContent||h.dataset.portalArea!=='pending'&&sub.readyState!=='loading'&&sub.body.innerText.trim().length>2)&&!h.dataset.portalRequestOpening){
      stop();box.remove();frame.removeAttribute('aria-busy');
      window.PortalEffects?.reveal(frame);
      return
    }
    if(!listener){listener=new MutationObserver(inspect);listener.observe(h,{childList:true,subtree:true,attributes:true,attributeFilter:['data-portal-request-opening','data-portal-area','open']})}
  }
  function watch(f){
    stop();frame=f;const v=ver;
    f.setAttribute('aria-busy','true');
    f.addEventListener('load',inspect);
    requestAnimationFrame(()=>{if(v===ver)inspect()});
    timer=setTimeout(()=>{if(v===ver)fail('A abertura demorou mais do que o esperado.')},24000)
  }
  return {watch,fail};
 }
 function bind(surface){
  if(!surface?.host||shadowHosts.has(surface))return;
  shadowHosts.add(surface);
  openings.observe(surface,{attributes:true,subtree:true,childList:true,attributeFilter:['open']});
  surface.addEventListener('scroll',ev=>remember(ev.target),{capture:true,passive:true});
  surface.addEventListener('beforetoggle',ev=>{if(ev.target.localName==='dialog'&&ev.newState==='open')onOpen(ev.target)},true);
  surface.addEventListener('close',ev=>onClose(ev.target),true);
 }
 window.PortalContinuity={snap,apply,restore,interrupt,stash,prepare,bind};
})();