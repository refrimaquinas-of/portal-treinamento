'use strict';
// A referência do manual permanece íntegra; somente as etapas do setor são executáveis.
const department=d=>d.directorOnly?'diretoria':d.department;
const belongs=(d,s)=>(s.department||d.department)===department(d);
function localDefinition(d){
 if(d.executionMode==='department')return d;
 const owner=department(d),steps=[],references=[];
 d.steps.forEach((s,i)=>{const item={...s,sourceIndex:i};(belongs(d,s)?steps:references).push(item);});
 return {...d,department:owner,sourceDepartment:d.department,executionMode:'department',steps,references,consultationOnly:!steps.length};
}
function needsReview(r){const d=JSON.parse(r.definition);return ['draft','active'].includes(r.status)&&d.executionMode!=='department'&&d.steps.some(s=>!belongs(d,s));}
module.exports={department,localDefinition,needsReview};
