'use strict';
const moveStages={recebida:'Solicitações',em_producao:'Produção',em_revisao:'Revisão',aguardando_aprovacao:'Aprovações'};
let movingRequest=null,moveBusy=false,moveOrigin=null;
let requestView=readRequestLayout();
function moveStage(r){return ['pendente','recebida','aguardando_informacoes'].includes(r.status)?'recebida':['em_revisao','ajustes_solicitados'].includes(r.status)?'em_revisao':['aguardando_aprovacao'].includes(r.status)?'aguardando_aprovacao':r.status;}
function canShowMoves(){return !!session?.member&&['#solicitacoes','#producao','#revisao','#aprovacoes'].includes(location.hash);}
window.requestBoardActive=()=>(!session?['#solicitacoes','#producao','#revisao','#aprovacoes'].includes(location.hash):canShowMoves())&&requestView==='board';
// null: não se aplica (quadro, celular ou outra tela). true: "Todas". false: há uma etapa escolhida.
window.requestListAll=(route=location.hash.slice(1))=>{
 if(requestView!=='list'||compactRequestList()||!['solicitacoes','producao','revisao','aprovacoes'].includes(route))return null;
 let escolhida=false;try{escolhida=sessionStorage.getItem('marketing-list-stage')==='1'}catch{}
 return route==='solicitacoes'&&!escolhida;
};
window.requestListStage=escolhida=>{try{escolhida?sessionStorage.setItem('marketing-list-stage','1'):sessionStorage.removeItem('marketing-list-stage')}catch{}};
function moveOptions(r){
 if(session?.user?.department!=='marketing'||!r.canExecute||r.mode==='conversa'||!['recebida','pendente','em_producao','em_revisao','ajustes_solicitados'].includes(r.status))return [];
 return Object.keys(moveStages).filter(s=>s!==moveStage(r)&&(s!=='aguardando_aprovacao'||(r.status==='em_producao'?r.target_department==='marketing':['em_revisao','ajustes_solicitados'].includes(r.status))));
}
function moveButton(r){return (!compactRequestList()||requestView==='board')&&moveOptions(r).length?'<button type="button" class="request-move-button" data-move-id="'+esc(r.id)+'" aria-label="Mover '+esc(r.title)+'"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M8 5h.01 M16 5h.01 M8 12h.01 M16 12h.01 M8 19h.01 M16 19h.01"/></svg></button>':'';}

