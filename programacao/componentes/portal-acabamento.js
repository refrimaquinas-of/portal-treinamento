'use strict';
// Regra única: ícone nas abas (uma tabela só) e zero em cinza nas caixinhas. Só aparência, sem tocar em eventos nem dados.
window.PortalParado={amarelo:3,vermelho:8,cor(n){return n>=this.vermelho?'late':n>=this.amarelo?'hoje':'conf'}};
(()=>{
 const TIPO={todos:'stack','autorizacoes-faturamento':'seal',cadastro:'user','liberacao-boleto':'check',depositos:'wallet','segunda-via':'copy','link-cartao':'chain',cancelamentos:'close',premiacao:'star','sem-tef':'calculator',descontos:'label'};
 const NOME=[[/^modelos/i,'file'],[/^enviad[ao]s/i,'send'],[/^para conferir/i,'check'],[/^recebid[ao]s/i,'inbox'],[/^agora/i,'play'],[/^próximas/i,'calendar'],[/^histórico/i,'clock'],[/^colaboradores/i,'users'],[/^conformidade/i,'store'],[/^departamentos/i,'grid'],[/^procedimentos/i,'file'],[/^com você/i,'user'],[/^visão geral/i,'grid'],[/^datas/i,'calendar'],[/^eventos/i,'megaphone'],[/^gestão/i,'settings'],[/^solicitar/i,'plus'],[/^minhas/i,'user'],[/^aprovar/i,'check'],[/^separação/i,'box'],[/^estoque/i,'stack'],[/^entrega|^envios/i,'truck'],[/^relatório/i,'trend-up']];
 const ABAS='.manual-nav>a,.manual-nav>button,#manual-app nav.tabs>a,#manual-app nav.panel-nav>a,#manual-app>nav>a,.finance-process-tabs>.tab,.dw-inbox-nav>button,.st-inbox-nav>button,.toolbar>.tabs>[role=tab],[role=tablist]>button.tab,[role=tablist]>button[id^=meeting-tab],.mkt-subnav>.tab,.catalog-tabs>button,.manual-tabs>:is(a,button),#manual-app nav>button[aria-pressed],#manual-app [role=tablist]>button';
 const desenho=()=>{if(window.portalIcon)return window.portalIcon;try{return parent.portalIcon}catch{return null}};
 // Loja: só marca quando o texto é o nome da loja (com ou sem um complemento depois do ponto).
 const LOJAS='.dash-unit-progress>span:first-child,.dash-bars li>span,.mkt-stock-locations li>span,.mkt-branch-schedules summary,#marketing-calendar :is(.cal-linha,.calendar-event) span,#marketing-gifts td,.v3-sector-card,[data-loja-nome],.room-label,#branch-table td>strong,#branch-detail .box-blue-head h2,.st-value dd';
 const CIDADES=[/^(matriz( [-–·]? ?araguaina)?|araguaina)( ?[-–·\/].*)?$/,/^maraba( ?[-–·\/].*)?$/,/^parauapebas( ?[-–·\/].*)?$/,/^canaa( dos carajas)?( ?[-–·\/].*)?$/,/^(imperatriz|refrinorte)( ?[-–·\/].*)?$/];
 const qualLoja=t=>{if(t.length>60)return -1;const s=t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();return CIDADES.findIndex(r=>r.test(s))};
 // Ícone do título nas áreas que não são departamento.
 const AREA={tarefas:'M2 7l10-4 10 4-10 4z M2 12l10 4 10-4 M2 17l10 4 10-4','melhoria-continua':'trend-up',checklists:'M9 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3 M9 3h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z M9 13l2 2 4-4 M9 17.5h6'};
 let fila=false;
 function passa(){fila=false;
  const pinta=desenho();if(pinta)for(const a of document.querySelectorAll(ABAS)){if(a.querySelector('svg,img'))continue;const n=TIPO[a.dataset.financeTopic]||(NOME.find(x=>x[0].test(a.textContent.trim()))||[])[1];if(!n)continue;const i=document.createElement('span');i.className='ru-ic';i.setAttribute('aria-hidden','true');i.innerHTML=pinta(n);a.prepend(i)}
  for(const x of document.querySelectorAll(LOJAS)){if(x.closest('.po-tags,[data-unit-tone]'))continue;const t=x.classList.contains('v3-sector-card')?x.querySelector('strong')?.textContent:x.textContent,n=qualLoja(t||'');if(n<0)delete x.dataset.loja;else if(x.dataset.loja!==String(n))x.dataset.loja=n}
  if(pinta&&parent===window){const rota=location.hash.slice(1).split(/[/?]/)[0],h=document.querySelector('#main .portal-page-title>h1');if(h){const n=AREA[rota],m=h.querySelector(':scope>.area-ic');if(n&&!m&&!h.querySelector('.setor-ic')){const i=document.createElement('span');i.className='area-ic';i.setAttribute('aria-hidden','true');i.innerHTML=n[0]==='M'?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+n+'"/></svg>':pinta(n);h.prepend(i)}else if(!n&&m)m.remove()}}
  for(const b of document.querySelectorAll('.md-stat b,.dash-kpi>strong,.v3-kpi-card strong,.cards>.card dd')){const z=/^0([.,]0+)?%?$/.test(b.textContent.trim());if(b.classList.contains('ru-zero')!==z)b.classList.toggle('ru-zero',z)}
 }
 const pede=()=>{if(!fila){fila=true;requestAnimationFrame(passa)}};
 const liga=()=>{new MutationObserver(pede).observe(document.body,{childList:true,subtree:true,characterData:true});pede()};
 document.body?liga():addEventListener('DOMContentLoaded',liga,{once:true});
})();
