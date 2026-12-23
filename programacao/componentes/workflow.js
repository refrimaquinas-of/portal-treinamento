'use strict';
// Each request belongs to one workflow list. History retains every stage.
function workflowRows(rows, route) {
  const stages = {
    solicitacoes: ['pendente', 'recebida', 'aguardando_informacoes'],
    novo: ['pendente', 'recebida', 'aguardando_informacoes'],
    producao: ['em_producao'],
    revisao: ['em_revisao', 'ajustes_solicitados'],
    aprovacoes: ['aguardando_aprovacao']
  };
  return route === 'historico' ? rows : route === 'atendimentos' ? rows.filter(row=>row.mode==='conversa') : rows.filter(row => row.mode!=='conversa' && (stages[route] || []).includes(row.status));
}
function correctionRequests(rows, actor) {
  return rows.filter(row => row.author === actor && row.status === 'aguardando_informacoes');
}

function requestProgressSummary(request, now=Date.now()) {
  let started=null, open=null, total=0, unknownStart=false, completed=null;
  const events=(request.history||[]).map(event=>{
    let after={},before=null;
    try{after=JSON.parse(event.after_json);before=event.before_json?JSON.parse(event.before_json):null;}catch{}
    return {...event,after,before};
  }).sort((a,b)=>Date.parse(a.at)-Date.parse(b.at));
  for(const event of events){
    const at=Date.parse(event.at);if(!Number.isFinite(at))continue;
    if(event.after.status==='em_producao'&&event.before?.status&&event.before.status!=='em_producao'){
      if(open===null)open=at;
      started??=event.at;
    }else if(event.after.status==='em_producao'&&!event.before&&started===null){unknownStart=true;}
    if(event.after.status&&event.after.status!=='em_producao'&&open!==null){total+=Math.max(0,at-open);open=null;}
    if(['aprovada','finalizada'].includes(event.after.status)&&event.before?.status&&event.before.status!==event.after.status)completed=event.at;
  }
  if(open!==null)total+=Math.max(0,now-open);
  const last=events.at(-1);
  return {started,completed,productionMs:unknownStart||started===null?null:total,last,
    note:last?.after.note||last?.after.feedback||last?.after.comment?.body||last?.after.delivery?.note||''};
}

function requestHistorySummary(r){
  const progress=requestProgressSummary(r),date=value=>value?new Date(value).toLocaleString('pt-BR'):'Não registrado';
  const waits={pendente:'Aguardando início',recebida:'Aguardando início',em_producao:'Em execução pelo Marketing',em_revisao:'Aguardando revisão do Marketing',aguardando_aprovacao:'Aguardando decisão do solicitante',aguardando_informacoes:'Aguardando informações do solicitante',ajustes_solicitados:'Aguardando ajustes do Marketing',aprovada:'Concluída e aprovada',finalizada:'Atendimento concluído'};
  const duration=progress.productionMs===null?'Início da produção não registrado':progress.productionMs<3600000?'Menos de 1 hora':(PortalCopy.count(Math.floor(progress.productionMs/86400000),"dia","dias")+" e "+PortalCopy.count(Math.floor(progress.productionMs%86400000/3600000),"hora","horas"));
  const item=(label,value)=>`<div><dt>${esc(label)}</dt><dd>${esc(value)}</dd></div>`;
  return `<section class="panel request-summary"><h2>Pedido</h2><pre class="request-description">${esc(r.description)}</pre><div class="request-identity">${r.recipient_name?`<span>Direcionado a: <strong>${esc(r.recipient_name)}</strong> · Marketing</span>`:''}<strong>${esc(r.external_channel?(r.external_requester||session.departments[r.source_department]):(r.author_name||r.author))}</strong>${r.external_channel?`<small>Registrado por: ${esc(r.author_name||r.author)} · Pedido recebido por ${esc(externalRequestChannels[r.external_channel]||r.external_channel)}</small>`:''}<span>${esc(session.departments[r.source_department]||r.source_department||"Departamento não informado")} · ${esc(r.branch||r.lojas?.join(", ")||"Filial não informada")}</span></div><details class="request-extra"><summary>Dados e prazos</summary><dl>${item("Código",r.id)}${item("Solicitada em",date(r.created))}${item("Prazo atual",r.desired?brDate(r.desired):"A definir")}${item("Início da produção",date(progress.started))}${item("Tempo em produção",duration)}${progress.completed?item("Concluída em",date(progress.completed)):""}${item("Última atualização",date(progress.last?.at||r.updated))}</dl><small>Tempo corrido registrado em produção; não representa horas trabalhadas e não inclui revisão ou espera.</small></details><details class="request-extra"><summary>Última atualização</summary><p><strong>${esc(progress.last?.action||"Solicitação recebida")}</strong></p>${progress.note?`<pre>${esc(progress.note)}</pre>`:""}<p>${esc(waits[r.status]||"Consulte a situação atual")}</p></details></section>`;
}

function requestTitle(r){const tone=["aguardando_aprovacao","aprovada","finalizada"].includes(r.status)?"approved":r.priority==="urgente"?"urgent":["em_revisao","ajustes_solicitados"].includes(r.status)?"review":["em_producao"].includes(r.status)?"production":"neutral";return `<strong class="request-title request-title--${tone}">${esc(r.title)}</strong>`;}
