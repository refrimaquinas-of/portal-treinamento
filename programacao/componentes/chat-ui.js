'use strict';
function updateIntakeRecipientHint(form){
 const person=form.elements.targetUser,hint=form.querySelector('#intake-recipient-hint');if(!hint)return;
 const team=!person.value||person.value.startsWith('equipe/'),alias=person.value.startsWith('marketing:');
 hint.hidden=form.elements.mode.value!=='conversa';
 hint.textContent=team?'A equipe deste setor pode ver e responder na mesma conversa.':alias?'Recebido pela conta compartilhada do Marketing.':'Enviado para a pessoa selecionada.';
}


const originalIntakeVisibility=intakeFieldsVisibility;
intakeFieldsVisibility=function(){
 originalIntakeVisibility();const form=$('#intake-new');if(!form)return;
 const chat=form.elements.mode.value==='conversa';const visibility=form.elements.visibility;if(visibility){visibility.closest('label').hidden=chat;visibility.disabled=chat;}
 const department=form.elements.targetDepartment,selected=department.value;department.closest('label').hidden=false;department.disabled=false;department.innerHTML=chat?options(Object.entries(session.departments),selected):'<option value="marketing">Marketing</option>';

 for(const name of ['branch','title']){const el=form.elements[name];el.closest('label').hidden=chat;el.disabled=chat;}
 if(!chat)arteSync();
 form.querySelectorAll(':scope > p,.attachments').forEach(el=>el.hidden=chat);
 form.querySelectorAll('.attachments input').forEach(el=>el.disabled=chat);
 const priority=form.elements.priority;priority.disabled=false;priority.closest('label').hidden=false;priority.closest('label').firstChild.textContent='Prioridade';
 priority.options[0].textContent=chat?'Normal':'Normal — prazo pelo tipo de solicitação';
 const person=form.elements.targetUser;person.disabled=false;person.closest('label').hidden=false;person.required=chat;
 if(chat){
   const scope=session.staff?.scoped;
   const allowed=Object.entries(session.departments).filter(([id])=>!scope||id===session.user.department||id==='marketing');
   department.innerHTML=options(allowed,allowed.some(([id])=>id===selected)?selected:'marketing');
   const previous=person.value, dept=department.value, label=session.departments[dept]||dept;
   person.closest('label').firstChild.textContent='Quem recebe · '+label;
   const group=new Option('Toda a equipe de '+label,'');
   const branches=new Map();
   const contacts=intakeContacts.filter(p=>p.department===dept).sort((a,b)=>a.name.localeCompare(b.name,'pt-BR'));
   for(const p of contacts){
     const unit=p.branch||'';
     if(!branches.has(unit))branches.set(unit,document.createElement('optgroup'));
     const options=branches.get(unit);options.label=unit||'Loja não informada';
     if(p.recipient_aliases?.length){
       for(const alias of p.recipient_aliases)options.append(new Option(alias.label+' · acesso do Marketing',alias.id));
     }else if(p.sectorOnly||p.id===session.user.id){
       options.append(new Option((p.recipient_label||p.name)+' · via equipe','equipe/'+p.id));
     }else options.append(new Option(p.recipient_label||p.name,p.id));
   }
   const ordered=[...branches].sort(([a],[b])=>a&&b?a.localeCompare(b,'pt-BR'):Number(!a)-Number(!b));
   person.replaceChildren(group,...ordered.map(([,options])=>options));

   if([...person.options].some(o=>o.value===previous))person.value=previous;
   person.required=false;
   if(!form.dataset.teamRouting){
     form.dataset.teamRouting='1';
     form.addEventListener('formdata',event=>{
       if(form.elements.mode.value==='conversa'&&String(event.formData.get('targetUser')||'').startsWith('equipe/'))event.formData.set('targetUser','');
     });
     const hint=document.createElement('small');hint.className='intake-recipient-hint';hint.id='intake-recipient-hint';
     person.after(hint);person.setAttribute('aria-describedby',hint.id);
     person.addEventListener('change',()=>updateIntakeRecipientHint(form));
   }
   updateIntakeRecipientHint(form);

 }else person.closest('label').firstChild.textContent='Quem recebe · Marketing';

 form.querySelector("#intake-routing").hidden=chat;
if(!chat){
  updateIntakeRecipientHint(form);updateRecipients();
  if(session.user.department!=="marketing"){
    person.value="";
    person.disabled=true;
    person.closest("label").hidden=true;
  }
}
 if(chat){queuedFiles=[];releasePreviews();$('#urgency-fields').hidden=true;form.elements.urgencyReason.required=false;}
 $('#dialog header h2').textContent=chat?'Atendimento':'Nova solicitação';
};
const supportClosed=r=>['finalizada','aprovada'].includes(r.status);
const supportNorm=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
const supportDept=d=>session.departments[d]||d||'Setor não informado';
const supportAvatar=(p,size)=>window.PortalAvatars?.html(p,size)||`<span class="portal-avatar" style="--avatar-diameter:${size}px" aria-hidden="true">${esc((p.name||'?').trim().slice(0,2).toUpperCase())}</span>`;
const supportClock=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',hour:'2-digit',minute:'2-digit'});
const supportDate=new Intl.DateTimeFormat('pt-BR',{timeZone:'America/Sao_Paulo',day:'2-digit',month:'2-digit',year:'numeric'});
function supportContact(r){
 const me = session.user;
 const own = r.author === me.id;
 if (!r.target_user) {
   const department = own || r.source_department === me.department ? r.target_department : (r.source_department || r.target_department);
   return {id:'', name:supportDept(department), department};
 }
 const id = own ? r.target_user : r.author;
 const department = own ? r.target_department : r.source_department;
 const named = own ? r.recipient_name : r.author_name;
 return {id, name:named || window.PortalAvatars?.get(id)?.name || 'Participante', department};
}
function supportPerson(p,subtitle,end='',attrs=''){return `<button type="button" class="support-person portal-control" ${attrs}>${supportAvatar(p,40)}<span class="support-person-copy"><strong>${esc(p.name)}</strong><small>${esc(subtitle)}</small></span><span class="support-person-end">${end}</span></button>`;}
function chatInbox(rows,canCreate){
 const embedded = window.parent !== window;
 const heading = embedded ? '<h2>Conversas</h2>' : '<h1>Atendimentos</h1>';
 const action = canCreate ? btn('Novo atendimento','new-chat',embedded ? '' : 'class="primary"') : '';
 return `<header><div>${heading}</div>${action}</header><section class="support-inbox" aria-label="Conversas"><p class="support-intro">Abra uma conversa para acompanhar as mensagens e consultar seu histórico.</p><label class="support-search">Buscar conversas<input id="support-inbox-search" type="search" placeholder="Nome, setor ou assunto"></label><div class="support-list" id="support-inbox-list">${[...rows].sort((a,b)=>String(b.updated).localeCompare(String(a.updated))).map(r=>{const p=supportContact(r);return supportPerson(p,r.title || '',`${esc(supportDate.format(new Date(r.updated)))}<small>${supportClosed(r)?'Finalizado':'Em aberto'}</small>`,`data-action="request:${esc(r.id)}" data-support-match="${esc(supportNorm([p.name,supportDept(p.department),r.title].join(' ')))}"`);}).join('')}</div><p id="support-inbox-empty" ${rows.length?'hidden':''}>${rows.length?'Nenhuma conversa encontrada.':'Nenhuma conversa por aqui ainda.'}</p></section>`;}
