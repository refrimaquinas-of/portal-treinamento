'use strict';
(function(root){
 const countValue=value=>{const n=Number(value);return Number.isFinite(n)?Math.max(0,Math.floor(n)):0;};
 const formatCount=value=>{const n=countValue(value);return n>99?'99+':String(n);};
 const counter=(value,keepZero=false)=>{const n=countValue(value);return '<span class="count" data-count-value="'+n+'"'+(!n&&!keepZero?' hidden':'')+(keepZero?' data-count-keep-zero':'')+' aria-label="'+n+'">'+formatCount(n)+'</span>';};
 const controls=Object.freeze({formatCount,counter});
 if(typeof module==='object'&&module.exports)module.exports=controls;
 if(root)root.PortalControls=controls;
})(typeof window==='undefined'?null:window);

// Texto da interface. Não altera valores de campos, nomes de procedimentos ou registros.
if(typeof window!=='undefined')window.PortalCopy=Object.freeze({
 count(value,single,many){const n=Number(value);return n+' '+(n===1?single:many);},
 found(value,single,many){const n=Number(value);return n===0?'Nenhum registro encontrado.':n+' '+(n===1?single+' encontrado':many+' encontrados');},
 date(value,withTime=true,now=new Date()){
  if(!value)return 'Data não informada';const d=new Date(/^\d{4}-\d{2}-\d{2}$/.test(value)?value+'T12:00:00Z':value);if(!Number.isFinite(d.getTime()))return 'Data não informada';
  const zone='America/Sao_Paulo',day=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'}),dayKey=value=>{const p=Object.fromEntries(day.formatToParts(value).map(x=>[x.type,x.value]));return p.year+'-'+p.month+'-'+p.day;},today=dayKey(now),previous=dayKey(new Date(now.getTime()-86400000)),key=dayKey(d),label=key===today?'hoje':key===previous?'ontem':new Intl.DateTimeFormat('pt-BR',{timeZone:zone,day:'2-digit',month:'2-digit',...(key.slice(0,4)!==today.slice(0,4)?{year:'numeric'}:{})}).format(d);
  return label+(withTime?', '+new Intl.DateTimeFormat('pt-BR',{timeZone:zone,hour:'2-digit',minute:'2-digit'}).format(d):'');
 }
});
