'use strict';
(function(root){
 const ensure=s=>(s.logistics??={jobs:[],events:[]});
 const required=(v,label,max=200)=>{if(typeof v!=='string'||!v.trim()||v.trim().length>max)throw Error('Informe '+label+' (até '+max+' caracteres).');return v.trim()};
 const manager=a=>a?.id==='danilo'||a?.id==='lider_logistica';
 const allowed=(j,a)=>manager(a)||j.driver===a?.id;
 const qty=v=>{if(v===''||v===null||!Number.isFinite(Number(v))||Number(v)<0)throw Error('Quantidade inválida.');return Math.round(Number(v)*1000)/1000};
 const status=j=>j.items.every(i=>i.delivered===i.quantity)?'Entregue':j.items.some(i=>i.delivered>0)?'Parcial':j.started?'Em rota':'Planejada';
 function create(s,p,a,id,at){
  if(!manager(a))throw Error('Somente a gestão de Logística pode programar entregas.');const o=ensure(s);
  if(o.jobs.some(j=>j.id===id))return o.jobs.find(j=>j.id===id);
  if(!['motorista_demo','motorista_2_demo'].includes(p.driver))throw Error('Selecione o motorista.');
  if(!/^\d{4}-\d{2}-\d{2}$/.test(p.date)||!Number.isFinite(Date.parse(p.date)))throw Error('Informe a previsão.');
  if(!Array.isArray(p.items)||!p.items.length||p.items.length>50)throw Error('Inclua de 1 a 50 produtos.');
  const seen=new Set(),items=p.items.map((i,n)=>{const code=required(i.code,'o código',50);if(seen.has(code))throw Error('Código duplicado na entrega.');seen.add(code);const quantity=qty(i.quantity);if(quantity<=0)throw Error('A quantidade deve ser maior que zero.');return {id:String(n),code,name:required(i.name,'o produto'),quantity,delivered:0}});
  const j={id,order:required(p.order,'o pedido',80),client:required(p.client,'o destinatário'),region:required(p.region,'a região',80),city:required(p.city,'a cidade',100),address:required(p.address,'o endereço',300),vehicle:required(p.vehicle,'o veículo',80),driver:p.driver,date:p.date,items,createdAt:at,createdBy:a.id,started:false};
  o.jobs.push(j);o.events.push({id:id+'-created',job:id,type:'Programada',actor:a.id,actorName:a.name,at,region:j.region,items:[]});return j;
 }
 function record(s,p,a,id,at){
  const o=ensure(s),j=o.jobs.find(j=>j.id===p.job);if(!j||!allowed(j,a))throw Error('Entrega indisponível para este perfil.');
  const prior=o.events.find(e=>e.id===id);if(prior){if(prior.job!==p.job||prior.actor!==a.id||prior.request!==JSON.stringify(p))throw Error('Identificador já utilizado.');return prior;}
  if(status(j)==='Entregue')throw Error('Entrega já concluída. O histórico permanece preservado.');
  if(!['Saída','Entrega','Ocorrência'].includes(p.type))throw Error('Tipo de registro inválido.');
  let changes=[];const note=String(p.note||'').trim();if(note.length>1000)throw Error('Use até 1000 caracteres na observação.');
  if(p.type==='Saída'&&j.started)throw Error('Saída já registrada.');
  if(p.type==='Ocorrência')required(note,'a ocorrência',1000);
  if(p.type==='Entrega'){
   required(p.receiver,'quem recebeu',120);
   if(!Array.isArray(p.items)||p.items.length!==j.items.length)throw Error('Confira todos os itens.');
   const seen=new Set();changes=p.items.map(i=>{if(seen.has(i.id))throw Error('Item repetido.');seen.add(i.id);const item=j.items.find(x=>x.id===i.id);if(!item)throw Error('Item inválido.');const amount=qty(i.quantity);if(amount>Math.round((item.quantity-item.delivered)*1000)/1000)throw Error('Quantidade maior que o pendente de '+item.name+'.');return {id:item.id,code:item.code,name:item.name,quantity:amount}});
   if(!changes.some(i=>i.quantity>0))throw Error('Informe pelo menos uma quantidade entregue.');
  }
  const e={id,job:j.id,type:p.type,actor:a.id,actorName:a.name,at,region:j.region,city:j.city,receiver:p.type==='Entrega'?p.receiver.trim():'',note,items:changes,request:JSON.stringify(p)};
  if(p.type==='Saída'||p.type==='Entrega')j.started=true;
  for(const c of changes){const item=j.items.find(i=>i.id===c.id);item.delivered=Math.round((item.delivered+c.quantity)*1000)/1000;}
  o.events.push(e);return e;
 }
 const api={ensure,manager,allowed,status,create,record};if(typeof module!=='undefined')module.exports=api;root.RefriLogistics=api;
})(typeof window==='undefined'?globalThis:window);
