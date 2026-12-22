'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.LibraryPeriods=api;})(typeof globalThis!=='undefined'?globalThis:this,()=>{
 const months=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
 const calendar=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit'});
 const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
 function period(value){if(!value)return null;const date=new Date(value);if(!Number.isFinite(date.getTime()))return null;const parts=Object.fromEntries(calendar.formatToParts(date).map(p=>[p.type,p.value])),month=Number(parts.month);return {year:parts.year,month,label:months[month-1],uploadedAt:String(value)};}
 function forFile(file){return file.libraryPeriod||period(file.created);}
 function calendarFolder(folder){return !!folder&&(months.some(m=>normalize(m)===normalize(folder.name))||/^\d{4}$/.test(String(folder.name).trim()));}
 function scopedFiles(id,folders,files){const ids=new Set([id]);let previous=-1;while(previous!==ids.size){previous=ids.size;for(const folder of folders)if(ids.has(folder.parent)&&calendarFolder(folder))ids.add(folder.id);}return files.filter(f=>ids.has(f.folder));}
 function years(files,now=new Date()){return [...new Set([period(now)?.year,...files.map(f=>forFile(f)?.year)].filter(Boolean))].sort((a,b)=>Number(b)-Number(a));}
 function filter(files,year,month){return files.filter(f=>{const p=forFile(f);return p&&(!year||p.year===String(year))&&(!month||p.month===Number(month));});}
 return {months,period,forFile,calendarFolder,scopedFiles,years,filter};
});
