'use strict';
function attentionBadge(record){
 if(!record)return '';
 const label=({'Alta':'Prioridade alta','Urgente':'Urgente','Crítica':'Atenção crítica'})[record.priority]||(record.urgency?'Urgência solicitada':'');
 return label?'<span class="attention-badge"><span aria-hidden="true">!</span> '+label+'</span>':'';
}
