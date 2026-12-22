'use strict';
// Camada de apresentação: não grava dados nem troca nós de ações ou campos.
(()=>{
 const protectedArea='#dede-guide,.dede-chat,.culture-strip,.culture-dialog,.culture-card,.culture-box,.culture-social,.culture-social-mobile,.sidebar,.login-card,.login-hero,.attachment-viewer,.mc-camera',observed=new WeakSet();let queued=false;
 const visible=e=>!!e.getClientRects().length&&!e.closest('[hidden]'),safe=e=>!e.closest(protectedArea);
 const selectors={
  'ui-surface':'.panel,.card,.rt-panel,.mc-store-panel,.mc-priority-panel,.mc-evaluation-panel,.manual-panel,.post',
  'ui-section-heading':'.panel-head,.section-heading,.mc-category-heading',
  'ui-row':'.request-row,.task-row,.purchase-record,.ops-case-row,.manual-record,.notice-row',
  'ui-table':'table',
  'ui-status':'.status,.rt-pill,.badge:not(.count):not(button):not(.notification-count),.ops-status,.tag:not(button)',
  'ui-tabs':'.tabs,.process-stages,.rt-tabs,.manual-nav,.manual-tabs,.social-top-actions',
  'ui-field':'label.field,.field-label',
  'ui-empty':'.empty,.portal-empty,.rt-empty,.board-empty',
  'ui-icon':'svg.icon'
 };
 function roots(){const out=[document];for(let i=0;i<out.length;i++)for(const e of out[i].querySelectorAll('*'))if(e.shadowRoot)out.push(e.shadowRoot);return out;}
 function decorate(root){
  for(const [name,selector] of Object.entries(selectors))for(const e of root.querySelectorAll(selector))if(!e.classList.contains(name)&&safe(e)&&(name!=='ui-status'||!e.classList.contains('count')&&!/^\d+[+%]?$/.test(e.textContent.trim())))e.classList.add(name);
  for(const e of root.querySelectorAll('details'))if(!e.classList.contains('ui-filters')&&safe(e)&&/^Filtros\b/i.test(e.querySelector('summary')?.textContent.trim()||''))e.classList.add('ui-filters');
  for(const cell of root.querySelectorAll('td,th'))if(!cell.classList.contains('ui-number')&&safe(cell)&&(/^(?:[−—–-]|\d[\d.,\s]*%?|R\$\s*[\d.,]+)$/.test(cell.textContent.trim())||cell.matches('.money,.number,.numeric')))cell.classList.add('ui-number');
  // Mantém o contador único da etapa 2; estados textuais não recebem a forma de contador.
  for(const e of root.querySelectorAll('.ui-status'))if(e.classList.contains('count')||/^\d+[+%]?$/.test(e.textContent.trim()))e.classList.remove('ui-status');
  for(const e of root.querySelectorAll('button.btn,a.btn,button.primary,button[type=submit],.rt-actions>button,.portal-page-actions button'))if(safe(e)&&!e.matches('.icon-button,[data-page-pin],.rt-camera-button,.mc-audit-photo')){
   if(!e.classList.contains('ui-action'))e.classList.add('ui-action');if(!e.dataset.uiWeight)e.dataset.uiWeight=e.matches('.text-link,.rt-link')?'tertiary':'secondary';
  }
  // Botões de linha não competem com a ação principal, inclusive nas listas do celular.
  const paint=[];for(const e of root.querySelectorAll('button'))if(!e.matches('.ui-action,.icon-button,.request-move-button,.mosaic-open,[aria-pressed],[role=tab]')&&!e.closest('.ui-tabs,.filters,.filter,.social-filters')&&safe(e)&&visible(e)){const c=e.ownerDocument.defaultView.getComputedStyle(e);if(['rgb(20, 87, 181)','rgb(16, 45, 86)'].includes(c.backgroundColor)&&c.color==='rgb(255, 255, 255)')paint.push(e)}
  for(const e of paint){e.classList.add('ui-action');e.dataset.uiWeight='secondary'}
  for(const e of root.querySelectorAll('.ui-tabs'))for(const gear of e.querySelectorAll('a[href$="config"],button[data-action="settings"]'))if(!gear.dataset.uiTabUtility){gear.dataset.uiTabUtility='true';gear.classList.add('ui-action');let tools=e.parentElement.classList.contains('ui-tabs-tools')?e.parentElement:null;if(!tools){tools=document.createElement('div');tools.className='ui-tabs-tools';e.before(tools);tools.append(e);}tools.append(gear);}
 }
 function allDocuments(){const result=[document];for(let i=0;i<result.length;i++)for(const f of result[i].querySelectorAll('iframe'))try{if(f.src&&new URL(f.src,location.href).origin!==location.origin&&!f.srcdoc)continue;if(visible(f)&&f.contentDocument?.body)result.push(f.contentDocument);}catch{}return result;}
 function weights(){
  if(parent!==window){try{parent.PortalComponents?.refresh();}catch{}return;}
  const candidates=[],top=[],collected=[],weights=new Map();
  for(const doc of allDocuments()){
   const list=[doc];for(let i=0;i<list.length;i++)for(const e of list[i].querySelectorAll('*'))if(e.shadowRoot)list.push(e.shadowRoot);
   collected.push(...list);for(const root of list)for(const e of root.querySelectorAll('.ui-action'))if(!e.closest('dialog,.modal,.drawer')&&safe(e)&&visible(e)){
    weights.set(e,'secondary');if(e.closest('.topbar'))top.push(e);else if(e.matches('.primary,button[type=submit]'))candidates.push(e);
   }
  }
  const primary=candidates.find(e=>!e.disabled)||top.find(e=>e.matches('.primary')&&!e.disabled);if(primary)weights.set(primary,'primary');
  for(const root of collected)for(const dialog of root.querySelectorAll('dialog[open],.modal.open,.drawer.open')){const actions=[...dialog.querySelectorAll('.ui-action')].filter(visible);for(const e of actions)weights.set(e,'secondary');const p=actions.find(e=>e.matches('.primary,button[type=submit]')&&!e.disabled);if(p)weights.set(p,'primary');}
  for(const [el,w]of weights)if(el.dataset.uiWeight!==w)el.dataset.uiWeight=w;
 }
 function examples(){return `<div class="ui-library"><section class="ui-surface"><h2>Botões e estados</h2><div class="ui-demo-controls"><button class="btn primary">Principal</button><button class="btn">Normal</button><button class="btn ui-demo-hover">Passar o mouse</button><button class="btn ui-demo-focus">Foco</button><button class="btn" disabled>Desativado</button></div></section><section class="ui-surface"><h2>Lista e situação</h2><div class="request-row"><div><strong>Título do registro</strong><small>Código · Local · Horário</small></div><span class="status green">Concluído</span></div><div class="portal-empty"><strong>Nenhum registro.</strong><p>Ajuste os filtros para consultar outro período.</p></div></section><section class="ui-surface"><h2>Tabela</h2><table><thead><tr><th>Informação</th><th>Avaliação</th><th class="ui-number">Quantidade</th></tr></thead><tbody><tr><td>Título da atividade</td><td><span class="status blue">Sua vez</span></td><td class="ui-number">0</td></tr></tbody></table></section><section class="ui-surface"><h2>Campo e ajuda</h2><label class="field"><span>Descrição</span><input placeholder="Digite uma informação"><small>Uma orientação curta sobre o preenchimento.</small></label></section><section class="ui-surface"><h2>Abas</h2><nav class="tabs" aria-label="Biblioteca visual"><button class="active" aria-pressed="true">Em andamento</button><button>Concluídos</button></nav></section></div>`;}
 function refresh(){queued=false;if(parent===window&&location.hash==='#marketing/agenda'){const main=document.querySelector('#main'),header=document.querySelector('#marketing-agenda .agenda-heading');if(main&&header&&!main.querySelector('[data-department-header]')){const previous=main.querySelector(':scope>.agenda-heading');if(previous&&previous!==header)previous.remove();main.prepend(header);}}try{const value=(parent!==window?parent.location.hash:location.hash).slice(1).split("/")[0];if(document.body.dataset.portalPage!==value)document.body.dataset.portalPage=value;}catch{}for(const root of roots()){decorate(root);if(!observed.has(root)){new MutationObserver(schedule).observe(root,{childList:true,subtree:true});observed.add(root);}}weights();
  const account=window.PortalAccount;if(account?.admin&&location.hash==='#configuracao'&&!document.querySelector('[data-ui-library-link]')){const actions=document.querySelector('.portal-page-actions');if(actions){const a=document.createElement('a');a.className='btn small';a.href='#configuracao/componentes';a.dataset.uiLibraryLink='true';a.textContent='Biblioteca visual';actions.append(a);}}
 }
 function schedule(records){if(Array.isArray(records)&&records.every(m=>(m.target.nodeType===1?m.target:m.target.parentElement)?.closest?.(protectedArea)))return;if(queued)return;queued=true;requestAnimationFrame(refresh);}
 function start(){if(!document.body)return document.addEventListener('DOMContentLoaded',start,{once:true});refresh();}
 window.PortalComponents={refresh:schedule,examples};addEventListener('hashchange',schedule);addEventListener('load',schedule,true);start();
})();
