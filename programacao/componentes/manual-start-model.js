'use strict';
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.ManualStartModel=api;})(typeof window==='object'?window:globalThis,()=>{
 const pilot=d=>!!d&&(['compras','financeiro'].includes(d.department)||(['comercial','estoque','garantia','recebimento','fiscal'].includes(d.department)&&!d.restricted&&!d.directorOnly))&&!d.consultationOnly&&!d.pending&&!!d.steps?.length;
 const ordinary=e=>!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&(e.button===undefined||e.button===0);
 class Submission{
  constructor(io){this.io=io;this.created=null;this.payload=null;this.running=null;}
  submit(payload,items,progress=()=>{}){if(this.running)return this.running;this.running=this.work(payload,items,progress).finally(()=>this.running=null);return this.running;}
  async work(payload,items,progress){
   const signature=JSON.stringify(payload);if(this.created&&this.payload!==signature)throw Error('O rascunho já foi criado. Abra o processo para alterar os dados.');
   if(!this.created){this.created=await this.io.create(payload);this.payload=signature;}
   for(const item of items){if(item.status==='ready')continue;try{item.status='sending';progress(item);const file=item.file||(item.file=await this.io.resolve(item));
     if(!item.job)item.job=await this.io.prepare(this.created.id,file);else item.job=await this.io.progress(item.job.id);
     if(item.job.status!=='ready'){const chunk=item.job.chunkSize;if(!Number.isSafeInteger(chunk)||chunk<1)throw Error('Não foi possível preparar o envio.');const parts=new Set((item.job.parts||[]).map(p=>p.part)),total=Math.ceil(file.size/chunk);for(let n=0;n<total;n++){if(!parts.has(n))await this.io.part(item.job.id,n,file.slice(n*chunk,Math.min(file.size,(n+1)*chunk)));item.percent=Math.round((n+1)/total*100);progress(item);}await this.io.complete(item.job.id);}
     item.status='ready';item.percent=100;item.error='';progress(item);
    }catch(e){item.status='error';item.error=e.message;progress(item);throw e;}}
   return this.created;
  }
 }
 return {pilot,ordinary,Submission};
});
