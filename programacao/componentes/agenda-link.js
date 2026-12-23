'use strict';
const beforeAgendaIntake = openIntake;
openIntake = async function(id) {
  await beforeAgendaIntake(id);
  const request = activeRequest;
  const dialog = document.querySelector('#dialog');
  if (request?.id !== id || request.mode === 'conversa' || !dialog?.open) return;
  const body = dialog.querySelector('.request-detail-body') || dialog;
  if (session.user.department === 'marketing') {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.agendaRequest = id;
    button.textContent = 'Estou fazendo agora';
    (dialog.querySelector('.request-primary-actions') || body).append(button);
  }
  if (request.agendaWorkers?.length) {
    const section = document.createElement('section');
    section.className = 'agenda-actions';
    section.dataset.agendaWorkers = '';
    for (const person of request.agendaWorkers) {
      const line = document.createElement('p');
      line.className = 'agenda-worker';
      const time = new Date(person.actual_starts).toLocaleTimeString('pt-BR', {timeZone:'America/Araguaina',hour:'2-digit',minute:'2-digit'});
      line.textContent = 'Em andamento com ' + person.name + ' desde ' + time;
      section.append(line);
    }
    const summary = body.querySelector('.request-summary');
    if (summary) summary.before(section);
    else body.append(section);
  }
};

document.addEventListener('click',async ev=>{
  const button=ev.target.closest('[data-agenda-request]');
  if(!button||button.disabled||requestComposerSending)return;
  const box=button.closest('#dialog'),id=button.dataset.agendaRequest;
  if(!box?.open||activeRequest?.id!==id)return;
  const host=window.frameElement?.matches('iframe[data-talk-view]')?window.frameElement.closest('dialog.rm-order-view'):null;
  const draft=queuedFiles.length||box.querySelector('#request-comment-body')?.value.trim();
  button.disabled=true;
  try{
   await (parent.AgendaPortal||window.AgendaPortal).fromRequest(id);
   const agenda=parent.document.querySelector('#agenda-dialog[open]');
   if(!agenda||!box.open||activeRequest?.id!==id)return;
   if(host)agenda.addEventListener('close',()=>parent.dispatchEvent(new parent.Event('portal-work-change')),{once:true});
   if(draft)return;
   if(host?.open&&host.dataset.orderRef===id)host.close();
   else if(!host)box.close();
  }catch(err){toast(err.message||'Não foi possível abrir a agenda. Tente novamente.',true)}
  finally{if(button.isConnected)button.disabled=false}
});
const beforeAgendaTitle=requestTitle;
requestTitle=function(r){return beforeAgendaTitle(r)+(r.agendaWorkers||[]).map(p=>'<span class="agenda-worker" title="'+esc(p.name)+' · trabalhando agora" aria-label="'+esc(p.name)+' trabalhando agora"><span class="agenda-avatar">'+esc(p.name.split(' ').slice(0,2).map(x=>x[0]).join(''))+'</span></span>').join('');};
