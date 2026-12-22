'use strict';
// Integra o módulo de solicitações ao Marketing (solicitacoes-marketing.js) ao painel.
// Pedidos, acompanhamento e as abas Meu dia, Solicitações, Produção e Aprovações do
// departamento de Marketing são reais (Google Apps Script); o restante do painel continua como demonstração.
(function(){
 const api=()=>window.SOLICITACOES_API||'';
 const somente=()=>window.PORTAL_SOMENTE_MARKETING===true;
 const renderAnteriorSolicitacoes=render;

 function paginaSolicitacoes(){
  document.body.classList.remove('login-page');
  document.body.classList.toggle('smk-somente',somente());
  document.title='Solicitações ao Marketing · Refrimáquinas';
  if(!somente()&&window.previewAuthenticated&&typeof shell==='function'){
   // Dentro do portal: mantém menu lateral e barra superior.
   route='marketing';routeId='';
   shell('<div id="smk-area"></div>');
   try{if(typeof prepareSidebarLayout==='function')prepareSidebarLayout();}catch(e){}
   adicionarMenu();
  }else{
   // Sem login: página própria, com a identidade do portal.
   shellProfile='';
   $('#app').innerHTML=`<div class="smk-publico"><header class="smk-topo"><a class="smk-marca" href="#pedir"><img src="assets/logo.png" alt="Refrimáquinas"><span class="smk-titulo">Solicitações ao Marketing</span></a>${somente()?'':'<a class="smk-entrar" href="#login">Entrar no portal</a>'}</header><main id="main" class="smk-pub-main" tabindex="-1"><div id="smk-area"></div></main></div>`;
  }
  SolicitacoesMarketing.montar(document.getElementById('smk-area'),{api:api()});
 }

 function adicionarMenu(){if(window.PortalAccount)return;
  const menu=document.querySelector('.main-nav');if(!menu)return;
  menu.querySelectorAll('a[href="#pedir"],a[href="#marketing-pedidos"]').forEach(a=>a.remove());
  // Entrada de solicitação disponível para todos; não concede acesso à equipe.
  if(!menu.querySelector('a[data-department="marketing"]')){
   let grupo=menu.querySelector('.department-menu');
   if(!grupo){menu.insertAdjacentHTML('afterbegin',`<details class="department-menu" open><summary class="nav-item">${icon('grid')}Departamentos ${icon('chevron')}</summary><div class="nav-sub"></div></details>`);grupo=menu.querySelector('.department-menu');}
   grupo.querySelector('.nav-sub').insertAdjacentHTML('afterbegin','<a class="nav-item" data-department="marketing" href="#marketing"><span class="department-dot blue"></span>Marketing</a>');
  }
  if(/^#(pedir|acompanhar|marketing-pedidos)(\/|$)/.test(location.hash)||location.hash==='#marketing'){
   const link=menu.querySelector('a[data-department="marketing"]');link.classList.add('active');link.setAttribute('aria-current','page');link.closest('details').open=true;
  }
 }

 function atalhoLogin(){
  const card=document.querySelector('.login-card');if(!card||card.querySelector('.smk-login-atalho'))return;
  card.insertAdjacentHTML('beforeend','<div class="smk-login-atalho"><a class="smk-botao" href="#pedir">Fazer pedido ao Marketing (sem login)</a><a class="smk-link" href="#pedir/link">Acompanhar meu pedido</a><small>Pedidos de artes, banners, impressos, campanhas e vídeos.</small></div>');
 }

 // Departamento de Marketing (logado): mantém cabeçalho e abas do painel e troca o conteúdo
 // de demonstração pelas listas reais. Retorna true se desenhou.
 function departamentoMarketing(){
  const vd=SolicitacoesMarketing.vistaDepto&&SolicitacoesMarketing.vistaDepto(location.hash);
  if(!vd||!window.previewAuthenticated)return false;
  if(!canAccessDepartment('marketing')){
   SolicitacoesMarketing.desmontar();route='marketing';routeId='';
   shell(`${departmentHeading('Marketing')}<section class="panel"><div class="panel-body"><h2>Solicitações ao Marketing</h2><p>Solicite materiais e acompanhe o atendimento.</p><a class="btn primary" href="#pedir/novo">Nova solicitação</a> <a class="text-link" href="#pedir/meus">Meus pedidos</a></div></section>`);
   adicionarMenu();return true;
  }
  const real=location.hash,aba=vd.aba==='dia'?'#marketing':'#marketing/'+vd.aba;
  if(real!==aba)history.replaceState(null,'',aba);
  try{renderAnteriorSolicitacoes();}finally{if(real!==aba)history.replaceState(null,'',real);}
  const nav=document.querySelector('.department-navigation');
  if(!nav){SolicitacoesMarketing.desmontar();adicionarMenu();return true;} // sem acesso ao departamento: tela do painel
  while(nav.nextElementSibling)nav.nextElementSibling.remove();
  nav.insertAdjacentHTML('afterend','<div class="spaced"><a class="btn primary" href="#pedir/novo">Nova solicitação</a> <a class="text-link" href="#pedir/meus">Meus pedidos</a></div><section class="smk-depto" aria-live="polite"><div id="smk-area"></div></section>');
  SolicitacoesMarketing.montar(document.getElementById('smk-area'),{api:api()});
  adicionarMenu();
  return true;
 }

 // "Pedir ou conversar": escolhendo Marketing, abre o formulário real de solicitação.
 if(typeof openContact==='function'){
  const abrirContatoAnterior=openContact;
  openContact=function(dept,kind,requestId){if(String(dept||'').toLowerCase()==='marketing'&&!requestId){location.hash='#pedir/novo';return;}return abrirContatoAnterior.apply(this,arguments);};
 }
 document.addEventListener('change',e=>{
  const sel=e.target;if(!sel||sel.id!=='contact-department'||String(sel.value).toLowerCase()!=='marketing'||(sel.form&&sel.form.dataset.request))return;
  const d=document.getElementById('modal');try{if(d&&d.open)d.close();}catch(_){}
  location.hash='#pedir/novo';
 },true);

 render=function(){
  if(!somente()&&departamentoMarketing())return;
  // Modo somente Marketing: qualquer outro endereço do painel volta para os pedidos.
  if(somente()&&!SolicitacoesMarketing.ehRota(location.hash))history.replaceState(null,'','#pedir');
  if(SolicitacoesMarketing.ehRota(location.hash))return paginaSolicitacoes();
  SolicitacoesMarketing.desmontar();
  renderAnteriorSolicitacoes();
  if(location.hash==='#login')atalhoLogin();else adicionarMenu();
 };

 // Link de pedido aberto direto (a prévia já tinha trocado o endereço para #login).
 if(window.__smkRotaInicial){history.replaceState(null,'',window.__smkRotaInicial);window.__smkRotaInicial='';}
 render();
})();
