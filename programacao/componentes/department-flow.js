'use strict';
window.DepartmentFlowUI=(()=>{
 const stages=['Triagem','Entrevista','Seleção','Proposta'];
 const labels={pending:'A fazer',in_progress:'Em andamento',completed:'Concluída',cancelled:'Cancelada'};
 const ic={
  board:'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 4v10"/></svg>',
  chevron:'<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
  warn:'<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>',
  check:'<svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>',
  sprint:'<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg>'
 };
 let context,host,model,revision=0,boardContainer=null;
 const date=s=>s.split('-').reverse().join('/');
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date());
 function stageName(index){return stages[index]||'';}
 function wipState(data){
  if(!data||!data.limit)return 'ok';
  return data.count>data.limit?'over':data.count===data.limit?'limit':'ok';
 }
 function daysLeftLabel(endDay){
  const diff=Math.round((Date.parse(endDay+'T00:00:00Z')-Date.parse(today()+'T00:00:00Z'))/86400000);
  if(diff<0)return 'Prazo encerrado';
  if(diff===0)return 'Encerra hoje';
  return diff===1?'1 dia restante':diff+' dias restantes';
 }
 function applyBoardBadges(){
  if(!boardContainer||!boardContainer.isConnected||!model)return;
  const col=boardContainer.querySelector('.st-column[data-board-status="in_progress"] h3');
  if(!col)return;
  let badge=col.querySelector('.st-col-wip');
  if(!model.limit){badge?.remove();return;}
  const state=wipState(model);
  if(!badge){badge=document.createElement('small');badge.className='st-col-wip';col.append(badge);}
  badge.dataset.wipState=state;
  badge.title='Limite de trabalho em andamento: '+model.limit;
  badge.innerHTML=(state==='ok'?'':ic.warn+' ')+'WIP '+model.count+'/'+model.limit;
 }
 function mount(root,ctx){
  context=ctx;model=null;boardContainer=null;revision++;
  host=document.createElement('details');
  host.className='st-panel dept-flow';
  host.innerHTML='<summary class="dept-flow-summary"><span class="dept-flow-title">'+ic.board+'<span>Kanban e Scrum do meu setor</span></span><span class="dept-flow-summary-pills" data-flow-pills></span><span class="dept-flow-chevron">'+ic.chevron+'</span></summary><div class="dept-flow-body" aria-live="polite"></div>';
  root.querySelector('.st-tabs').after(host);
  host.ontoggle=()=>{if(host.open)refresh();};
  host.onclick=onClick;host.onsubmit=onSubmit;
  host.onchange=ev=>{
   if(ev.target.name!=='start'||!ev.target.value)return;
   const end=ev.target.form.elements.end;
   end.min=ev.target.value;
   if(!end.dataset.edited||end.value<end.min)end.value=new Date(Date.parse(end.min)+13*86400000).toISOString().slice(0,10);
  };
  host.oninput=ev=>{if(ev.target.name==='end')ev.target.dataset.edited='1';};
 }
 async function refresh(){
  const ticket=++revision,body=host.querySelector('.dept-flow-body');
  try{
   const data=await context.api('flow');
   if(ticket!==revision||!body.isConnected)return;
   model=data;render(body);applyBoardBadges();
  }catch(e){if(ticket===revision)body.textContent=e.message;}
 }
 function decorateBoard(container){
  boardContainer=container;
  if(model)applyBoardBadges();
  else if(context)void context.api('flow').then(d=>{if(!model){model=d;if(host?.open)render(host.querySelector('.dept-flow-body'));}applyBoardBadges();}).catch(()=>{});
 }
 function render(body){
  const e=context.esc,s=model.current,end=new Date(Date.parse(today())+13*86400000).toISOString().slice(0,10);
  const wState=wipState(model),pct=model.limit?Math.min(100,Math.round((model.count/model.limit)*100)):0;
  const pills=host?.querySelector('[data-flow-pills]');
  if(pills){
   const wipPill='<span class="dept-flow-pill" data-wip-state="'+wState+'">WIP '+model.count+(model.limit?'/'+model.limit:' em andamento')+'</span>';
   const sprintPill=s?'<span class="dept-flow-pill is-sprint">'+ic.sprint+'Sprint: '+model.items.filter(t=>t.status==='completed').length+'/'+model.items.length+'</span>':'<span class="dept-flow-pill">Sem sprint aberta</span>';
   pills.innerHTML=wipPill+sprintPill;
  }

  const button=(action,label,iconHtml='')=>'<button type="button" class="st-btn" data-flow="'+action+'">'+iconHtml+label+'</button>';
  const history=model.history.map(h=>{
   const rate=h.planned?Math.round((h.delivered/h.planned)*100):0;
   return '<details class="dept-flow-hist-item"><summary><span>'+e(h.goal)+'</span><small>'+date(h.end_day)+' · '+h.delivered+'/'+h.planned+' concluídas ('+rate+'%)</small>'+ic.chevron+'</summary><div class="dept-flow-hist-grid"><div><strong>Resultado alcançado</strong><p>'+e(h.review)+'</p></div><div><strong>Próximo ajuste</strong><p>'+e(h.retro)+'</p></div></div></details>';
  }).join('');

  let sprint='';
  if(s){
   const total=model.items.length;
   const delivered=model.items.filter(t=>t.status==='completed').length;
   const doing=model.items.filter(t=>t.status==='in_progress').length;
   const todo=Math.max(0,total-delivered-doing);
   const segDone=total?Math.round((delivered/total)*100):0;
   const segDoing=total?Math.round((doing/total)*100):0;
   const items=model.items.map(t=>'<li class="dept-flow-item"><button type="button" class="dept-flow-item-link" data-flow-task="'+e(t.id)+'">'+e(t.title)+'</button><span class="st-tag st-'+t.status+'">'+labels[t.status]+'</span>'+(model.manager?'<button type="button" class="st-btn dept-flow-item-remove" aria-label="Retirar '+e(t.title)+' da sprint" data-flow-remove="'+e(t.id)+'">Retirar</button>':'')+'</li>').join('');
   sprint='<div class="dept-flow-head"><div><span class="dept-flow-eyebrow">Ciclo ativo</span><h3>Sprint do setor</h3></div><span class="dept-flow-period">'+date(s.start_day)+' – '+date(s.end_day)+' · '+daysLeftLabel(s.end_day)+'</span></div>'
    +'<h4 class="dept-flow-goal">'+e(s.goal)+'</h4>'
    +'<div class="dept-flow-progress"><div class="dept-flow-progress-top"><span>'+delivered+' de '+total+' concluídas</span><strong>'+segDone+'%</strong></div>'
    +'<div class="dept-flow-progress-bar" role="progressbar" aria-valuenow="'+segDone+'" aria-valuemin="0" aria-valuemax="100" style="--seg-done:'+segDone+'%;--seg-doing:'+segDoing+'%"><i class="is-done"></i><i class="is-doing"></i></div>'
    +'<div class="dept-flow-legend"><span><b></b>'+delivered+' concluídas</span><span><b></b>'+doing+' em andamento</span><span><b></b>'+todo+' a fazer</span></div></div>'
    +(items?'<ul class="dept-flow-items">'+items+'</ul>':'<p class="dept-flow-empty">Nenhuma tarefa planejada nesta sprint.</p>')
    +(model.manager?'<p class="dept-flow-hint">Abra uma tarefa em andamento ou a fazer do seu setor e selecione <strong>Incluir na sprint</strong>.</p><details class="dept-flow-sub"><summary>Encerrar sprint'+ic.chevron+'</summary><form data-flow-form="close"><label>Resultado alcançado<textarea name="review" required maxlength="1000"></textarea></label><label>O que ajustar no próximo ciclo?<textarea name="retro" required maxlength="1000"></textarea></label><button class="st-btn st-primary">Salvar revisão e encerrar</button></form></details>':'');
  }else{
   sprint='<div class="dept-flow-head"><div><span class="dept-flow-eyebrow">Planejamento</span><h3>Sprint do setor</h3></div></div>'
    +'<p class="dept-flow-empty">Nenhuma sprint aberta.</p>'
    +(model.manager?'<details class="dept-flow-sub"><summary>Planejar sprint'+ic.chevron+'</summary><form data-flow-form="start"><label>Objetivo da sprint<input name="goal" required maxlength="250"></label><div class="dept-flow-dates"><label>Início<input name="start" type="date" required value="'+today()+'"></label><label>Fim<input name="end" type="date" required value="'+end+'"></label></div><button class="st-btn st-primary">Abrir sprint</button></form></details>':'');
  }

  const limitBadge=model.limit?(model.count+' / '+model.limit+' em andamento'):(model.count+' em andamento');
  const sample=model.recruitment;
  const days=sample?.count?new Intl.NumberFormat('pt-BR',{maximumFractionDigits:1}).format(sample.medianDays):'';
  const timing=sample?.count?'<div class="dept-flow-metric"><span class="dept-flow-metric-label">Recrutamento · últimos 30 dias</span><strong>'+(sample.medianDays<0.1?'Menos de 0,1 dia':days+(days==='1'?' dia':' dias'))+'</strong><small>Tempo mediano da triagem à conclusão · '+sample.count+(sample.count===1?' vaga concluída':' vagas concluídas')+'</small></div>':'';

  body.innerHTML='<div class="dept-flow-panels">'
   +'<section class="dept-flow-card is-kanban"><div class="dept-flow-head"><div><span class="dept-flow-eyebrow">Fluxo contínuo</span><h3>Kanban</h3></div><span class="dept-flow-badge" data-wip-state="'+wState+'">'+(wState==='ok'?'':ic.warn)+limitBadge+'</span></div>'
   +(model.limit?'<div class="dept-flow-meter" data-wip-state="'+wState+'" style="--flow-pct:'+pct+'%"><i></i></div>':'')
   +(model.limit&&model.count>=model.limit?'<div class="dept-flow-alert '+(model.count>model.limit?'is-over':'is-limit')+'" role="status">'+ic.warn+'<div><strong>'+(model.count===model.limit?'Limite de trabalho atingido.':'Acima do limite de trabalho.')+'</strong><span>Revise as tarefas em andamento antes de iniciar outra.</span></div></div>':'')
   +timing
   +'<div class="dept-flow-actions">'+button('board','Ver quadro do setor',ic.board)+'</div>'
   +(model.manager?'<details class="dept-flow-sub"><summary>Limite de trabalho em andamento'+ic.chevron+'</summary><form data-flow-form="capacity"><label>Tarefas simultâneas<input name="capacity" type="number" min="0" max="999" step="1" required value="'+model.limit+'"></label><small>Use zero para acompanhar sem limite. A equipe recebe um aviso ao atingir o valor.</small><button class="st-btn">Salvar limite</button></form></details>':'')
   +'</section>'
   +'<section class="dept-flow-card is-sprint">'+sprint+'</section>'
   +'</div>'+(history?'<details class="dept-flow-history"><summary><span>Sprints encerradas ('+model.history.length+')</span>'+ic.chevron+'</summary><div class="dept-flow-hist-list">'+history+'</div></details>':'');
 }
 async function mutate(button,payload,after){
  if(button.disabled)return;button.disabled=true;
  try{await context.api('flow',payload);await refresh();if(after)await after();context.notify('Alteração salva.');}
  catch(e){context.notify(e.message,true);if(e.status===409){await refresh();if(after)await after();}}
  finally{button.disabled=false;}
 }
 function onSubmit(ev){
  const form=ev.target.closest('[data-flow-form]');if(!form)return;
  ev.preventDefault();const action=form.dataset.flowForm,input=Object.fromEntries(new FormData(form));
  if(action==='capacity'){input.capacity=Number(input.capacity);input.previous=model.limit;}
  if(action==='close'){input.sprint=model.current.id;input.version=model.current.version;}
  void mutate(form.querySelector('button'),{action,...input});
 }
 function onClick(ev){
  const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.flowTask){context.show(b.dataset.flowTask).catch(e=>context.notify(e.message,true));return;}
  if(b.dataset.flowRemove){void mutate(b,{action:'remove',task:b.dataset.flowRemove,sprint:model.current.id,version:model.current.version});return;}
  if(b.dataset.flow==='board'){context.openBoard();}
 }
 async function task(dialog,r){
  if(r.department!==context.department||!['pending','in_progress'].includes(r.status))return;
  const block=document.createElement('section');block.className='st-section dept-flow-task';dialog.querySelector('.st-detail-grid')?.after(block);
  try{
   const data=await context.api('flow');if(!block.isConnected)return;
   if(r.department==='rh'&&r.canEdit){
    const currentStage=Number.isInteger(r.vacancyStage)?r.vacancyStage:-1;
    const n=currentStage>=0?currentStage+1:0;
    const wrap=document.createElement('div');wrap.className='dept-flow-vacancy';
    const head=document.createElement('div');head.className='dept-flow-vacancy-head';
    const label=document.createElement('strong');label.textContent=currentStage>=0?'Etapa da vaga · '+stageName(currentStage):'Recrutamento';
    const badge=document.createElement('span');badge.className='st-vacancy-pill';badge.textContent=currentStage>=0?'Etapa '+(currentStage+1)+' de '+stages.length:'Não acompanhada';
    head.append(label,badge);wrap.append(head);
    const list=document.createElement('ol');list.className='dept-flow-stepper';
    stages.forEach((name,idx)=>{
     const li=document.createElement('li');
     const st=currentStage>=0?(idx<currentStage?'done':idx===currentStage?'current':'pending'):'pending';
     li.dataset.stepState=st;
     li.innerHTML='<span class="dept-flow-step-num">'+(st==='done'?ic.check:(idx+1))+'</span><span>'+name+'</span>';
     list.append(li);
    });
    wrap.append(list);
    if(n<stages.length){
     const button=document.createElement('button');button.type='button';button.className='st-btn st-primary';
     button.textContent=currentStage>=0?'Avançar para '+stages[n]:'Acompanhar como vaga · Triagem';
     button.onclick=()=>mutate(button,{action:'stage',task:r.id,next:n,version:r.version},async()=>{await context.load();await context.show(r.id);});
     wrap.append(button);
    }
    block.append(wrap);
   }
   if(data.current){
    const linked=data.items.some(t=>t.id===r.id);
    if(linked){
     const row=document.createElement('div');row.className='dept-flow-sprint-row is-linked';
     row.innerHTML=ic.sprint+'<span>Na sprint atual: <strong>'+context.esc(data.current.goal)+'</strong></span>';
     block.append(row);
    }else if(data.manager){
     const row=document.createElement('div');row.className='dept-flow-sprint-row';
     const info=document.createElement('span');info.innerHTML=ic.sprint+'<span>Sprint ativa: <strong>'+context.esc(data.current.goal)+'</strong></span>';
     const button=document.createElement('button');button.type='button';button.className='st-btn';button.textContent='Incluir na sprint';
     button.onclick=()=>mutate(button,{action:'include',sprint:data.current.id,version:data.current.version,task:r.id},()=>context.show(r.id));
     row.append(info,button);block.append(row);
    }
   }
   if(!block.childElementCount)block.remove();
  }catch(e){if(block.isConnected)block.textContent=e.message;}
 }
 return {mount,task,stageName,decorateBoard,sync(){if(host?.open)void refresh();applyBoardBadges();}};
})();
