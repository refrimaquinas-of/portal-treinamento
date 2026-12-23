'use strict';
// A mesma regra de envio roda no navegador e no serviço do Financeiro.
window.FinanceReview=(()=>{
 let deposit='',draft={},confirmed,active=null,ctx=null,visited=new Set();
 const form=()=>document.querySelector('#request-form');
 const manual=()=>form()?.querySelector('.fin-manual-deposit');
 function init(record,values){
   if(!form()||active!==record.id){active=record.id;deposit='';draft={};confirmed=null;visited.clear()}
   draft={...draft,...values};return draft;
 }
 // O pedido aberto ganhou protocolo: o que já foi preenchido continua na tela.
 function adopt(record){active=record.id;if(ctx)ctx.record=record}
 // Manter a representação canônica do serviço e aceitar a digitação ou colagem em reais.
 // Separador único com três algarismos à direita é ambíguo. Solicitar centavos explícitos.
 function amount(text){
   const original=String(text??'').trim();
   const s=original.replace(/^R\$\s*/i,'');
   if(/^\d{1,13}(?:[,.]\d{1,2})?$/.test(s))return s.replace(',','.');
   if(/^[1-9]\d{0,2}(?:\.\d{3}){1,4},\d{1,2}$/.test(s))return s.replaceAll('.','').replace(',','.');
   return original;
 }
 function read(){
   const f=form(),r=Object.fromEntries(new FormData(f)),m=manual();
   if(r.valor!=null)r.valor=amount(r.valor);
   if(m){
     const data=Object.fromEntries([...m.querySelectorAll('[data-entry]')].map(x=>[x.dataset.entry,x.value]));
     data.valor=amount(data.valor);
     draft.deposito=FinanceSchema.describeDeposit(data);
     r.deposito=deposit?FinanceSchema.describeDeposit(confirmed?.find(d=>d.id===deposit)?.values):draft.deposito;
   }
   return r;
 }
 function store(){
   const v=read();
   if(deposit)delete v.deposito;
   Object.assign(draft,v);
   return {...draft};
 }
 function markup(v,esc,options){
   const d=FinanceSchema.readDeposit(v.deposito);
   return '<fieldset data-field="deposito" class="fin-origin wide"><legend>Depósito a vincular *</legend>'+
     '<label>Confirmação de depósito<select id="deposit-choice"><option value="">Descrever depósito manualmente</option></select></label>'+
     '<div class="fin-manual-deposit" '+(deposit?'hidden':'')+'>'+
     '<label>Data do depósito<input data-entry="data" type="date" value="'+esc(d.data)+'"></label>'+
     '<label>Banco<input data-entry="banco" maxlength="120" value="'+esc(d.banco)+'"></label>'+
     '<label>Valor do depósito<input data-entry="valor" type="text" inputmode="decimal" placeholder="Ex. 1.250,00" value="'+esc(d.valor)+'"></label>'+
     '<label>Loja do depósito<select data-entry="loja">'+options(FinanceSchema.stores,d.loja)+'</select></label></div>'+
     '<span class="hint" data-deposit-state></span></fieldset>';
 }
 function showDeposit(){
   const f=form();if(!f||!manual())return;
   manual().hidden=!!deposit;
   for(const input of manual().querySelectorAll('[data-entry]')){input.disabled=!!deposit;input.required=!deposit}
   f.querySelector('[data-deposit-state]').textContent=deposit?(confirmed?'Confira a loja e o valor antes de enviar.':'Carregando a confirmação…'):'Use uma confirmação existente ou preencha os quatro dados do depósito.';
 }
 async function choices(f){
   const sel=f.querySelector('#deposit-choice');if(!sel)return;
   showDeposit();
   try{
     const list=confirmed??(await ctx.api('finance/requests')).filter(r=>!r.consulta&&r.type==='financeiro-confirmacao-de-deposito'&&['Confirmado','Concluído'].includes(r.status));
     if(f!==form())return;
     confirmed=list;
     for(const row of list){
       const d=row.values;
       sel.add(new Option([d.forma,d.banco,ctx.money(d.valor),d.loja,d.data,row.id.slice(0,12)].filter(Boolean).join(' · '),row.id));
     }
     if(deposit&&!list.some(r=>r.id===deposit))deposit='';
     sel.value=deposit;showDeposit();check();
   }catch{
     if(f===form()){deposit='';showDeposit();f.querySelector('[data-deposit-state]').textContent='Não foi possível consultar as confirmações. Você pode preencher os dados do depósito.';check()}
   }
 }
 function jump(item){
   const f=form();if(!item||!f)return;
   const area=f.querySelector(item.field?'[data-field="'+item.field+'"]':'[data-slot="'+item.slot+'"]');
   if(!area)return;
   visited.add(item.field||item.slot);check();
   const extra=area.closest('details');if(extra)extra.open=true;
   const input=item.slot?area:item.field==='deposito'&&!deposit?area.querySelector('[data-entry]:invalid')||area.querySelector('[data-entry]'):area.querySelector('input,select,textarea');
   area.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
   input?.focus({preventScroll:true});
 }
 function check(){
   const f=form();
   if(!f||!ctx||f!==ctx.f)return;
   const {record,busy,readonly}=ctx;
   const {issues}=FinanceSchema.review(FinanceSchema.get(record.type),read(),record.files,record.data);
   const submit=f.querySelector('.form-footer [type=submit]');
   if(!submit)return;
   submit.disabled=issues.length>0||busy()||readonly();
   const info=f.querySelector('.fin-review');
   const headline=info.querySelector('span'),guide=info.querySelector('button');
   const status=busy()?'Guardando os dados…':!issues.length?'Pronto para enviar':(issues.length===1?'1 ajuste pendente':issues.length+' ajustes pendentes');
   if(headline.textContent!==status)headline.textContent=status;
   info.dataset.complete=String(!issues.length&&!busy());
   guide.hidden=!issues.length||busy();
   const notice=issues[0]?.message||'';
   if(guide.textContent!==notice)guide.textContent=notice;
   guide.onclick=()=>jump(issues[0]);
   for(const el of f.querySelectorAll('[data-field],[data-slot]')){
     const key=el.dataset.field||el.dataset.slot,err=issues.find(x=>x.field===key||x.slot===key);
     const field=el.querySelector('input:not([type=file]),textarea,select')||el;
     let note=el.querySelector('.fin-review-error');
     if(!err||!visited.has(key)){
       if(note){note.remove();field.removeAttribute('aria-invalid');field.removeAttribute('aria-describedby')}
       continue;
     }
     if(!note){
       note=document.createElement('small');note.className='fin-review-error';note.id='fin-review-'+key;el.append(note);
       field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',note.id);
     }
     if(note.textContent!==err.message)note.textContent=err.message;
   }
   return issues;
 }
 function mount(record,api,money,busy,readonly){
   const f=form();ctx={record,f,api,money,busy,readonly};
   const info=document.createElement('div');info.className='fin-review';
   info.innerHTML='<span aria-live="polite"></span><button type="button" title="Ir para o próximo ajuste"></button>';
   f.querySelector('.form-footer').prepend(info);
   f.addEventListener('focusout',e=>{
     const key=e.target.closest('[data-field]')?.dataset.field;
     if(key){visited.add(key);check()}
   });
   const refresh=e=>{
     if(e.target.id==='deposit-choice'){deposit=e.target.value;showDeposit()}
     if(!e.target.matches('input,select,textarea'))return;
     const box=f.querySelector('#form-error');if(box)box.hidden=true;
     const row=e.target.closest('[data-field]');if(row?.querySelector('.field-error')){
       row.querySelector('.field-error').remove();e.target.removeAttribute('aria-invalid');e.target.removeAttribute('aria-describedby');
     }
     check();
   };
   f.addEventListener('input',refresh);f.addEventListener('change',refresh);
   for(const input of f.querySelectorAll('[name=pedido],[name=nfe],[name=refeito],[name=cliente],[name=rca]'))input.inputMode='numeric';
   const phone=f.querySelector('input[name=telefone]');if(phone){phone.type='tel';phone.placeholder='DDD e telefone'}
   for(const value of f.querySelectorAll('[name=valor],[data-entry=valor]')){
     const format=()=>{
       const n=amount(value.value);
       if(/^\d{1,13}(?:\.\d{1,2})?$/.test(n)&&Number(n)>0&&Number(n)<=1e12)
        value.value=Number(n).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});
     };
     value.addEventListener('blur',format);
     format();
   }
   const note=f.querySelector('[name=nfe]');if(note)note.placeholder='De 1 a 9 dígitos';
   const card=f.querySelector('[name=parcelas_bandeira]');if(card)card.placeholder='Ex. 3x Visa';
   const pdf=f.querySelector('[data-slot=nfe_pdf]');
   if(pdf&&FinanceSchema.required({key:'nfe_pdf'},read())){
     const input=pdf.querySelector('input[multiple]');input.accept='application/pdf,.pdf';
     const cam=pdf.querySelector('input[capture]');cam?.closest('label')?.remove();
     const small=pdf.querySelector('small');if(small)small.textContent='Selecione o arquivo PDF da NF-e.';
   }
   check();void choices(f);
 }
 return {init,adopt,read,store,markup,mount,check,jump,get deposit(){return deposit}};
})();
