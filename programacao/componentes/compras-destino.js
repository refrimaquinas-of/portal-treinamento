'use strict';
(() => {
  function openPurchase() {
    const agenda=location.hash.match(/^#case\/PDT-([0-9a-f-]{36})$/i);
    if(agenda){location.replace('/planejamento-pessoal.html?'+new URLSearchParams({id:agenda[1]}));return;}
    const entrada=location.hash.match(/^#case\/(ENT-[0-9a-f-]{36})$/i);
    if(entrada){location.replace('/entrada-estoque.html?'+new URLSearchParams({id:entrada[1]}));return;}
    const dispatch=location.hash.match(/^#case\/(EXP-[0-9a-f-]{36})$/i);
    if(dispatch){location.replace('/expedicao-pedidos.html?'+new URLSearchParams({id:dispatch[1]}));return;}
    const survey=location.hash.match(/^#case\/PSV-([0-9a-f-]{36})$/i);
    if(survey){location.replace('/comercial-satisfacao.html?id='+encodeURIComponent(survey[1]));return;}
    const trip=location.hash.match(/^#case\/(VG-[0-9a-f-]{36})$/i);
    if(trip){location.replace('/viagens.html#'+trip[1]);return;}
    const contract=location.hash.match(/^#case\/(CT-[0-9a-f-]{36})$/i);
    if(contract){location.replace('/contratos-fornecedores.html#'+contract[1]);return;}
    const crm=location.hash.match(/^#case\/CRM-([a-z]+)-([a-f0-9-]{36})$/i);
    if(crm){location.replace('/comercial-acompanhamento.html?'+new URLSearchParams({area:'retornos',branch:crm[1],quote:crm[2]}));return;}
    const target=location.hash.match(/^#case\/(RC-[0-9a-f-]{36})$/i);
    if(target)location.replace('/compras-requisicoes.html?'+new URLSearchParams({pedido:target[1]}));
  }
  openPurchase();
  addEventListener('hashchange',openPurchase);
})();
