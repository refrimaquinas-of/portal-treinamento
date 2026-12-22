'use strict';
(function(root,factory){const plan=factory();if(typeof module==='object'&&module.exports)module.exports=plan;else root.PortalMobilePlan=plan;})(typeof window==='object'?window:globalThis,()=>{
 const base=href=>String(href||'').split(/[/?]/)[0];
 const labels={'checklists':'Rotinas','melhoria-continua':'Melhoria','uso-consumo':'Consumo','processos-padrao':'Processos','biblioteca':'Biblioteca','midias':'Arquivos','departamentos':'Setores','gestao_geral':'Gestão Geral'};
 function pick(links,ownHref,account,menu,icon){
  if(!account?.member||!account.user)return [];
  const dom=new Map(links.filter(x=>/^#[a-z][\w/-]*$/.test(x.href)).map(x=>[x.href,x]));
  const available=new Map([...dom]);
  for(const item of menu?.available||[])if(item.kind==='page'&&/^#[a-z][\w/-]*$/.test(item.href))available.set(item.href,{href:item.href,label:item.label,svg:icon(item.icon||'grid'),source:dom.get(item.href)?.source,department:item.department});
  const special=account.executiveManagement?'#gestao_geral':account.executiveDirector||account.directorWorkspace||account.executiveRegional?'#diretoria':'';
  const first=special?(dom.get(special)||{href:special,label:account.executiveManagement?'Gestão Geral':'Diretoria',svg:icon('grid')}):account.canUseMyDay&&dom.get('#inicio');
  const home=first||dom.get(ownHref)||(account.departmentWorkspace&&dom.get('#'+window.PortalTeamWorkspace.home(account)))||dom.get('#meu-departamento')||dom.get('#inicio')||(dom.has('#atendimentos')?{href:'#inicio',label:'Painel',svg:icon('home')}:null);if(!home)return [];
  const list=[{...home,key:'__home',label:first?(special?(account.executiveManagement?'Gestão':'Diretoria'):'Meu dia'):'Início',title:first?home.label:'Início · '+home.label,home:true}];
  const own=new Set([base(home.href),'#'+account.user.department,...(Array.isArray(account.user.departments)?account.user.departments:[]).map(d=>'#'+d),'#meu-departamento','#inicio']);
  const blocked=new Set(['#social','#conecta','#atendimentos','#perfil','#configuracao','#acessos','#historico','#busca','#processos-padrao']);
  const eligible=item=>{const target=available.get(item.href);if(!target||own.has(base(target.href))||blocked.has(base(target.href)))return false;if(account.leadershipAccess)return true;return target.href==='#checklists'||target.department===account.user.department||target.href==='#seguranca_eletronica'&&!!account.securityTasks?.view;};
  const favorite=[...(menu?.pins||[]),...(menu?.automatic||[])].find(eligible);
  const shortcut=favorite?available.get(favorite.href):dom.get('#checklists')||account.leadershipAccess&&dom.get('#departamentos');
  if(shortcut&&!own.has(base(shortcut.href))&&!blocked.has(base(shortcut.href)))list.push({...shortcut,key:shortcut.href.slice(1),label:labels[shortcut.href.slice(1)]||shortcut.label,title:shortcut.label+' · '+(favorite?'Seu atalho':'Atalho de trabalho')});
  for(const [href,label]of [['#social','Conecta'],['#atendimentos','Conversas']]){const item=dom.get(href);if(item)list.push({...item,key:href.slice(1),label,title:item.label});}
  list.push({more:true,key:'__more',label:'Mais',title:'Mais opções',svg:icon('menu')});return list;
 }
 function active(items,hash){const current=String(hash||'#inicio').split('?')[0];let best=-1,size=-1;items.forEach((item,i)=>{if(item.more)return;const matches=[item.href,...(item.home?['#inicio']:[])];for(const prefix of matches)if((current===prefix||current.startsWith(prefix+'/'))&&prefix.length>size){best=i;size=prefix.length;}});
  // Tela de outro setor pertence a Setores quando esse atalho está na barra.
  if(best<0){const d=base(current).slice(1);if((typeof window==='object'?window.PortalAccount:null)?.departments?.[d])best=items.findIndex(x=>x.href==='#departamentos');}return best;}
 return Object.freeze({pick,active});
});
