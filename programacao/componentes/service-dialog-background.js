'use strict';
(()=>{
 // While a child dialog occupies the viewport, keep the list at its in-page coordinates.
 function serviceBackground(win,onResize=schedule){
  let active;
  // O quadro continua com o número de colunas e as distâncias da página.
  // Ao ampliar o iframe, as regras para telas de 2200/2700/3300 px só valem para o diálogo.
  function keepBoard(surface){
   if(surface.id!=="mc-app"&&!surface.querySelector(".request-board"))return;
   const view=surface.ownerDocument.defaultView, saved=[];
   function capture(selector,props){
    for(const node of surface.querySelectorAll(selector)){
     const style=view.getComputedStyle(node);
     for(const key of props.split(' ')){
      saved.push([node,key,node.style.getPropertyValue(key),node.style.getPropertyPriority(key),style.getPropertyValue(key)]);
     }
    }
   }
   if(surface.id==='mc-app'){
    // A ampliação da janela cruza pontos de quebra. Conserve a geometria do painel da loja.
    capture('#mc-content,.mc-store-overview,.mc-results-panel,#mc-store-overview','row-gap column-gap padding margin');
    capture('.mc-store-overview>header,.mc-store-overview>h3,.mc-dashboard-actions,.mc-tabs,.mc-top,.mc-dashboard-heading,.mc-dashboard-meta,.mc-results-heading,.mc-branch-grid,.mc-evaluation-metrics','display height row-gap column-gap grid-template-columns padding margin');
   }
   capture('#history-results .request-board','row-gap column-gap align-items');
   capture('#history-results .request-list','display grid-template-columns row-gap column-gap');
   capture('#history-results .request-board .request-column-body','display flex-direction grid-template-columns align-content row-gap column-gap height');
   for(const [node,key,,,value] of saved)node.style.setProperty(key,value);
   return ()=>{for(const [node,key,value,priority] of saved){
    if(value)node.style.setProperty(key,value,priority);
    else node.style.removeProperty(key);
   }};
  }
  function rememberScroll(frame,surface){
   const page=surface.ownerDocument, route=win.location.hash, section=page.location.href;
   const boardRoute='#marketing/'+page.location.hash.slice(1);
   const samePage=()=>route===win.location.hash||
     (route.startsWith('#real-pedido/')&&(win.location.hash===boardRoute||win.location.hash==='#marketing'&&boardRoute==='#marketing/solicitacoes'));
   const {scrollX:x,scrollY:y,innerWidth:width}=win;
   const parts=Array.from(surface.querySelectorAll('.request-board,.request-column-body,.request-list,[data-keep-scroll]'),node=>[node,node.scrollLeft,node.scrollTop]);
   
   return ()=>{
    // O WebKit pode recalcular a área rolável depois de devolver o foco ao cartão.
    // Reaplicar só até o quadro estabilizar e desistir no primeiro gesto do usuário.
    const abort=new win.AbortController();
    let scheduled=false;
    const stop=()=>{abort.abort();win.clearTimeout(timer)};
    const timer=win.setTimeout(stop,500);
    for(const target of [win, page])for(const type of ['pointerdown','wheel','keydown','touchstart','pagehide']){
     target.addEventListener(type,stop,{passive:true,capture:true,signal:abort.signal});
    }

    const align=()=>{
     scheduled=false;
     if(abort.signal.aborted)return;
     if(active||!frame.isConnected||frame.hidden||page!==frame.contentDocument||
        !samePage()||section!==page.location.href||Math.abs(width-win.innerWidth)>24||
        page.body.classList.contains('service-modal-open')){stop();return}
     if(!frame.classList.contains('service-modal-open')&&frame.getClientRects().length){
      for(const [node,left,top] of parts)if(node.isConnected&&(node.scrollTop!==top||node.scrollLeft!==left)){
       node.scrollTo({left,top,behavior:'instant'});
      }
      if(win.scrollX!==x||win.scrollY!==y)win.scrollTo({left:x,top:y,behavior:'instant'});
     }
    };
    const schedule=()=>{if(!scheduled){scheduled=true;win.requestAnimationFrame(align)}};
    // O histórico e o tamanho do iframe podem se estabilizar em quadros diferentes.
    const opts={passive:true,signal:abort.signal};
    if(!page.defaultView)return;page.defaultView.addEventListener('resize',schedule,opts);
    win.addEventListener('hashchange',schedule,opts);
    win.addEventListener('scroll',schedule,opts);
    schedule();
   };
  }
  function clear(){
   if(!active)return;
   const {root,slot,observer,surface,inlineZoom,origin}=active;
   delete root.dataset.serviceSurface;
   active.restoreBoard?.();
   if(surface.id==='security-tasks')surface.style.removeProperty('--work-inset');
   if(inlineZoom){
     if(inlineZoom[0])surface.style.setProperty('zoom',...inlineZoom);
     else surface.style.removeProperty('zoom');
   }
   for(const name of ['left','top','width','clip-top','clip-bottom'])surface.style.removeProperty('--service-surface-'+name);
   observer.disconnect();slot.remove();active=null;
   origin?.restoreScroll?.();
  }
  function prepare(frame){
   if(active?.frame===frame && active.root===frame.contentDocument?.documentElement)return;
   clear();
   const child=frame.contentDocument, root=child?.documentElement;
   const tasks = ['/department-tasks.html','/security-tasks.html'].includes(child?.location.pathname);
   const audit=frame.id==='improvement-frame'&&child?.location.pathname==='/improvement.html';
   const surface = child?.getElementById(audit?'mc-app':tasks ? 'security-tasks' : 'app');
   if(!root||!surface||(!audit&&!tasks&&(!root.classList.contains('portal-embedded')||child.location.pathname!=='/_service/index.html'))||
      root.hasAttribute('data-marketing-intake-window')||frame.hasAttribute('data-wa-fullscreen')||
      !frame.matches('.server-frame'))return;
   const slot=win.document.createElement('div'), normal=win.getComputedStyle(frame);
   slot.dataset.serviceBackgroundSlot='';slot.style.overflowAnchor='none';slot.setAttribute('aria-hidden','true');
   // The frame is still in flow in the capture phase of the opening message.
   const estimated=parseFloat(frame.style.height)||surface.offsetHeight||1;
   let initial=frame.classList.contains('service-modal-open')?null:frame.getBoundingClientRect();
   if(audit&&initial){
    const bounds=surface.getBoundingClientRect();
    initial={left:initial.left+bounds.left,top:initial.top+bounds.top,width:bounds.width,height:initial.height};
   }
   const height=initial?.height||estimated;
   const library=tasks&&surface.querySelector('.work-library');
   if(library)surface.style.setProperty('--work-inset',child.defaultView.getComputedStyle(library).padding);
   // O diálogo cresce para a tela inteira, mas o quadro ao fundo conserva sua escala de origem.
   const inlineZoom=[surface.style.getPropertyValue('zoom'),surface.style.getPropertyPriority('zoom')];
   const zoom=parseFloat(child.defaultView.getComputedStyle(surface).zoom)||1;
   const restoreScroll=initial?rememberScroll(frame,surface):null;
   const restoreBoard=keepBoard(surface);
   surface.style.setProperty('zoom',String(zoom));
   slot.style.height=height+'px';slot.style.margin=normal.margin;
   frame.after(slot);
   const observer=new win.ResizeObserver(onResize);
   active={frame,slot,root,observer,surface,minHeight:height,inlineZoom,zoom,restoreBoard,
     origin:initial?{rect:initial,width:win.innerWidth,restoreScroll}:null};
   observer.observe(slot);observer.observe(surface);update(initial,estimated);root.dataset.serviceSurface='';
  }
  function update(initial,estimated){
   if(!active)return;
   const {slot,frame,root}=active;
   if(!slot.isConnected||root!==frame.contentDocument?.documentElement){clear();return;}
   const app=active.surface;
   const content=estimated||app?.offsetHeight*active.zoom||0;
   const height=Math.max(active.minHeight,content)+'px';
   if(active.origin&&Math.abs(active.origin.width-win.innerWidth)>24){
    active.origin=null;active.restoreBoard?.();active.restoreBoard=null;
   }
   const rect=initial||active.origin?.rect||slot.getBoundingClientRect(),view=win.visualViewport;
   const top=view?.offsetTop||0,left=view?.offsetLeft||0,bottom=top+(view?.height||win.innerHeight);
   const header=win.document.querySelector('.topbar')?.getBoundingClientRect();
   const bar=win.document.querySelector('.p3-tabbar')?.getBoundingClientRect();
   const start=header?.height && header.top<=top+1?Math.max(top,header.bottom):top;
   const end=bar?.height && bar.bottom>=bottom-24?Math.min(bottom,bar.top):bottom;
   const values={left:rect.left-left,top:rect.top-top,width:rect.width,'clip-top':Math.max(0,start-rect.top),'clip-bottom':Math.max(0,content-Math.min(Math.max(active.minHeight,content),end-rect.top))};
   if(slot.style.height!==height)slot.style.height=height;
   for(const [key,value] of Object.entries(values)){
    const prop='--service-surface-'+key,px=(value/active.zoom)+'px';
    if(app&&app.style.getPropertyValue(prop)!==px)app.style.setProperty(prop,px);
   }
  }
  return {prepare,update,clear};
 }

 const auditSurface=serviceBackground(window,()=>auditSurface.update());
 window.PortalAuditSurface=auditSurface;
 window.addEventListener('resize',()=>auditSurface.update());
 window.addEventListener('pagehide',auditSurface.clear);
 window.PortalServiceSurface=true;
 const doc=document,background=serviceBackground(window);
 let frame=null,scheduled=false;
 function release(){background.clear();frame=null;observer.disconnect();}
 function update(){
  scheduled=false;
  if(!frame?.isConnected||frame!==doc.getElementById('real-service')||!frame.classList.contains('service-modal-open')){release();return;}
  const anchor=frame.portalBoardOrigin;
  if(anchor&&!anchor.aligned){
   anchor.aligned=true;
   if(window.scrollY!==anchor.y||window.scrollX!==anchor.x)window.scrollTo({left:anchor.x,top:anchor.y,behavior:'instant'});
  }
  background.update();
 }
 function schedule(){if(frame&&!scheduled){scheduled=true;requestAnimationFrame(update);}}
 const observer=new MutationObserver(schedule);
 function start(target){
   if(target!==frame){release();frame=target;observer.observe(frame,{attributes:true,attributeFilter:['class']});observer.observe(doc.getElementById('main')||doc.body,{childList:true});}
   background.prepare(frame);
 }
 const watching=new WeakSet();
 function follow(target){
   const child=target?.contentDocument;
   if(target?.id!=='real-service'||!child?.body||watching.has(child))return;
   // A expansão por mensagem pode ocorrer antes da medição. Observe a abertura
   // local para registrar a escala e o espaço da biblioteca ainda no quadro.
   const taskDialog = ['/department-tasks.html','/security-tasks.html'].includes(child.location.pathname)
     ? child.querySelector('body > #task-dialog') : null;
   if(!taskDialog && (child.location.pathname!=='/_service/index.html'||
      !child.documentElement.classList.contains('portal-embedded')||target.closest('#marketing-intake-window')))return;
   watching.add(child);
   const align=()=>{
    if(target.contentDocument!==child||target!==doc.getElementById('real-service')||!target.isConnected||target.hidden)return;
    const open=taskDialog ? taskDialog.open : child.body.classList.contains('service-modal-open');
    if(open===target.classList.contains('service-modal-open'))return;
    if(open)start(target);
    target.classList.toggle('service-modal-open',open);
    doc.body.classList.toggle('service-modal-open',open);
    if(!open&&target===frame)release();
    if(open)schedule();
   };
   const changes=new MutationObserver(align);
   changes.observe(taskDialog||child.body,{attributes:true,attributeFilter:[taskDialog?'open':'class']});
   target.contentWindow.addEventListener('pagehide',()=>changes.disconnect(),{once:true});
   if(taskDialog?.open||child.body.classList.contains('service-modal-open'))align();
 }
 document.addEventListener('load',event=>{if(event.target.id==='real-service')follow(event.target)},true);
 follow(doc.getElementById('real-service'));
 window.addEventListener('message',event=>{
  const target=doc.getElementById('real-service');
  if(!target||event.origin!==location.origin||event.source!==target.contentWindow||
    event.data?.type!=='portal-modal'||typeof event.data.open!=='boolean')return;
  if(event.data.open){
   start(target);
  }else if(frame===target){release();return}
  schedule();
 },true);
 window.addEventListener('resize',schedule);
 window.addEventListener('scroll',schedule,{passive:true});
 window.visualViewport?.addEventListener('resize',schedule);
 window.visualViewport?.addEventListener('scroll',schedule);
 window.addEventListener('hashchange',schedule);
 window.addEventListener('pagehide',release);
})();
