'use strict';
// Prazos do atendimento do Marketing (definidos em 24/09/2026).
// Contagem em dias úteis (segunda a sexta, sem os feriados do Calendário), a partir do dia do envio.
const SLA={arte_padrao:3,arte_interna:3,banner:7,impresso:7,campanha:7,video:7};
// Avisos e aprovação por prazo, em dias úteis desde a entrada na etapa (marketing-prazos-etapa.cjs).
// aprovacao: avisar quem pediu, avisar a liderança do setor e aprovar sozinho. parado: aviso único por entrada.
// hora: os avisos do dia saem a partir dela. aprovarSozinho:false mantém os avisos e desliga só a aprovação.
const ETAPAS={aprovacao:{avisar:2,lideranca:5,aprovar:7},parado:{ajustes_solicitados:3,aguardando_informacoes:3},hora:8,aprovarSozinho:true};
const OTHER_LEADER='Diretoria / não se aplica';
// feriados: Set de datas AAAA-MM-DD da loja (MarketingCalendar.feriados).
const SEM_FERIADO=new Set();
function isBusinessDay(d,feriados=SEM_FERIADO){const w=d.getUTCDay();return w!==0&&w!==6&&!feriados.has(d.toISOString().slice(0,10));}
function diaAntes(day){const d=new Date(day+'T12:00:00Z');d.setUTCDate(d.getUTCDate()-1);return d;}
function businessDaysBefore(day,n,feriados=SEM_FERIADO){const d=new Date(day+'T12:00:00Z');for(let i=0;i<n;){d.setUTCDate(d.getUTCDate()-1);if(isBusinessDay(d,feriados))i++;}return d.toISOString().slice(0,10);}
// Última entrega possível antes da data ligada, nunca antes de hoje.
function limiteAntes(evento,today,feriados=SEM_FERIADO){const util=businessDaysBefore(evento,1,feriados),vespera=diaAntes(evento).toISOString().slice(0,10);return util>=today?util:vespera>=today?vespera:today;}
// Arte com dia para publicar: entrega até esse dia, no último dia útil possível e nunca antes de hoje.
function limiteAte(dia,today,feriados=SEM_FERIADO){const d=new Date(dia+'T12:00:00Z');while(!isBusinessDay(d,feriados)&&d.toISOString().slice(0,10)>today)d.setUTCDate(d.getUTCDate()-1);const v=d.toISOString().slice(0,10);return v>=today?v:today;}
function addBusinessDays(day,n,feriados=SEM_FERIADO){if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isInteger(n)||n<0)throw new TypeError('Data ou quantidade de dias inválida.');const d=new Date(day+'T12:00:00Z');let added=0;while(added<n){d.setUTCDate(d.getUTCDate()+1);if(isBusinessDay(d,feriados))added++;}return d.toISOString().slice(0,10);}
// Normal: prazo pelo tipo. Urgente: o Marketing confirma a data (o solicitante pode sugerir uma).
// Tipos sem prazo padrão (outro, a definir): o Marketing define ao receber.
// evento: dia da data do Calendário ligada ao pedido. A entrega fica antes dela.
function deadlineFor(material,priority,today,suggested=null,{feriados=SEM_FERIADO,evento=null,publicar=null}={}){
 if(priority==='urgente')return {desired:suggested||publicar||null,rule:'urgente'};
 const n=SLA[material];if(!n)return {desired:null,rule:'a_definir'};
 const desired=addBusinessDays(today,n,feriados);
 if(evento&&evento>=today&&desired>=evento)return {desired:limiteAntes(evento,today,feriados),rule:'antes_da_data'};
 if(publicar&&publicar>=today&&desired>publicar)return {desired:limiteAte(publicar,today,feriados),rule:'antes_da_data'};
 return {desired,rule:n+'_dias_uteis'};
}
function leaderOptions(){return [...require('./leadership-roster.json').map(p=>({name:p.name,department:p.department,branch:p.branch||null})),{name:OTHER_LEADER,department:null,branch:null}];}
function validLeader(name){return typeof name==='string'&&leaderOptions().some(p=>p.name===name);}
module.exports={SLA,ETAPAS,OTHER_LEADER,addBusinessDays,businessDaysBefore,deadlineFor,leaderOptions,validLeader};
