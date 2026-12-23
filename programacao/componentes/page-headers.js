'use strict';
// Apenas composição visual: mantém os nós de ações, seus eventos e os campos existentes.
(()=>{
 const protectedArea='#dede-guide,.dede-chat,.culture-strip,.culture-dialog,dialog',observed=new WeakSet();let queued=false;
 const headingSelectors='.department-heading,.page-heading,.welcome-heading,.agenda-heading,.rt-head,.social-heading,.department-dashboard-heading,.manual-heading,.portal-page-header,main>header,#app>header';
 const roots=()=>{const list=[document];for(let i=0;i<list.length;i++)for(const e of list[i].querySelectorAll('*'))if(e.shadowRoot)list.push(e.shadowRoot);return list;};
 function context(){try{const doc=parent!==window?parent.document:document;return {route:(parent!==window?parent.location.hash:location.hash).slice(1).replace(/^comercial\/(?=financeiro)/,'').split('/')[0],account:doc.defaultView.PortalAccount,preview:doc.body?.dataset.portalPreview==='true'||(parent!==window?parent.location.hash:location.hash)==='#ranking',parentTitle:parent!==window&&!!doc.querySelector('#main h1'),repeated:[doc.querySelector('#main h1'),doc.querySelector('.mkt-department-tabs [aria-selected="true"],.mkt-department-tabs [aria-current="page"]')].map(e=>e?.textContent.trim().toLowerCase()).filter(Boolean)};}catch{return {route:location.hash.slice(1).split('/')[0]};}}
 function breadcrumb(header,title,info){if(header.hasAttribute('data-department-header'))return;const department=info.route==='meu-departamento'||info.account?.departments?.[info.route],prefix=department?'Departamentos':info.route==='marketing'?'Marketing':'Portal',label=prefix+' / '+title;let nav=header.querySelector('.portal-breadcrumb');if(!nav){nav=document.createElement('nav');nav.className='portal-breadcrumb';nav.setAttribute('aria-label','Localização');header.querySelector('.portal-page-copy').prepend(nav);}if(nav.textContent!==label)nav.textContent=label;}
 function enhance(header,info){
  if(header.closest(protectedArea)||header.closest('.sidebar,.topbar')||header.parentElement?.closest('.portal-page-header'))return;
  let title=header.querySelector('h1,h2');if(!title)return;
  if(!header.classList.contains('portal-page-header')){
   let holder=title.parentElement;while(holder!==header&&holder.parentElement!==header)holder=holder.parentElement;let copy=document.createElement('div');copy.className='portal-page-copy';
   // O contêiner do título pode trazer a descrição, o horário ou a etiqueta atual.
   if(holder!==header&&holder.parentElement===header){for(const node of [...holder.childNodes])copy.append(node);holder.replaceWith(copy);}else{title.before(copy);copy.append(title);}
   const titleRow=document.createElement('div');titleRow.className='portal-page-title';title.before(titleRow);titleRow.append(title);
   const actions=document.createElement('div');actions.className='portal-page-actions';header.append(actions);
   for(const node of [...header.children])if(node!==copy&&node!==actions){if(node.matches('.department-heading-icon,.social-heading-icon'))node.hidden=true;else actions.append(node);}
   copy.querySelectorAll('.eyebrow,.rt-eyebrow').forEach(el=>el.remove());header.classList.add('portal-page-header');
  }
  const copy=header.querySelector('.portal-page-copy');
  if(!copy?.querySelector('h1,h2'))return;
  let actions=header.querySelector('.portal-page-actions');
  if(!actions){actions=document.createElement('div');actions.className='portal-page-actions';header.append(actions);}
  for(const node of [...header.children])if(node!==copy&&node!==actions&&!node.matches('.department-heading-icon,.social-heading-icon'))actions.append(node);
  title=copy.querySelector('h1,h2');
  if((info.parentTitle||header.getRootNode()!==document||document.querySelector('[data-department-header]')&&!header.hasAttribute('data-department-header'))&&title.tagName==='H1'){const next=document.createElement('h2');for(const a of title.attributes)next.setAttribute(a.name,a.value);while(title.firstChild)next.append(title.firstChild);title.replaceWith(next);title=next;}
  header.classList.toggle('portal-section-header',title.tagName==='H2');breadcrumb(header,title.textContent.trim(),info);
 
  // Ícone do setor dentro do título. Entrada é o mesmo setor de Recebimento.
  const setor=title.tagName==='H1'&&parent===window&&header.closest('#main')?({'processos-padrao':'processos',entrada:'recebimento',biblioteca:'marketing','estudio-encartes':'marketing',arquivos:'marketing',midias:'marketing'}[info.route]||info.route):'',nomeIc=setor&&(info.account?.departments?.[setor]||setor==='marketing')&&window.PortalDepartmentIcons?.[setor];let marca=title.querySelector(':scope>.setor-ic');
  if(nomeIc&&marca?.dataset.dept!==setor){marca?.remove();marca=document.createElement('span');marca.className='setor-ic';marca.dataset.dept=setor;marca.setAttribute('aria-hidden','true');marca.innerHTML=window.portalIcon(nomeIc);title.prepend(marca);}else if(!nomeIc&&marca)marca.remove();
  const preview=info.preview&&title.tagName==='H1';let badge=header.querySelector('.portal-preview');if(preview&&!badge){badge=document.createElement('span');badge.className='portal-preview';badge.textContent='Prévia';header.querySelector('.portal-page-title').append(badge);}else if(!preview&&badge)badge.remove();
  header.classList.toggle('portal-heading-no-actions',!actions.childElementCount);
  for(const pin of header.querySelectorAll('[data-page-pin]')){
   pin.classList.add('portal-page-pin');const target=header.querySelector('.portal-page-title')||actions;
   if(pin.parentElement!==target)target.append(pin);
  }
  header.classList.toggle('portal-heading-no-actions',!actions.childElementCount);
 }
 function connection(){
  if(window.PortalFeedback?.updateConnection){window.PortalFeedback.updateConnection();return;}
  if(parent!==window)return;const host=document.querySelector('.workspace');if(!host)return;
  let banner=host.querySelector('.portal-connection');if(!banner){banner=document.createElement('div');banner.className='portal-connection';banner.setAttribute('role','status');banner.setAttribute('aria-live','polite');host.querySelector('.topbar')?.after(banner);}
  const offline=navigator.onLine===false,text=offline?'Sem conexão. Mantenha esta tela aberta para preservar o preenchimento. O envio e o salvamento dependem da conexão.':'';
  if(banner.hidden===offline)banner.hidden=!offline;if(banner.textContent!==text)banner.textContent=text;
 }
 function refresh(){queued=false;const info=context();for(const root of roots()){
  if(root!==document&&!observed.has(root)){new MutationObserver(schedule).observe(root,{childList:true,subtree:true});observed.add(root);}
  for(const header of root.querySelectorAll(headingSelectors))enhance(header,info);if(info.parentTitle)for(const title of root.querySelectorAll('h1')){if(title.closest(protectedArea))continue;const next=document.createElement('h2');for(const a of title.attributes)next.setAttribute(a.name,a.value);while(title.firstChild)next.append(title.firstChild);title.replaceWith(next);}
  // Título do módulo igual ao da página ou da aba ativa não é mostrado duas vezes.
  if(info.repeated?.length)for(const title of root.querySelectorAll('h2')){if(title.closest(protectedArea)||title.closest('.request-column,.sidebar,.topbar,[data-department-header]'))continue;const duplicate=info.repeated.includes(title.textContent.trim().toLowerCase());if(title.classList.contains('portal-title-duplicate')!==duplicate)title.classList.toggle('portal-title-duplicate',duplicate);}
 }connection();}
 function schedule(records){if(Array.isArray(records)&&records.every(m=>(m.target.nodeType===1?m.target:m.target.parentElement)?.closest?.(protectedArea)))return;if(queued)return;queued=true;requestAnimationFrame(refresh);}
 function start(){if(!document.body){document.addEventListener('DOMContentLoaded',start,{once:true});return;}new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true});refresh();}
 window.PortalPageHeaders={refresh:schedule,connection};addEventListener('online',connection);addEventListener('offline',connection);addEventListener('hashchange',schedule);addEventListener('resize',schedule);start();
})();
