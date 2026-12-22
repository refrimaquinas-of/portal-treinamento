'use strict';
// Device presentation preferences only; never changes permissions or business data.
const layoutPreferenceKey='refri.layout.v1';
let layoutPreferences={compact:false,departmentsOpen:null,panels:{}};
try{const saved=JSON.parse(localStorage.getItem(layoutPreferenceKey));if(saved&&typeof saved==='object')layoutPreferences={compact:saved.compact===true,departmentsOpen:typeof saved.departmentsOpen==='boolean'?saved.departmentsOpen:null,panels:saved.panels&&typeof saved.panels==='object'?saved.panels:{}}}catch{}
const layoutMobile=matchMedia('(max-width:760px)'),layoutTablet=matchMedia('(min-width:761px) and (max-width:1100px)');let tabletDrawer=false;
function closeTabletDrawer(){tabletDrawer=false;applySidebarLayout();}
icons.panelCollapse='M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2 M9 4v16 M16 9l-3 3 3 3';
icons.panelExpand='M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2 M9 4v16 M13 9l3 3-3 3';
function saveLayoutPreferences(){try{localStorage.setItem(layoutPreferenceKey,JSON.stringify(layoutPreferences))}catch{toast('Visual ajustado. A preferência não pôde ser salva neste navegador.')}}
let roomNavCompact=null;
document.addEventListener("portal-room-view",event=>{
 const next=event.detail===true;
 if((roomNavCompact!=null)===next)return;
 roomNavCompact=next?true:null;
 if(next)tabletDrawer=false;
 applySidebarLayout();
});
function applySidebarLayout(){
 document.documentElement.classList.toggle('compact-sidebar',layoutTablet.matches?!tabletDrawer:(roomNavCompact??layoutPreferences.compact));document.documentElement.classList.toggle('tablet-drawer',layoutTablet.matches&&tabletDrawer);
 const sidebar=$('.sidebar');if(!sidebar)return;
 const compact=(layoutTablet.matches?!tabletDrawer:(roomNavCompact??layoutPreferences.compact))&&!layoutMobile.matches;
 const toggle=sidebar.querySelector('.sidebar-size-toggle');
 if(toggle){const label=layoutMobile.matches?'Fechar menu':compact?'Expandir menu':'Recolher menu';toggle.setAttribute('aria-label',label);toggle.title=label;toggle.setAttribute('aria-expanded',String(!compact));toggle.innerHTML=icon(layoutMobile.matches?'close':compact?'panelExpand':'panelCollapse')}
 const logo=sidebar.querySelector('.brand img');if(logo)logo.src=compact?'assets/snowflake.svg':'assets/logo.png';
 sidebar.querySelectorAll('.nav-item').forEach(item=>{const label=item.dataset.navLabel;if(label){if(compact)item.title=label;else item.removeAttribute('title')}});
 const departments=sidebar.querySelector('.department-menu > summary'),selectedDepartment=sidebar.querySelector('.nav-sub a.active');
 if(departments){departments.classList.toggle('has-active-department',!!selectedDepartment);if(compact&&selectedDepartment)departments.title='Departamentos · '+selectedDepartment.textContent.trim()}
}
function prepareSidebarLayout(){
 const sidebar=$('.sidebar');if(!sidebar)return;
 if(!sidebar.querySelector('.sidebar-size-toggle')){
  const brand=sidebar.querySelector('.brand');const header=document.createElement('div');header.className='sidebar-header';brand.before(header);header.append(brand);
  const toggle=document.createElement('button');toggle.type='button';toggle.className='icon-button sidebar-size-toggle';toggle.dataset.action='sidebar-size';toggle.setAttribute('aria-controls','portal-navigation');header.append(toggle);sidebar.querySelector('.main-nav').id='portal-navigation';
  sidebar.querySelectorAll('.nav-item').forEach(item=>{const label=item.textContent.trim();item.dataset.navLabel=label;item.setAttribute('aria-label',label);for(const node of [...item.childNodes])if(node.nodeType===Node.TEXT_NODE&&node.textContent.trim()){const span=document.createElement('span');span.className='nav-label-text';node.replaceWith(span);span.append(node)}});
 }
 applySidebarLayout();
}
const collapsiblePanelNames=new Set(['Agenda resumida','Minhas prioridades','Nossa equipe','Regras de convivência','Próximos eventos','Histórico de alterações','Divergências recebidas da Entrada','Sugestões de contas a pagar · Entrada','Contagens agendadas','Regras e vigência','Solicitações de revisão','Auditoria']);
function applyPanelLayout(panel,collapsed){
 const body=panel.querySelector(':scope > .collapsible-panel-body'),button=panel.querySelector('.panel-size-toggle');if(!body||!button)return;
 body.hidden=collapsed;panel.classList.toggle('is-collapsed',collapsed);button.setAttribute('aria-expanded',String(!collapsed));button.setAttribute('aria-label',(collapsed?'Expandir ':'Recolher ')+panel.dataset.panelTitle);button.innerHTML=`<span>${collapsed?'Expandir':'Recolher'}</span>${icon(collapsed?'down':'up')}`;
}
function prepareCollapsiblePanels(){
 let index=0;
 document.querySelectorAll('#main .panel').forEach(panel=>{
  if(panel.dataset.layoutPanel)return;
  const head=panel.querySelector(':scope > .panel-head'),heading=head?.querySelector('h2');if(!heading)return;
  const title=[...heading.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE).map(n=>n.textContent).join('').trim();
  if(!collapsiblePanelNames.has(title))return;
  const key=JSON.stringify([state.profile,route,routeId,title]);panel.dataset.layoutPanel=key;panel.dataset.panelTitle=title;panel.classList.add('collapsible-panel');
  const body=document.createElement('div');body.className='collapsible-panel-body';body.id='panel-content-'+(++index);
  for(const node of [...panel.childNodes])if(node!==head)body.append(node);panel.append(body);
  const button=document.createElement('button');button.type='button';button.className='panel-size-toggle';button.dataset.action='panel-size';button.setAttribute('aria-controls',body.id);head.append(button);
  const preference=layoutPreferences.panels[key];applyPanelLayout(panel,typeof preference==='boolean'?preference:['Histórico de alterações','Auditoria'].includes(title));
 });
}
document.addEventListener('click',event=>{
 const toggle=event.target.closest('[data-action="sidebar-size"]');
 if(toggle){if(layoutMobile.matches){$('.sidebar').classList.remove('open');$('.mobile-scrim').classList.remove('open');$('.mobile-menu')?.focus()}else if(layoutTablet.matches){tabletDrawer=!tabletDrawer;applySidebarLayout()}else if(roomNavCompact!==null){roomNavCompact=!roomNavCompact;applySidebarLayout()}else{layoutPreferences.compact=!layoutPreferences.compact;applySidebarLayout();saveLayoutPreferences()}return}
 if(event.target.closest('.department-menu > summary')&&((roomNavCompact??layoutPreferences.compact)||layoutTablet.matches&&!tabletDrawer)&&!layoutMobile.matches){event.preventDefault();if(layoutTablet.matches)tabletDrawer=true;else if(roomNavCompact!==null)roomNavCompact=false;else layoutPreferences.compact=false;applySidebarLayout();$('.department-menu').open=true;saveLayoutPreferences()}
 const panelButton=event.target.closest('[data-action="panel-size"]');if(panelButton){const panel=panelButton.closest('.collapsible-panel');const collapsed=panelButton.getAttribute('aria-expanded')==='true';layoutPreferences.panels[panel.dataset.layoutPanel]=collapsed;applyPanelLayout(panel,collapsed);saveLayoutPreferences()}
});
layoutMobile.addEventListener('change',applySidebarLayout);layoutTablet.addEventListener('change',()=>{tabletDrawer=false;applySidebarLayout();});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tabletDrawer)closeTabletDrawer();});document.addEventListener('click',e=>{if(tabletDrawer&&(e.target.closest('.mobile-scrim')||e.target.closest('.sidebar a[href]')))closeTabletDrawer();});window.addEventListener('hashchange',closeTabletDrawer);document.addEventListener('toggle',e=>{if(e.target.matches('.department-menu')){layoutPreferences.departmentsOpen=e.target.open;saveLayoutPreferences();}},true);
const renderBeforeCompactLayout=render;
render=function(){renderBeforeCompactLayout();prepareSidebarLayout();prepareCollapsiblePanels()};
render();
