'use strict';
// Local operational model. All writes are applied to a clone before persistence.
// No ERP, balances, branches or business rules are seeded here.
(function(root){
 const blank=()=>({positions:[],movements:[],counts:[],invoices:[],divergences:[],clients:[],sales:[],decisions:[]});
 const ensure=s=>(s.operations??=blank());
 const required=(v,label)=>{if(typeof v!=='string'||!v.trim())throw Error('Informe '+label+'.');return v.trim()};
 const number=(v,label)=>{if(v===''||v===null||v===undefined||!Number.isFinite(Number(v))||Number(v)<0)throw Error('Informe '+label+' válido.');return Number(v)};
 const stamp=v=>{if(!v||!Number.isFinite(Date.parse(v)))throw Error('Informe a data do saldo.');return new Date(v).toISOString()};
 const key=(code,branch)=>JSON.stringify([String(code).trim().toLocaleLowerCase('pt-BR'),String(branch).trim().toLocaleLowerCase('pt-BR')]);
 const position=(s,code,branch)=>ensure(s).positions.find(p=>key(p.code,p.branch)===key(code,branch));
 const who=a=>required(a,'responsável');
 function setPosition(s,input,actor,at,id,origin='Lançamento manual'){
  const o=ensure(s),code=required(input.code,'o código interno como texto'),branch=required(input.branch,'a filial'),name=required(input.name,'o produto'),total=number(input.total,'o total'),reserved=number(input.reserved,'a quantidade reservada'),asOf=stamp(input.asOf);
  if(reserved>total)throw Error('A reserva não pode superar o total.');
  const current=position(s,code,branch),before=current?.total??null;
  if(current)throw Error('Já existe saldo para este produto e filial. Ajustes aguardam definição de autorização; use Movimentações para entradas, saídas ou transferências.');
  const row={code,branch,name,total,reserved,asOf,source:origin};
  if(current)Object.assign(current,row);else o.positions.push(row);
  o.movements.push({id,type:'ajuste',code,branch,quantity:before===null?null:total-before,before,total,at,actor:who(actor),origin});return row;
 }
 function move(s,input,actor,at,id){
  const o=ensure(s),p=position(s,input.code,input.branch);if(!p)throw Error('Cadastre primeiro o saldo inicial do produto nesta filial.');
  const amount=number(input.quantity,'a quantidade');if(amount<=0)throw Error('A quantidade deve ser maior que zero.');
  const kind=input.type;if(!['entrada','saída','transferência'].includes(kind))throw Error('Tipo de movimentação inválido. Ajustes dependem da definição de autorização.');
  if(kind!=='entrada'&&amount>p.total-p.reserved)throw Error('Quantidade maior que o saldo disponível.');
  const target=kind==='transferência'?position(s,p.code,input.targetBranch):null;
  if(kind==='transferência'&&(!target||target===p))throw Error('Escolha outra filial com saldo inicial cadastrado.');
  p.total+=kind==='entrada'?amount:-amount;p.asOf=at;p.source='Movimentação manual';
  if(target){target.total+=amount;target.asOf=at;target.source='Transferência';}
  o.movements.push({id,type:kind,code:p.code,branch:p.branch,targetBranch:target?.branch||'',quantity:amount,total:p.total,at,actor:who(actor),origin:required(input.origin,'a origem do lançamento')});
 }
 const arrivals=s=>(s.purchases||[]).filter(p=>p.kind==='estoque').flatMap(p=>p.items.map((item,index)=>({p,item,index,received:item.received??(p.items.length===1?p.received:null)})));
 function receive(s,input,actor,at,id){
  const row=arrivals(s).find(r=>r.p.id===input.purchase&&r.index===Number(input.index));if(!row)throw Error('Item não encontrado.');
  const {p,item}=row,qty=number(input.quantity,'a quantidade recebida');
  if(row.received===null||row.received===undefined)throw Error('A quantidade já recebida precisa ser conferida antes deste lançamento.');
  if(qty<=0||qty>item.qty-row.received)throw Error('Informe a quantidade desta entrega, limitada ao pendente. Registre sobras em Divergências.');
  if(!item.internalCode)throw Error('Peça a Compras o cadastro do código interno fornecido.');
  const stock=position(s,item.internalCode,input.branch);if(!stock)throw Error('Cadastre primeiro o saldo inicial do produto nesta filial no Estoque.');
  item.received=row.received+qty;p.received=p.items.reduce((n,i)=>n+(i.received??0),0);
  p.status=p.items.every(i=>i.received===i.qty)?'Recebido':'Recebimento parcial';
  stock.total+=qty;stock.asOf=at;stock.source='Conferência '+p.id;
  ensure(s).movements.push({id,type:'entrada',code:item.internalCode,branch:stock.branch,quantity:qty,total:stock.total,at,actor:who(actor),origin:p.id});
  p.history.push(`${at} · ${actor}: ${qty} unidades recebidas em ${stock.branch}.`);return {received:item.received,pending:item.qty-item.received};
 }
 function invoice(s,input,actor,at,id){
  const o=ensure(s),p=s.purchases.find(p=>p.id===input.purchase);if(!p)throw Error('Vincule um pedido existente.');
  const nf=required(input.number,'o número da NF'),issued=stamp(input.date),value=number(input.value,'o valor da NF');
  if(o.invoices.some(n=>n.number===nf&&n.supplier===p.supplier))throw Error('Essa nota já foi registrada para o fornecedor.');
  const row={id,number:nf,supplier:p.supplier,date:issued,value,purchase:p.id,actor:who(actor),at};o.invoices.push(row);return row;
 }
 function divergence(s,input,actor,at,id){
  const p=s.purchases.find(p=>p.id===input.purchase);if(!p)throw Error('Vincule um pedido existente.');
  if(!['falta','sobra','avaria','produto trocado'].includes(input.kind))throw Error('Tipo de divergência inválido.');
  ensure(s).divergences.push({id,purchase:p.id,supplier:p.supplier,kind:input.kind,text:required(input.text,'a descrição'),actor:who(actor),at,closed:false});
 }
 function count(s,input,actor,at,id){
  const p=position(s,input.code,input.branch);if(!p)throw Error('Produto/filial sem saldo cadastrado.');
  const counted=input.counted===''?null:number(input.counted,'a contagem');
  ensure(s).counts.push({id,code:p.code,branch:p.branch,date:stamp(input.date),counted,expected:p.total,difference:counted===null?null:counted-p.total,actor:who(actor),at});
 }
 function parseImport(source){
  let rows;try{rows=JSON.parse(source)}catch{throw Error('Use um arquivo JSON válido com uma lista de saldos.');}
  if(!Array.isArray(rows)||!rows.length||rows.length>2000)throw Error('O arquivo deve conter entre 1 e 2000 saldos.');
  const seen=new Set();for(const r of rows){if(!r||typeof r!=='object'||typeof r.code!=='string')throw Error('Todo código deve ser texto, entre aspas, para preservar zeros.');const k=key(r.code,r.branch);if(seen.has(k))throw Error('Produto/filial repetido no arquivo.');seen.add(k)}return rows;
 }
 const api={blank,ensure,position,setPosition,move,arrivals,receive,invoice,divergence,count,parseImport};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.RefriOperations=api;
})(globalThis);