function chatMessages(r){
 const entries=[{author:r.author,author_name:r.author_name,body:r.description,created:r.created},...r.comments];let previous='';
 return entries.map(c=>{const stamp=new Date(c.created),day=supportDate.format(stamp),divider=previous===day?'':`<div class="support-day">${esc(day)}</div>`;previous=day;const own=c.author===session.user.id,p={id:c.author,name:c.author_name||'Participante'};return `${divider}<div class="support-message ${own?'support-message-own':''}">${own?'':supportAvatar(p,24)}<article class="chat-bubble ${own?'chat-mine':'chat-theirs'}"><strong>${esc(own?'Você':p.name)}</strong><p>${esc(c.body)}</p><time datetime="${esc(c.created)}">${esc(supportClock.format(stamp))}</time></article></div>`;}).join('');
}
function supportTags(r){return `${r.priority==='urgente'?'<span class="badge urgent">Urgente</span>':''}<span class="badge ${supportClosed(r)?'state-finalizada':'state-recebida'}">${supportClosed(r)?'Finalizado':'Em aberto'}</span>`;}
function openChat(r){
 const contact=supportContact(r),closed=supportClosed(r);
 modal('Atendimento',`<section class="chat-view support-view" data-chat-id="${esc(r.id)}"><div class="support-head">${supportAvatar(contact,40)}<div><strong>${esc(contact.name)}</strong></div></div><div class="support-status-row"><div class="support-tags">${supportTags(r)}</div>${r.canExecute&&!closed?btn('Finalizar atendimento','support-end'):''}</div><div id="chat-messages" class="chat-messages" role="log" aria-label="Mensagens do atendimento" aria-live="polite" tabindex="0">${chatMessages(r)}</div><p class="support-state" id="chat-connection" role="status"></p>${r.canComment&&!closed?'<form id="chat-send"><label class="chat-compose">Mensagem<textarea name="body" required maxlength="6000" rows="1" placeholder="Escreva uma mensagem…"></textarea></label><button type="submit" class="primary">Enviar</button></form>':''}<p class="support-closed" ${closed?'':'hidden'}>Atendimento finalizado. As mensagens continuam no histórico.</p>${!closed&&!r.canComment?'<p>Consulta autorizada do histórico.</p>':''}<section class="support-end" hidden></section><details><summary>Histórico do atendimento</summary><div class="support-history">${requestHistorySummary(r)}${attachmentLinks(r.attachments)}</div></details></section>`);
 const root=$('.support-view'),messages=$('#chat-messages');messages.scrollTop=messages.scrollHeight;root.dataset.read=supportReadMarker(r);markChatRead(r);
}
const supportReadMarker=r=>r.comments.at(-1)?.id||'initial';
function paintChat(root,r){if($('.support-view')!==root||activeRequest?.id!==r.id||r.version<activeRequest.version)return;activeRequest=r;const messages=root.querySelector('#chat-messages'),atEnd=messages.scrollHeight-messages.scrollTop-messages.clientHeight<80,html=chatMessages(r);if(root.chatMarkup!==html){root.chatMarkup=html;messages.innerHTML=html;if(atEnd)messages.scrollTop=messages.scrollHeight;}root.querySelector('.support-tags').innerHTML=supportTags(r);if(supportClosed(r)){root.querySelector('#chat-send')?.remove();root.querySelector('[data-action=support-end]')?.remove();root.querySelector('.support-end').hidden=true;root.querySelector('.support-closed').hidden=false;}const historyKey=r.version+':'+r.history.length;if(root.dataset.historyVersion!==historyKey){root.dataset.historyVersion=historyKey;root.querySelector('.support-history').innerHTML=requestHistorySummary(r)+attachmentLinks(r.attachments);}if(root.dataset.read!==supportReadMarker(r)&&atEnd){root.dataset.read=supportReadMarker(r);markChatRead(r);}}
let chatRefreshing=false;
async function refreshChat(){const root=$('.support-view');if(!root||!$('#dialog').open||document.hidden||chatRefreshing)return;chatRefreshing=true;try{const r=await api('request?id='+encodeURIComponent(root.dataset.chatId));paintChat(root,r);if($('.support-view')===root)root.querySelector('#chat-connection').textContent='';}catch{if($('.support-view')===root)root.querySelector('#chat-connection').textContent='Conexão instável. Vamos tentar atualizar de novo.';}finally{chatRefreshing=false;}}
async function supportNew(button){button.disabled=true;try{const available=(await api('recipients?context=atendimento')).filter(p=>p.id!==session.user.id&&(session.user.department==='marketing'||p.department==='marketing'));modal('Novo atendimento',`<form id="support-start" class="support-start"><p class="support-intro">Escolha com quem conversar e escreva a primeira mensagem.</p><label class="support-search">Buscar contato<input id="support-contact-search" type="search" placeholder="Nome ou setor" autocomplete="off"></label><div class="support-list" aria-label="Contatos disponíveis">${available.map(p=>supportPerson(p,supportDept(p.department),'›',`data-support-contact="${esc(p.id)}" aria-pressed="false" data-support-match="${esc(supportNorm(p.name+' '+supportDept(p.department)))}"`)).join('')}</div><p class="support-empty" ${available.length?'hidden':''}>Nenhum contato disponível nesta busca.</p><p class="support-selected" role="status">Nenhum contato selecionado.</p><label>Primeira mensagem<textarea name="body" required maxlength="6000" rows="2" placeholder="Escreva sua mensagem…"></textarea></label><div class="support-status-row"><label>Prioridade<select name="priority"><option value="normal">Normal</option><option value="urgente">Urgente</option></select></label><button type="submit" class="primary" disabled>Iniciar conversa</button></div></form>`);const form=$('#support-start');form.contacts=new Map(available.map(p=>[p.id,p]));form.querySelector('input').focus();}catch(err){toast(err.message,true);}finally{button.disabled=false;}}
document.addEventListener('input',e=>{const id=e.target.id;if(id!=='support-inbox-search'&&id!=='support-contact-search')return;const root=e.target.closest('.support-inbox,.support-start'),q=supportNorm(e.target.value);let n=0;for(const row of root.querySelectorAll('[data-support-match]')){row.hidden=!row.dataset.supportMatch.includes(q);if(!row.hidden)n++;}root.querySelector('#support-inbox-empty,.support-empty').hidden=!!n;});
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.action==='new-chat'){supportNew(b);return;}const start=b.closest('#support-start');if(start&&b.dataset.supportContact){start.dataset.contact=b.dataset.supportContact;for(const row of start.querySelectorAll('[data-support-contact]'))row.setAttribute('aria-pressed',String(row===b));start.querySelector('.support-selected').textContent='Para: '+start.contacts.get(start.dataset.contact).name;start.querySelector('[type=submit]').disabled=false;return;}const root=b.closest('.support-view');if(!root)return;const panel=root.querySelector('.support-end');if(b.dataset.action==='support-end'){panel.hidden=false;panel.innerHTML=`<form id="support-end-form" data-version="${activeRequest.version}"><h3>Finalizar conversa</h3><p>O atendimento será encerrado e as mensagens ficarão disponíveis no histórico.</p><label>Resumo do atendimento (opcional)<textarea name="note" maxlength="4000" rows="2"></textarea></label><p class="support-state" role="status"></p><div class="actions"><button type="button" data-action="support-cancel-end">Voltar à conversa</button><button type="submit" class="primary">Confirmar finalização</button></div></form>`;b.hidden=true;panel.querySelector('textarea').focus();}else if(b.dataset.action==='support-cancel-end'){panel.hidden=true;const trigger=root.querySelector('[data-action=support-end]');if(trigger){trigger.hidden=false;trigger.focus();}}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&!matchMedia('(pointer: coarse)').matches&&e.target.matches('#chat-send textarea')){e.preventDefault();const f=e.target.form;if(!f.querySelector('button').disabled)f.requestSubmit();}});
function supportOperation(form,payload){const json=JSON.stringify(payload);if(form.supportOperation?.json!==json)form.supportOperation={json,key:crypto.randomUUID()};return {key:form.supportOperation.key};}
document.addEventListener('submit',async e=>{const f=e.target;if(!['support-start','chat-send','support-end-form'].includes(f.id))return;e.preventDefault();const button=f.querySelector('[type=submit]');if(button.disabled)return;const root=f.closest('.support-view');button.disabled=true;const error=$('#form-error');error.textContent='';try{
 if(f.id==='support-start'){if(!f.dataset.createdId){const p=f.contacts.get(f.dataset.contact),body=f.elements.body.value.trim(),priority=f.elements.priority.value;if(!p||!body)throw Error('Escolha um contato e escreva uma mensagem.');const payload={mode:'conversa',targetDepartment:p.department,targetUser:p.id,title:body.slice(0,100),description:body,priority,...(priority==='urgente'?{urgencyReason:body.slice(0,1000)}:{})};const r=await api('request',payload,supportOperation(f,payload));f.dataset.createdId=r.id;f.querySelector('.support-selected').textContent='Mensagem enviada. Abrindo a conversa…';for(const field of f.elements)if(field!==button)field.disabled=true;button.textContent='Abrir conversa';}const r=await api('request?id='+encodeURIComponent(f.dataset.createdId));if(f.isConnected&&$('#dialog').open){activeRequest=r;openChat(r);}return;}
 if(f.id==='chat-send'){const body=f.elements.body.value.trim();if(!body)return;const payload={id:root.dataset.chatId,body};await api('request/comment',payload,supportOperation(f,payload));if(f.isConnected){if(f.elements.body.value.trim()===body)f.reset();delete f.supportOperation;await refreshChat();const messages=root.querySelector('#chat-messages');messages.scrollTop=messages.scrollHeight;}return;}
 const payload={id:root.dataset.chatId,version:Number(f.dataset.version),note:f.elements.note.value.trim()};const result=await api('request/close',payload,supportOperation(f,payload));if($('.support-view')===root){paintChat(root,{...activeRequest,status:'finalizada',version:result.version});toast('Atendimento finalizado.');refreshChat();}
 }catch(err){if(!f.isConnected)return;if(f.id==='support-end-form'&&err.status===409){try{const latest=await api('request?id='+encodeURIComponent(root.dataset.chatId));if(!f.isConnected)return;paintChat(root,latest);if(supportClosed(latest))return;f.dataset.version=latest.version;delete f.supportOperation;f.querySelector('.support-state').textContent='Conversa atualizada: '+(labels[latest.status]||latest.status)+'. Confira as mensagens e confirme novamente. Seu resumo foi mantido.';}catch{error.textContent=err.message;}}else{error.textContent=err.message;if(f.id==='chat-send'&&err.status===409)refreshChat();}}finally{button.disabled=false;}});
