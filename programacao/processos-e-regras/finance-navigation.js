'use strict';
(function(root){
 const topics=[
  {key:'todos',label:'Todos os pedidos',types:[]},
  {key:'autorizacoes-faturamento',label:'Autorizações de faturamento',types:['fin-autorizacao-faturamento-cartao-link','fin-autorizacao-uso-cnpj'],help:'Selecione autorização por cartão via link ou uso de CNPJ. Envie a autorização assinada e acompanhe a conferência do Financeiro no mesmo pedido.'},
  {key:'cadastro',label:'Cadastro',types:['financeiro-solicitacao-de-cadastro']},
  {key:'liberacao-boleto',label:'Liberação no boleto',types:['fin-boleto-liberacao']},
  {key:'depositos',label:'Depósito / PIX e vinculação',types:['financeiro-confirmacao-de-deposito','financeiro-vinculacao-de-deposito'],help:'Solicite a confirmação de um depósito ou PIX, ou a vinculação do depósito a um pedido. Escolha o atendimento ao abrir uma nova solicitação.'},
  {key:'segunda-via',label:'2ª via de boletos',types:['financeiro-boleto-atualizado']},
  {key:'link-cartao',label:'Link de cartão',types:['financeiro-geracao-de-link-de-pagamento-por-cartao']},
  {key:'cancelamentos',label:'Cancelamentos',types:['financeiro-cancelamento-de-pedido']},
  {key:'premiacao',label:'Premiação',types:['financeiro-valor-para-pagamento-de-premiacao']},
  {key:'sem-tef',label:'Cartão sem TEF',types:['financeiro-venda-no-cartao-sem-tef']},
  {key:'descontos',label:'Descontos',types:['financeiro-aplicacao-de-desconto'],pending:true}
 ];
 const stages=[['todos','Todas as etapas'],['rascunhos','Rascunhos'],['recebidos','Recebidas'],['analise','Em análise'],['pendencias','Pendências'],['respostas','Respondidas'],['concluidos','Concluídas']];
 const stage=status=>status==='Rascunho'?'rascunhos':status==='Enviado'?'recebidos':['Pendente','Não localizado'].includes(status)?'pendencias':['Concluído','Recusado','Recebimento confirmado','Cancelamento efetuado'].includes(status)?'concluidos':['Em análise','Comprovante enviado'].includes(status)?'analise':'respostas';
 const get=key=>topics.find(t=>t.key===(key==='vinculacao'?'depositos':key))||topics[0];
 const forArea=area=>area==='estoque'?topics.filter(t=>t.key==='cancelamentos'):topics;
 const forType=type=>topics.find(t=>t.types.includes(type))||topics[0];
 const match=(row,topic,selectedStage='todos')=>(!get(topic).types.length||get(topic).types.includes(row.type))&&(selectedStage==='todos'||stage(row.status)===selectedStage);
 const route=hash=>{const parts=hash.replace(/^#/,'').split('/'),area=parts[0];let topic=area==='comercial'?parts[2]:parts[1];if(area==='estoque')topic='cancelamentos';return {area,topic:get(topic).key};};
 const href=(area,topic)=>'#'+(area==='comercial'?'comercial/financeiro/':area+'/')+topic;
 const api={topics,stages,stage,get,forArea,forType,match,route,href};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.FinanceNavigation=api;
})(globalThis);
