'use strict';
/* Portal 3.0: barra inferior no celular, menu "Mais" e movimento de entrada.
   Usa os itens do menu lateral já montado (#portal-navigation): mesmas rotas e mesmas permissões.
   Se este arquivo falhar, o portal continua com o menu atual (a classe p3-mobile não é aplicada). */
(()=>{
 if(window.PortalThree)return;
 const mobileQuery=matchMedia('(max-width:760px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const root=document.documentElement;
 const icon=name=>window.portalIcon?window.portalIcon(name):'';
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const route=()=>location.hash.slice(1).split(/[/?]/)[0]||'inicio';
 let bar=null,pill=null,more=null,lastFocus=null,items=[],built='',tabSize=null,tabIndex=-1;

 // ---------- Barra inferior ----------
 function navigation(){return document.getElementById('portal-navigation');}
 function pickItems(){
  const nav=navigation();if(!nav)return [];
  const links=[...nav.querySelectorAll('a.nav-item[href^="#"]')].map(a=>({href:a.getAttribute('href'),label:a.querySelector('.nav-label-text')?.textContent.trim()||a.textContent.trim(),svg:a.querySelector('svg')?.outerHTML||'',source:a,department:a.dataset.department}));
  const own=nav.querySelector('a.nav-item .nav-own-label')?.closest('a')||nav.querySelector('a.nav-item[href="#'+(window.PortalAccount?.logistics?.driver?'logistica':window.PortalAccount?.user?.department)+'"]');
  return window.PortalMobilePlan.pick(links,own?.getAttribute('href'),window.PortalAccount,window.PortalNavigationUI?.mobileMenu?.(),icon);
 }
 function build(){
  const next=pickItems();const signature=next.map(i=>i.key+':'+i.href+':'+i.label+':'+i.title).join('|');
  if(!next.length){tabSize?.disconnect();bar?.remove();bar=null;pill=null;items=[];built='';if(more)closeMore(false);return;}if(signature===built&&bar?.isConnected){items=next;return;}built=signature;items=next;
  tabSize?.disconnect();bar?.remove();
  bar=document.createElement('nav');bar.className='p3-tabbar';bar.setAttribute('aria-label','Atalhos');
  bar.innerHTML='<span class="p3-tab-pill" aria-hidden="true"></span>'+items.map((i,n)=>i.more
   ?'<button type="button" data-p3-more aria-haspopup="dialog" aria-expanded="false">'+i.svg+'<span class="p3-label">'+esc(i.label)+'</span></button>'
   :'<a href="'+esc(i.href)+'" data-p3-key="'+esc(i.key)+'" title="'+esc(i.title||i.label)+'" aria-label="'+esc(i.title||i.label)+'">'+i.svg+'<span class="p3-label">'+esc(i.label)+'</span><span class="p3-badge" hidden></span></a>').join('');
  // A largura do destaque é fracionária. O WebKit arredonda translateX(100%)
  // em cada coluna e acumula o erro. Os centros medidos na barra não acumulam.
  tabIndex=-1;
  pill=bar.querySelector('.p3-tab-pill');
  pill.style.width='calc((100% - 2 * var(--space-2)) / '+items.length+')';
  if(!tabSize)tabSize=new ResizeObserver(()=>alignTab());
  tabSize.observe(bar);
  for (const button of bar.querySelectorAll('a,button'))tabSize.observe(button);
  bar.querySelector('[data-p3-more]').addEventListener('click',()=>more?.classList.contains('p3-open')?closeMore():openMore());
  document.body.append(bar);
  if(!reduce.matches)bar.animate([{transform:'translateY(90px)'},{transform:'translateY(0)'}],{duration:700,easing:'cubic-bezier(.16,1,.3,1)',delay:150,fill:'backwards'});
  mark();badges();dispatchEvent(new Event('dede-ready'));
 }
 function alignTab(){
  if(!bar||!pill||!bar.isConnected||tabIndex<0)return;
  const first=bar.children[1],target=bar.children[tabIndex+1];
  if(!target||!first)return;
  const start=first.getBoundingClientRect(),end=target.getBoundingClientRect();
  if(!end.width)return;
  // O destaque acompanha o tamanho real de cada atalho.
  const size=Number(end.width.toFixed(3))+'px';
  if(pill.style.width!==size) pill.style.width=size;
  const shift=end.x-start.x;
  const motion='translateX('+Number(shift.toFixed(3))+'px)';
  if(pill.style.transform!==motion)pill.style.transform=motion;
 }
 function mark(){
  if(!bar)return;const open=more?.classList.contains('p3-open');let index=open?-1:window.PortalMobilePlan.active(items,location.hash);
  bar.querySelectorAll('a[data-p3-key]').forEach((a,n)=>{const on=!open&&n===index;a.toggleAttribute('aria-current',false);if(on){a.setAttribute('aria-current','page');index=n;}});
  const moreButton=bar.querySelector('[data-p3-more]');moreButton.setAttribute('aria-expanded',String(!!open));if(open||index<0){index=items.length-1;moreButton.setAttribute('aria-current','page');}else moreButton.removeAttribute('aria-current');
  pill.style.opacity=index<0?'0':'1';if(index!==tabIndex){tabIndex=index;alignTab()}
 }
 function badges(){
  if(!bar)return;
  for(const a of bar.querySelectorAll('a[data-p3-key]')){const item=items.find(i=>i.key===a.dataset.p3Key),badge=a.querySelector('.p3-badge');
   const count=item?.source?.querySelector('[data-social-count],.count,[class*=unread]');const n=count&&!count.hidden?Number(count.textContent.trim())||0:0;
   if(badge.hidden!==!n)badge.hidden=!n;const value=n>99?'99+':String(n);if(badge.textContent!==value)badge.textContent=value;}
 }
 // Esconde a barra com teclado aberto, janelas abertas, busca em tela cheia ou conversa do Dedé.
 function obstructed(){
  if(document.body.classList.contains('portal-search-open')||document.body.classList.contains('dede-chat-open')||document.body.classList.contains('service-modal-open'))return true;
  if(document.querySelector('dialog[open]'))return true;
  for(const frame of document.querySelectorAll('iframe')){try{if(frame.contentDocument?.querySelector('dialog[open]'))return true;}catch{}}
  const v=visualViewport;if(v&&v.height<innerHeight*.75)return true;
  return false;
 }
 function watch(){if(!bar||!mobileQuery.matches)return;const hide=obstructed()&&!more?.classList.contains('p3-open');if(bar.classList.contains('p3-hidden')!==hide){bar.classList.toggle('p3-hidden',hide);dispatchEvent(new Event('dede-ready'));}}

 // ---------- Menu "Mais" ----------
 function openMore(){
  const nav=navigation();if(!nav||more||!mobileQuery.matches)return;lastFocus=document.activeElement;
  more?.remove();more=document.createElement('div');more.className='p3-more p3-open';
  const user=window.PortalAccount?.user,dept=user&&window.PortalAccount?.departments?.[user.department];
  const groups=[...nav.querySelectorAll('section.portal-nav-group')].map(section=>{
   const links=[...section.querySelectorAll('a.nav-item')].map(a=>{const extra=a.querySelector('.nav-own-label,.nav-preview');const count=a.querySelector('[data-social-count]:not([hidden])');
    return '<a class="p3-item" href="'+esc(a.getAttribute('href'))+'"'+(a.getAttribute('href').slice(1).split('/')[0]===route()?' aria-current="page"':'')+'><span class="p3-ico">'+(a.querySelector('svg')?.outerHTML||'')+'</span><span class="p3-name">'+esc(a.querySelector('.nav-label-text')?.textContent.trim()||a.textContent.trim())+'</span>'+(count?'<small>'+esc(count.textContent)+'</small>':extra?'<small>'+esc(extra.textContent.trim())+'</small>':'')+'</a>';}).join('');
   return links?'<div class="p3-group">'+esc(section.querySelector('h2')?.textContent.trim()||'')+'</div>'+links:'';}).join('');
  const quick=[['contact','plus','Nova solicitação'],['search','search','Buscar'],['account','users','Minha conta']].filter(([k])=>k!=='contact'||document.querySelector('.topbar [data-action=contact]'));
  more.innerHTML='<div class="p3-more-scrim" data-p3-close></div><section class="p3-more-sheet" role="dialog" aria-modal="true" aria-labelledby="p3-more-title"><div class="p3-grip" data-p3-drag><i></i></div><header class="p3-more-head" data-p3-drag><div><h2 id="p3-more-title">Portal Refrimáquinas</h2><p>'+esc([user?.name,dept].filter(Boolean).join(' · '))+'</p></div><button type="button" class="icon-button" data-p3-close aria-label="Fechar menu">'+icon('close')+'</button></header><div class="p3-more-body"><div class="p3-quick">'+quick.map(([k,i,l])=>'<button type="button" data-p3-quick="'+k+'">'+icon(i)+'<span>'+esc(l)+'</span></button>').join('')+'</div>'+groups+'<div class="p3-group">Conta</div><button type="button" class="p3-item" data-p3-quick="account"><span class="p3-ico">'+icon('users')+'</span><span class="p3-name">Minha conta</span></button><button type="button" class="p3-item p3-exit" data-p3-quick="logout"><span class="p3-ico">'+icon('back')+'</span><span class="p3-name">Sair</span></button></div></section>';
  if(window.DedeDock?.isDismissed?.()){
   const restore=document.createElement('button');
   restore.type='button';restore.className='p3-item';restore.dataset.dedeShow='';
   restore.innerHTML='<span class="p3-ico" aria-hidden="true"></span><span class="p3-name">Mostrar o Dedé</span>';
   restore.addEventListener('click',()=>{window.DedeDock.show();closeMore()});
   more.querySelector('.p3-quick').after(restore);
  }
  more.dataset.beforeOverflow=document.body.style.overflow;document.body.append(more);document.body.style.overflow='hidden';
  more.addEventListener('click',e=>{
   if(e.target.closest('[data-p3-close]')){closeMore();return;}
   const quickButton=e.target.closest('[data-p3-quick]');
   if(quickButton){const kind=quickButton.dataset.p3Quick;closeMore(false);const livre=window.PortalFlow?.livre||(fn=>fn());setTimeout(()=>livre(()=>{const target=kind==='contact'?document.querySelector('.topbar [data-action=contact]'):kind==='search'?document.querySelector('.mobile-search-toggle'):kind==='account'?document.querySelector('.topbar [data-action=account]'):document.querySelector('#portal-navigation [data-real-logout]');target?.click();}),40);return;}
   const item=e.target.closest('a.p3-item');
   if(item){const href=item.getAttribute('href');if(camada&&href.startsWith('#')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();const c=camada;camada=null;closeMore(false);c.troca(href)}else closeMore(false)}
  });
  more.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();closeMore();}if(e.key==='Tab'){const f=[...more.querySelectorAll('a,button')].filter(x=>x.offsetParent);const first=f[0],last=f.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
  drag(more.querySelector('.p3-more-sheet'));
  more.querySelector('[data-p3-close].icon-button').focus({preventScroll:true});mark();watch();
  camada=window.PortalFlow?.camada?.(()=>{camada=null;closeMore()})||null;
 }
 let camada=null;
 function closeMore(restore=true){
  if(!more)return;
  if(camada){const c=camada;camada=null;c.solta()}
  const node=more,sheet=node.querySelector('.p3-more-sheet'),returnTo=lastFocus;
  more=null;lastFocus=null;
  document.body.style.overflow=node.dataset.beforeOverflow||'';mark();watch();
  let timer;
  const done=()=>{
   clearTimeout(timer);
   if(!node.isConnected)return;
   node.remove();
   if(restore&&!more&&mobileQuery.matches)(returnTo?.isConnected&&returnTo!==document.body?returnTo:bar?.querySelector('[data-p3-more]'))?.focus({preventScroll:true});
  };
  if(reduce.matches||!mobileQuery.matches||!sheet)return done();
  // Se fechar no meio do movimento ou de um arraste, continuar da posição visível.
  const current=getComputedStyle(sheet);
  const position=current.transform,opacity=current.opacity;
  sheet.style.transition='none';sheet.style.transform=position;sheet.style.opacity=opacity;
  node.inert=true;node.classList.add('p3-closing');
  sheet.addEventListener('animationend',e=>{if(e.target===sheet&&e.animationName==='portal-mais-saida')done()});
  timer=setTimeout(done,260);
 }
 function drag(sheet){
  let start=null,dy=0,pointer=null;
  sheet.addEventListener('pointerdown',e=>{
   if(!e.isPrimary||e.button!==0||!e.target.closest('[data-p3-drag]')||e.target.closest('button'))return;
   start=e.clientY;dy=0;pointer=e.pointerId;sheet.setPointerCapture(pointer);
   sheet.classList.add('p3-grab');sheet.style.transition='none';
  });
  sheet.addEventListener('pointermove',e=>{
   if(start===null||e.pointerId!==pointer)return;
   dy=Math.max(0,e.clientY-start);sheet.style.transform='translateY('+dy+'px)';
  });
  const end=e=>{
   if(start===null||e.pointerId!==pointer)return;
   start=null;pointer=null;
   if(dy>Math.min(110,sheet.offsetHeight*.28)&&e.type==='pointerup'){closeMore();return}
   sheet.style.transition=reduce.matches?'none':'transform 180ms ease-out';sheet.style.transform='';
  };
  sheet.addEventListener('pointerup',end);sheet.addEventListener('pointercancel',end);sheet.addEventListener('lostpointercapture',end);
 }

 // ---------- Movimento ----------
 let entering=true;
 function enter(){
  if(!entering)return;if(reduce.matches||root.classList.contains('pm-in')||root.dataset.portalInitial){entering=false;return}const main=document.getElementById('main');if(!main||main.querySelector('.portal-skeleton,.pf-loading'))return;
  const blocks=[];for(const el of main.children){if(!el.hidden&&!el.matches('iframe,dialog,.p3-enter')&&el.offsetParent)blocks.push(el);if(blocks.length===6)break}if(!blocks.length)return;entering=false;
  blocks.forEach((e,n)=>{e.style.setProperty('--p3-delay',(n*32)+'ms');e.classList.add('p3-enter');const clear=ev=>{if(ev&&ev.target!==e)return;e.removeEventListener('animationend',clear);e.removeEventListener('animationcancel',clear);e.classList.remove('p3-enter');e.style.removeProperty('--p3-delay')};e.addEventListener('animationend',clear);e.addEventListener('animationcancel',clear);setTimeout(clear,640)});
 }
 let bellValue=null;
 function bell(){const count=document.querySelector('.topbar [data-update-count]');if(!count)return;const value=Number(count.dataset.countValue||0);if(bellValue!==null&&value>bellValue&&!reduce.matches){const button=count.closest('button');button.classList.remove('p3-ring');void button.offsetWidth;button.classList.add('p3-ring');}bellValue=value;}

 // ---------- Ciclo ----------
 function brand(){const top=document.querySelector('.topbar');if(!top||top.querySelector('.p3-brand'))return;const logo=document.querySelector('.sidebar img[src*="logo"]');if(!logo)return;const a=document.createElement('a');a.className='p3-brand';a.href='#inicio';a.setAttribute('aria-label','Início');const img=logo.cloneNode(false);img.removeAttribute('id');img.alt='Refrimáquinas';a.append(img);top.prepend(a);}
 function apply(){root.classList.toggle('p3-mobile',mobileQuery.matches);if(mobileQuery.matches)brand();if(mobileQuery.matches){build();mark();badges();watch();}}
 let queued=false;
 // Ícone em cada indicador, escolhido pelo assunto do rótulo (o ponto colorido continua como reserva).
 const kpiRules=[[/atras|vencid|risco|abaixo|m[ií]nimo|pend[eê]nc/i,'info'],[/valor|r\$|custo|saldo|gasto/i,'wallet'],[/estoque|ite[nm]s?\b|produto|parad/i,'box'],[/separ|envio|tr[aâ]nsit|entrega/i,'truck'],[/publicad|conclu|recebid|aprovad|feito/i,'check'],[/arte|imagem|foto/i,'image'],[/prioridade|campanha|destaque/i,'star'],[/pr[oó]xim|prazo|dias|hoje|data|m[eê]s/i,'calendar'],[/pessoa|equipe|colaborador/i,'users']];
 function kpiIcons(){if(!window.portalIcon)return;for(const label of document.querySelectorAll('.dash-kpi-label:not(.p3-has-icon)')){const text=label.textContent||'';const hit=kpiRules.find(([re])=>re.test(text));label.insertAdjacentHTML('afterbegin',icon(hit?hit[1]:'trend-up'));label.classList.add('p3-has-icon');}}
 function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;apply();kpiIcons();enter();bell();window.PortalNavigationUI?.ensurePin?.();});}
 function testRibbon(){if(location.port!=='4190'||document.querySelector('.p3-test-ribbon'))return;const r=document.createElement('div');r.className='p3-test-ribbon';r.setAttribute('role','status');r.textContent='Ambiente de teste: nada aqui altera o painel oficial';document.body.prepend(r);}
 function start(){
  if(!document.body){document.addEventListener('DOMContentLoaded',start,{once:true});return;}
  new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden','data-count-value','open']});
  addEventListener('hashchange',()=>{entering=true;if(more)closeMore(false);schedule();});
  mobileQuery.addEventListener?.('change',()=>{if(!mobileQuery.matches&&more)closeMore(false);schedule();});
  visualViewport?.addEventListener('resize',watch);new ResizeObserver(() => requestAnimationFrame(watch)).observe(document.documentElement);
  addEventListener('portal-shortcuts-updated',schedule);testRibbon();schedule();
 }
 window.PortalThree={refresh:schedule,openMore,closeMore};
 start();
})();