window.PortalScheduler.every(refreshChat,8000);
$('#dialog').addEventListener('close',async()=>{if(location.hash!=='#atendimentos'||!$('.support-view'))return;const query=$('#support-inbox-search')?.value||'';try{await render();const field=$('#support-inbox-search');if(field&&query){field.value=query;field.dispatchEvent(new Event('input',{bubbles:true}));}}catch{}});

async function markChatRead(r){if(document.hidden)return;try{await api('chat-read',{id:r.id,lastComment:r.comments.at(-1)?.id||null});parent.postMessage({type:'portal-chat-read'},location.origin);}catch{}}
function compactIntakeForm(){
 const form=document.querySelector('#intake-new');if(!form||form.dataset.compact)return;
 form.dataset.compact='true';
 const mode=form.elements.mode.closest('label');form.prepend(mode);
 const department=form.elements.targetDepartment.closest('label');
 department.classList.add('intake-department');
 const section=(title,cls)=>{const d=document.createElement('details');d.className='intake-options '+cls;const s=document.createElement('summary');s.textContent=title;d.append(s);return d;};
 const settings=section('Privacidade','intake-settings');
 const person=form.elements.targetUser.closest('label'),visibility=form.elements.visibility.closest('label');
 visibility.before(settings);settings.append(visibility);
 const comment=form.elements.comment.closest('label'),extra=section('Adicionar comentário (opcional)','intake-comment-extra');comment.before(extra);extra.append(comment);
 const attachments=form.querySelector('.attachments'),files=section('Adicionar arquivos ou prints','intake-files-extra');attachments.before(files);files.append(attachments);
 for(const p of [...form.children].filter(x=>x.tagName==='P'&&x.id!=='deadline-preview'))p.classList.add('intake-context');
 const identity=[...form.children].find(x=>x.tagName==='P'&&x.textContent.startsWith('Solicitante:'));if(identity){identity.classList.add('intake-identity');identity.innerHTML='Solicitante: <strong>'+esc(session.user.name)+'</strong>';}
 const submit=form.querySelector('button.primary');submit.before(settings,extra,files);

}
const expandedIntakeVisibility=intakeFieldsVisibility;
intakeFieldsVisibility=function(){
 compactIntakeForm();expandedIntakeVisibility();
 const form=document.querySelector('#intake-new');if(!form)return;
 const chat=form.elements.mode.value==='conversa';
 form.querySelector('.intake-settings').hidden=chat;
 form.querySelector('.intake-comment-extra').hidden=chat;
 form.querySelector('.intake-files-extra').hidden=chat;
 form.querySelector('.intake-department').hidden=!chat;
 const privacy=form.querySelector('.intake-settings summary');
 const update=()=>{
  privacy.textContent=form.elements.visibility.value==='private'?'Visibilidade restrita':'Visibilidade pública';
  form.querySelector('.intake-comment-extra summary').textContent=form.elements.comment.value.trim()?'Editar comentário inicial':'Comentário inicial';
 };
 if(!form.dataset.quickIntake){
  form.dataset.quickIntake='1';
  form.addEventListener('input',update);form.addEventListener('change',update);
  form.querySelector('.intake-files-extra summary').textContent='Arquivos e prints';
  const extra=form.querySelector('#external-origin');
  if(extra){
   const wrap=document.createElement('details');wrap.className='intake-options origin-options';
   wrap.innerHTML='<summary>Pedido de outro canal</summary>';extra.before(wrap);wrap.append(extra);
   extra.addEventListener('change',()=>{wrap.querySelector('summary').textContent=extra.querySelector('#external-order').checked?'Pedido externo · revisar dados':'Pedido de outro canal';});
  }
  form.addEventListener('invalid',e=>{const d=e.target.closest('details');if(d)d.open=true;},true);
 }
 const external=form.querySelector('.origin-options');
 if(external)external.hidden=chat;
 update();
};