function mosaicTone(status){
 if(closedStates.includes(status))return 'aprovado';
 return {em_producao:'producao',em_revisao:'revisao',ajustes_solicitados:'revisao',aguardando_aprovacao:'aprovacao'}[status]||'recebida';
}
function mosaicInfo(r,department,pz,recorded){
 const author=r.external_requester||r.author_name||requestAuthors[r.author]||r.author||'Não informado';
 const destination=session.departments[r.target_department]||'Não informado';
 const type=(typeof materialOptions!=='undefined'&&materialOptions[r.material])||'Solicitação';
 return `<details class="request-row-details mosaic-info">
  <summary aria-label="Mais informações" title="Mais informações"><span>${esc(recorded)}</span><span class="mosaic-chevron" aria-hidden="true"></span></summary>
  <small>${esc(r.id)} · Solicitante: ${esc(author)} · Origem: ${esc(department)} · Destino: ${esc(destination)} · ${esc(type)}${r.leader?' · Líder: '+esc(r.leader):''} · ${esc(pz.text)}</small>
 </details>`;
}
function mosaicMediaBadge(r){
 const raw=[r.material,(typeof materialOptions!=='undefined'&&materialOptions[r.material])||''].join(' ');
 if(!r.material)return '';
 const chip=(kind,path,label)=>`<span class="v3-media-chip" data-media-kind="${kind}"><svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>${label}</span>`;
 if(r.material==='arte_interna')return chip('interna','M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z M8 6v8','Arte interna');
 if(/video|reels|gravac|film|motion|anim/i.test(raw))return chip('video','M8 5l11 7-11 7z','Vídeo');
 if(/planilha|excel|tabela|xlsx|csv/i.test(raw))return chip('sheet','M3 5h18v14H3z M3 10h18 M9 10v9 M15 10v9','Planilha');
 if(/pdf|catalog|manual|apresent|doc|impresso|folder|relatorio/i.test(raw))return chip('pdf','M14 2H4v20h16V8z M14 2v6h6 M8 13h8 M8 17h5','PDF');
 return chip('image','M3 3h18v18H3z M3 16l6-6 5 5 3-3 4 4 M16 7h.01','Imagem');
}
function renderMosaicCard(r,board=false){
 const department=session.departments[r.source_department]||r.source_department||'Setor não informado';
 const letter=r.source_department?(department.match(/\p{L}/u)?.[0].toLocaleUpperCase('pt-BR')||'—'):'—';
 const approve=r.canApprove&&r.status==='aguardando_aprovacao';
 const action=(approve?'approval-review:':'request:')+r.id;
 const actionText=approve?'Conferir e aprovar':'Abrir';
 const actionName=actionText+' '+r.title;
 const move=moveButton(r);
 const urgent=r.priority==='urgente';
 const tone=mosaicTone(r.status);
 const pz=prazoInfo(r);
 const recorded=r.created&&Number.isFinite(Date.parse(r.created))?PortalCopy.date(r.created):'Data não informada';
 const title=`<h3 class="mosaic-title" title="${esc(r.title)}">${esc(r.title)}</h3>`;
 const meta=`<div class="mosaic-meta">${PortalOrders.mini({...r,_viewer:session.user.id})}${board?"":mosaicInfo(r,department,pz,recorded)}</div>`;
 const showStatus=!board||(r.status!==moveStage(r)&&r.status!=='pendente');
 const mediaBadge=mosaicMediaBadge(r);
 const badgeText=mediaBadge+(urgent?'<span class="badge urgent">Urgente</span>':'')+(showStatus?statusBadge(r.status):'');
 const badges=badgeText?`<div class="mosaic-status">${badgeText}</div>`:'';
 const openAttrs=`data-action="${esc(action)}" aria-label="${esc(actionName)}"`;
 const initial=letter.normalize('NFD').replace(/\p{Mark}/gu,'');
 const markAction=board?` data-action="${esc(action)}"`:'';
 const accent=initial!==letter?' data-mosaic-accent':'';
 const mark=`<div class="mosaic-mark" aria-hidden="true"${markAction}><span data-mosaic-initial="${esc(initial)}"${accent}>${esc(letter)}</span></div>`;
 if(board)return `<article class="request-card request-mosaic request-mosaic-board${move?' mosaic-with-move':''}" data-mosaic-tone="${tone}" data-card-id="${esc(r.id)}" data-priority="${urgent?'urgente':'normal'}" draggable="${!!move&&!compactRequestList()}">
  ${mark}
  <div class="request-card-title mosaic-body" role="button" tabindex="0" ${openAttrs}>
   ${title}${meta}${badges}
  </div>
  ${move}
 </article>`;
 const openContent=esc(actionText)+'<span class="mosaic-chevron" aria-hidden="true"></span>';
 return `<article class="request-mosaic request-mosaic-list-item" data-mosaic-tone="${tone}" data-card-id="${esc(r.id)}">
  ${mark}<div class="mosaic-body">${title}<div class="mosaic-footer">
    ${meta}${badges}<div class="mosaic-actions"><button type="button" class="mosaic-open" ${openAttrs}>${openContent}</button>${move}</div>
  </div></div>
 </article>`;
}
function renderRequestList(rows){
 if(!rows.length)return '<p class="mosaic-empty">'+(location.hash==='#producao'?'Nenhum pedido em produção.':'Nenhuma solicitação nesta lista.')+'</p>';
 return '<div class="request-mosaic-list">'+sortRequests(rows).map(r=>renderMosaicCard(r)).join('')+'</div>';
}
function renderRequestBoard(rows){
 return '<div hidden class="board-stage-tabs" role="tablist" aria-label="Etapas do quadro">'+Object.entries(moveStages).map(([stage,name])=>'<button type="button" role="tab" id="stage-tab-'+stage+'" aria-controls="stage-panel-'+stage+'" data-mobile-stage="'+stage+'">'+name+' <span>'+rows.filter(r=>moveStage(r)===stage).length+'</span></button>').join('')+'</div><div class="request-board" aria-label="Quadro de solicitações">'+Object.entries(moveStages).map(([stage,name])=>{
 const cards=sortRequests(rows.filter(r=>moveStage(r)===stage));
 return '<section class="request-column" id="stage-panel-'+stage+'" data-board-stage="'+stage+'" aria-label="'+name+'"><header><h2>'+name+'</h2><span>'+cards.length+'</span></header><div class="request-column-body">'+cards.map(r=>renderMosaicCard(r,true)).join('')+'<div class="request-drop-space" data-has-cards="'+(cards.length?1:0)+'">'+(cards.length?(session?.user?.department==='marketing'?'Solte aqui para mover':'Fim desta etapa'):'Nenhum pedido nesta etapa')+'</div></div></section>';
 }).join('')+'</div>';
}
const filterBeforeMoves=filterHistory;
filterHistory=function(){
 const mobile=matchMedia('(max-width:760px)').matches;
 document.querySelector('#request-view-switch .mkt-skip-stage')?.remove();requestColumnRoot?.disconnect();
 filterBeforeMoves();
 const result=document.querySelector('#history-results');
 if(!result||!canShowMoves())return;
 const rows=window.visibleRequestRows||[];

 if(!document.querySelector('#request-view-switch')){
 const toolbar=document.createElement('div');toolbar.id='request-view-switch';toolbar.innerHTML='<div role="group" aria-label="Visualização"><button type="button" data-request-view="board">Quadro</button><button type="button" data-request-view="list">Lista</button></div><p></p>';
 result.before(toolbar);
 }
 const switchBoard=document.querySelector('#request-view-switch [data-request-view=board]');
 if(switchBoard)switchBoard.textContent=compactRequestList()?'Quadro':'Quadro de etapas';
 document.querySelectorAll('[data-request-view]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.requestView===requestView)));
 document.querySelector('#request-view-switch p').textContent=compactRequestList()?'':session?.user?.department!=='marketing'?'Acompanhe as etapas. A movimentação é feita pelo Marketing.':requestView==='board'?'Arraste o cartão para outra coluna ou clique em Mover. As aprovações exigem envio da entrega.':'Use Mover para trocar a etapa sem abrir o pedido.';
 result.innerHTML=requestView==='board'?renderRequestBoard(rows):renderRequestList(rows);
 if(requestView==='board')syncMobileBoard();else requestColumnRoute='lista';
 alignRequestView();
 if(window!==parent)parent.DepartmentHeader?.syncMode?.(window.frameElement,requestView);
 faixaDeEtapas();
};
function clearRequestDrag(){movingRequest=null;window.requestMoveInProgress=false;document.querySelectorAll('.request-card-dragging,.request-column-over,.request-column-allowed').forEach(e=>e.classList.remove('request-card-dragging','request-column-over','request-column-allowed'));}
document.addEventListener('dragstart',e=>{
 const card=e.target.closest('.request-card[draggable="true"]');if(!card||moveBusy)return;
 if(e.target.closest('button,a,input,select,textarea')){e.preventDefault();return;}
 const r=data?.requests.find(r=>r.id===card.dataset.cardId);if(!r||!moveOptions(r).length){e.preventDefault();return;}
 movingRequest=r.id;window.requestMoveInProgress=true;e.dataTransfer.setData('text/plain',r.id);e.dataTransfer.effectAllowed='move';card.classList.add('request-card-dragging');
 document.querySelectorAll('[data-board-stage]').forEach(c=>c.classList.toggle('request-column-allowed',moveOptions(r).includes(c.dataset.boardStage)));
});
document.addEventListener('dragover',e=>{
 const column=e.target.closest('[data-board-stage]'),r=data?.requests.find(r=>r.id===movingRequest);
 if(!column||!r||!moveOptions(r).includes(column.dataset.boardStage))return;
 e.preventDefault();e.dataTransfer.dropEffect='move';
 document.querySelectorAll('.request-column-over').forEach(c=>{if(c!==column)c.classList.remove('request-column-over');});
 column.classList.add('request-column-over');
});
document.addEventListener('dragleave',e=>{const c=e.target.closest('[data-board-stage]');if(c&&!c.contains(e.relatedTarget))c.classList.remove('request-column-over');});
document.addEventListener('drop',e=>{
 const column=e.target.closest('[data-board-stage]');if(!column||!movingRequest)return;e.preventDefault();const id=movingRequest,stage=column.dataset.boardStage;clearRequestDrag();moveRequest(id,stage);
});
document.addEventListener('dragend',clearRequestDrag);
window.addEventListener('blur',clearRequestDrag);
document.addEventListener('keydown',e=>{if(e.key==='Escape')clearRequestDrag();});
// Para mudar o formato num telefone, alinhar o seletor e a primeira linha
// somente depois de o novo quadro estar pronto. Não seguir a rolagem de leitura.
let pendingViewFocus;
function useRequestView(button){
 const value=button.dataset.requestView;
 if(value===requestView)return;
 const seenStage=window.requestBoardStage();
 requestView=value;saveRequestLayout(value);
 pendingViewFocus={value,hash:location.hash,at:performance.now()};
 filterHistory();
 // No celular, a lista abre na mesma etapa que estava à vista no quadro.
 const slug=value==='list'&&compactRequestList()&&window!==parent&&seenStage;
 if(slug&&location.hash!=='#'+slug&&/^#marketing(?:\/|$)/.test(parent.location.hash)&&parent.document.querySelector('.mkt-tabs-stages [data-mkt-stage="'+slug+'"]'))parent.location.hash='#marketing/'+slug;
}
function alignRequestView(){
 const jump=pendingViewFocus;
 if(!jump||jump.value!==requestView||jump.hash!==location.hash)return;
 pendingViewFocus=null;
 if(!compactRequestList()||performance.now()-jump.at>2800||parent===window)return;
 requestAnimationFrame(()=>{
   const pane=window.frameElement,bar=document.getElementById('request-view-switch');
   if(pane?.id!=='real-service'||!bar||location.hash!==jump.hash||pane.inert||
      document.querySelector('dialog[open]'))return;
   const pr=pane.getBoundingClientRect(),r=bar.getBoundingClientRect(),scroll=pr.top+r.top;
   const limit=parent.document.querySelector('.p3-tabbar')?.getBoundingClientRect();
   const available=limit?.height?Math.min(limit.top,parent.innerHeight):parent.innerHeight;
   const top=parent.document.querySelector('.topbar')?.getBoundingClientRect();
   const inset=top?.height&&top.top<2?Math.max(0,top.bottom):0;
   if(scroll>inset+10&&scroll<available+40&&available-scroll-r.height<206){
     parent.scrollBy({top:Math.round(scroll-inset-12),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   }
 });
}

function showMoveChoices(id,origin){
 const r=data?.requests.find(r=>r.id===id);if(!r||!moveOptions(r).length)return;moveOrigin=origin;
 modal('Mover solicitação','<section class="move-choice-dialog"><p>'+esc(r.title)+'</p><div>'+moveOptions(r).map(s=>'<button type="button" data-move-choice="'+s+'" data-request-id="'+esc(id)+'"><strong>'+moveStages[s]+'</strong><small>'+(s==='aguardando_aprovacao'?'Selecionar arquivos e enviar para avaliação':'Mover para esta etapa')+'</small></button>').join('')+'</div></section>');
 document.querySelector('[data-move-choice]')?.focus({preventScroll:true});
}
document.addEventListener('click',e=>{
 const view=e.target.closest('[data-request-view]');if(view){useRequestView(view);return;}
 const opener=e.target.closest('[data-move-id]');if(opener){e.preventDefault();e.stopPropagation();showMoveChoices(opener.dataset.moveId,opener);return;}
 const choice=e.target.closest('[data-move-choice]');if(choice)moveRequest(choice.dataset.requestId,choice.dataset.moveChoice);
});
document.querySelector('#dialog').addEventListener('close',()=>{if(moveOrigin?.isConnected)moveOrigin.focus({preventScroll:true});moveOrigin=null;});
async function moveRequest(id,stage){
 if(moveBusy)return;const row=data?.requests.find(r=>r.id===id);if(!row||!moveOptions(row).includes(stage))return;
 moveBusy=true;window.requestMoveInProgress=true;document.querySelectorAll('[data-move-choice]').forEach(b=>b.disabled=true);
 try{
 if(stage==='aguardando_aprovacao'){
 activeRequest=await api('request?id='+encodeURIComponent(id));
 if(!moveOptions(activeRequest).includes(stage))throw Error('Este pedido mudou de etapa. Atualize o painel.');
 const trigger=document.createElement('button');trigger.dataset.action='deliver';trigger.hidden=true;document.body.append(trigger);trigger.click();trigger.remove();return;
 }
 await api('request/status',{id,version:row.version,status:stage,note:'Movida para '+moveStages[stage]+' pelo Marketing.'});
 if(document.querySelector('.move-choice-dialog'))document.querySelector('#dialog').close();
 await render();toast('Solicitação movida para '+moveStages[stage]+'.');
 }catch(err){if(document.querySelector('.move-choice-dialog'))document.querySelector('#form-error').textContent=err.message;else toast(err.message,true);}
 finally{moveBusy=false;window.requestMoveInProgress=false;document.querySelectorAll('[data-move-choice]').forEach(b=>b.disabled=false);}
}

document.addEventListener('keydown',e=>{if(e.target.matches('.request-card-title[role="button"]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.click();}});

// Quadro opcional em telas compactas. A escolha do aparelho não muda a do computador.
function compactRequestList(){
 const surface=document.getElementById('app');
 const size=parseFloat(surface?.style.getPropertyValue('--service-surface-width'));
 if(size>0&&document.documentElement.hasAttribute('data-service-surface'))return size<=899;
 return matchMedia('(max-width:899px)').matches;
}
function readRequestLayout(){
 const mobile=compactRequestList();
 try{
   const value=sessionStorage.getItem(mobile?'marketing-request-view-small':'marketing-request-view');
   if(value==='list'||value==='board')return value;
 }catch{}
 return 'board';
}
function saveRequestLayout(value){
 try{sessionStorage.setItem(compactRequestList()?'marketing-request-view-small':'marketing-request-view',value)}catch{}
}
let selectedRequestColumn='';
let requestColumnRoot=null;
let requestColumnRoute='';
let showRequestColumn=null;
const requestColumnSlugs={recebida:'solicitacoes',em_producao:'producao',em_revisao:'revisao',aguardando_aprovacao:'aprovacoes'};
// Etapa à vista quando o quadro não cabe inteiro na tela. null: quadro inteiro visível, ou lista.
window.requestBoardStage=()=>{
 const b=requestView==='board'&&canShowMoves()&&document.querySelector('#history-results .request-board');
 return b&&b.scrollWidth>b.clientWidth+2?requestColumnSlugs[selectedRequestColumn]||null:null;
};
window.requestBoardShow=slug=>!!showRequestColumn?.(slug);
function syncMobileBoard(){
 const b=document.querySelector('#history-results .request-board');
 if(!b)return;
 const columns=[...b.querySelectorAll('[data-board-stage]')];
 if(!columns.length)return;
 const route=location.hash;
 if(requestColumnRoute!==route){
  const filled=compactRequestList()&&requestColumnRoute!=='lista'?columns.find(c=>c.querySelector('.request-card')):null;
  selectedRequestColumn=({'#producao':'em_producao','#revisao':'em_revisao','#aprovacoes':'aguardando_aprovacao'})[route]||filled?.dataset.boardStage||'recebida';
  requestColumnRoute=route;
 }
 const pos=Math.max(0,columns.findIndex(n=>n.dataset.boardStage===selectedRequestColumn));
 const rail=document.querySelector('#request-view-switch');
 const first=columns[0],last=columns[columns.length-1];
 const side=document.createElement('div');
 side.className='mkt-skip-stage';
 const arrow=(dir,title,path)=>{
   const el=document.createElement('button');el.type='button';el.title=title;el.setAttribute('aria-label',title);
   el.innerHTML='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
   el.addEventListener('click',()=>go(now()+dir,true));return el;
 };
 const back=arrow(-1,'Etapa anterior','M15 18l-6-6 6-6'),next=arrow(1,'Próxima etapa','M9 18l6-6-6-6');
 side.append(back,next);rail?.querySelector('.mkt-skip-stage')?.remove();rail?.append(side);
 let goal=-1,told;
 for(const type of ['pointerdown','wheel','touchstart'])b.addEventListener(type,()=>{goal=-1},{passive:true});
 showRequestColumn=slug=>{
  const i=columns.findIndex(c=>requestColumnSlugs[c.dataset.boardStage]===slug);
  if(i<0||!b.isConnected)return false;
  go(i,true);return true;
 };
 const now=()=>columns.findIndex(c=>c.dataset.boardStage===selectedRequestColumn);
 const point=i=>Math.max(0,Math.min(b.scrollWidth-b.clientWidth,Math.round(columns[i].getBoundingClientRect().left-first.getBoundingClientRect().left)));
 const controls=i=>{
   selectedRequestColumn=columns[i].dataset.boardStage;
   back.disabled=i===0;next.disabled=i===columns.length-1||b.scrollLeft>=b.scrollWidth-b.clientWidth-1;
   if(i)back.setAttribute('aria-label','Ver '+moveStages[columns[i-1].dataset.boardStage]);
   if(i<columns.length-1)next.setAttribute('aria-label','Ver '+moveStages[columns[i+1].dataset.boardStage]);
   side.hidden=b.scrollWidth<=b.clientWidth+2;
   const seen=window.requestBoardStage();
   if(seen!==told){told=seen;if(window!==parent)parent.DepartmentHeader?.syncMode?.(window.frameElement,'board');faixaDeEtapas();}
 };
 function go(i,slide=false){
  i=Math.max(0,Math.min(i,columns.length-1));
  const target=point(i);
  goal=i;
  b.scrollTo({left:target,behavior:slide&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
  controls(i);
 }
 b.tabIndex=0;b.setAttribute('role','region');
 b.addEventListener('keydown',e=>{
  if(e.target!==b||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  go(e.key==='Home'?0:e.key==='End'?columns.length-1:now()+(e.key==='ArrowLeft'?-1:1),true);
 });
 let pending=0;
 b.addEventListener('scroll',()=>{
   if(pending)return;
   pending=requestAnimationFrame(()=>{
    pending=0;
    if(!b.isConnected)return;
    if(goal>=0){controls(goal);return;} // a coluna pedida continua marcada durante a rolagem
    const edge=b.scrollLeft;
    const nearer=columns.reduce((j,col,i)=>Math.abs(edge-point(i))<Math.abs(edge-point(j))?i:j,0);
    controls(nearer);
   });
 },{passive:true});
 requestColumnRoot?.disconnect();
 requestColumnRoot=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(b.isConnected)go(now())}):null;
 requestColumnRoot?.observe(b);
 go(pos);
}
let requestCompact=compactRequestList();
function syncRequestViewport(){
 if(document.querySelector('#dialog[open]')||document.documentElement.hasAttribute('data-service-surface'))return;
 const compact=compactRequestList();
 if(compact===requestCompact)return;
 requestCompact=compact;
 clearRequestDrag(); // A largura só muda a apresentação. A escolha é do usuário.
 if(document.querySelector('#history-results'))filterHistory();
}
matchMedia('(max-width:899px)').addEventListener('change',syncRequestViewport);
document.addEventListener('close',event=>{
 if(event.target.id==='dialog')requestAnimationFrame(()=>requestAnimationFrame(syncRequestViewport));
},true);
// Faixa de etapas junto dos pedidos: na Lista do computador e, no celular, no Quadro e na Lista.
// No Quadro inteiro do computador as colunas já mostram nome e quantidade.
function faixaDeEtapas(){
 const lista=document.querySelector('#history-results');let faixa=document.querySelector('#mkt-etapas');
 const vista=requestView==='board'?window.requestBoardStage():null;
 if(!lista||!canShowMoves()||requestView==='board'&&!vista){faixa?.remove();return}
 const tudo=requestView==='list'?window.requestListAll():null,rota=location.hash.slice(1);
 let nomes=Object.entries(requestColumnSlugs).map(([k,slug])=>[slug,moveStages[k],k]);
 try{const abas=[...parent.document.querySelectorAll('.mkt-tabs-stages [data-mkt-stage]')].map(x=>x.dataset.mktStage);if(window!==parent&&abas.length)nomes=nomes.filter(x=>abas.includes(x[0]))}catch{}
 if(tudo!==null)nomes.unshift(['todas','Todas']);
 const conta=data?.page?.etapas,quanto=([slug,,k])=>{
  if(conta)return k?conta[k]||0:Object.values(requestColumnSlugs).reduce((n,_,i)=>n+(conta[Object.keys(requestColumnSlugs)[i]]||0),0);
  try{return parent.document.querySelector(slug==='todas'?'[data-mkt-all] .mkt-cnt':'[data-mkt-cnt="'+slug+'"]')?.textContent??''}catch{return ''}
 };
 if(!faixa){faixa=document.createElement('div');faixa.id='mkt-etapas';faixa.setAttribute('role','group');faixa.setAttribute('aria-label','Etapas');}
 if(faixa.nextElementSibling!==lista)lista.before(faixa);
 const jogo=nomes.map(x=>x[0]).join();
 if(faixa.dataset.jogo!==jogo){
  faixa.dataset.jogo=jogo;
  faixa.innerHTML=nomes.map(([slug,nome])=>'<button type="button" data-etapa="'+slug+'"><i aria-hidden="true"></i><span>'+nome+'</span><b></b></button>').join('');
 }
 nomes.forEach((x,i)=>{
  const b=faixa.children[i],n=String(quanto(x)),sim=String(tudo?x[0]==='todas':x[0]===(vista||rota));
  if(b.lastChild.textContent!==n)b.lastChild.textContent=n;
  if(b.getAttribute('aria-pressed')!==sim)b.setAttribute('aria-pressed',sim);
 });
}
document.addEventListener('click',e=>{
 const b=e.target.closest('#mkt-etapas [data-etapa]');if(!b)return;
 if(requestView==='board'){window.requestBoardShow(b.dataset.etapa);return}
 if(b.getAttribute('aria-pressed')==='true')return;
 parent.DepartmentHeader?.etapa?.(b.dataset.etapa);
});
