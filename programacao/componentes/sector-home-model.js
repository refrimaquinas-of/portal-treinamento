'use strict';
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.SectorHome=api;})(typeof window==='object'?window:globalThis,()=>{
 const canonical=d=>d==='logistica'?'estoque':d==='entrada'?'recebimento':d;
 function inbox(data,user,department){
  if(canonical(user.department)!==canonical(department))return [];
  const finished=new Set(['aprovada','finalizada','cancelada','rejeitada','Encerrada','Cancelada','Rejeitada','Concluído']);
  const incoming=(data.requests||[]).filter(r=>r.target_department===department&&!finished.has(r.status));
  const mine=(data.myDay||[]).filter(r=>r.author===user.id&&!finished.has(r.status));
  return [...new Map([...incoming,...mine].map(r=>[r.id,r])).values()];
 }
 return {canonical,inbox};
});
