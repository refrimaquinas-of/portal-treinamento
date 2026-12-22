'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ChecklistProgress=api;})(typeof globalThis==='object'?globalThis:this,()=>{
 const ranks={'Não conforme':0,'Parcial':1,'Conforme':2};
 function areas(row){let offset=0;return (row?.data?.catalog?.categories||[]).map(c=>{const items=c.items.map((name,i)=>({name,status:row.data.answers?.[offset+i]?.status||''}));offset+=c.items.length;return {name:c.name,items};});}
 function summarize(rows,branch){
  const done=rows.filter(a=>a.branch===branch&&a.status==='Concluída').sort((a,b)=>String(b.data.date+' '+b.data.time).localeCompare(String(a.data.date+' '+a.data.time))||String(b.data.completedAt||'').localeCompare(String(a.data.completedAt||''))||String(a.id).localeCompare(String(b.id)));
  const latest=done[0],previous=done[1],old=areas(previous);
  return {latest,previous,completed:done.length,areas:areas(latest).map(c=>{
   const applicable=c.items.filter(i=>Object.hasOwn(ranks,i.status)),counts=Object.fromEntries(['Conforme','Parcial','Não conforme','N/A'].map(s=>[s,c.items.filter(i=>i.status===s).length]));
   const p=old.find(x=>x.name===c.name),comparable=!!p&&p.items.length===c.items.length&&c.items.every((x,i)=>x.name===p.items[i].name);
   const pairs=comparable?c.items.map((x,i)=>[x.status,p.items[i].status]).filter(([a,b])=>Object.hasOwn(ranks,a)&&Object.hasOwn(ranks,b)):[];
   const improved=pairs.filter(([a,b])=>ranks[a]>ranks[b]).length,worsened=pairs.filter(([a,b])=>ranks[a]<ranks[b]).length;
   let label='Precisa ajustar',tone='orange';
   if(!applicable.length){label='Não se aplica';tone='neutral';}
   else if(counts.Conforme===applicable.length){label='Está ótimo';tone='green';}
   else if(improved&&!worsened){label='Melhorou';tone='blue';}
   const trend=!pairs.length?'Sem comparação equivalente':improved&&worsened?'Avanços e pontos que pioraram':worsened?'Há pontos que pioraram':improved?'Avanço desde a avaliação anterior':'Sem mudança nos itens comparáveis';
   return {name:c.name,counts,label,tone,trend,improved,worsened,comparable:pairs.length,applicable:applicable.length};
  })};
 }
 return {summarize};
});
