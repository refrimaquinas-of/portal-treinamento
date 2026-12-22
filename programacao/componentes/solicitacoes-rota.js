'use strict';
// Carregado antes dos demais scripts: guarda o endereço de pedidos ao Marketing
// (#pedir, #acompanhar/..., #marketing-pedidos) antes que a prévia redirecione para #login.

// Modo "somente Marketing": o endereço abre direto nas solicitações ao Marketing
// e as demais áreas do painel ficam fora do ar. Para voltar ao painel completo, trocar para false.
window.PORTAL_SOMENTE_MARKETING=false;

window.__smkRotaInicial=/^#(pedir|acompanhar|marketing-pedidos)(\/|$)/.test(location.hash)
 ?location.hash:(window.PORTAL_SOMENTE_MARKETING?'#pedir':'');
