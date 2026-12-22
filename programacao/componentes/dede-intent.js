'use strict';
(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.DedeIntent=factory();})(typeof window!=='undefined'?window:globalThis,()=>{
 const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const nouns=/\b(arquivos?|materiais?|catalogos?|imagens?|fotos?|pdfs?|prints?|documentos?|videos?|artes?|banner)\b/;
 const howTo=/\bcomo (posso |eu |faco para )?(buscar|procurar|encontrar|localizar|baixar)\b/;
 function conversation(value){const text=normalize(value);
  if(/\b(nao quero|nao preciso|pare de|parar de|sair da busca|voltar a conversa|quero conversar|quero falar com|so conversar|cancele a busca)\b/.test(text))return true;
  if(/\.(pdf|png|jpe?g|webp|gif|docx?|xlsx?|pptx?|zip|mp4|csv)\b|\b(file|mkt|fin)-[a-z0-9-]+\b/.test(text))return false;
  if(howTo.test(text))return true;
  if(fileIntent(text))return false;
  if(/^(oi|ola|opa|bom dia|boa tarde|boa noite|obrigad[oa]|valeu|cancelar|cancele|nao|deixa|analise|analisar|explique|explicar|como|qual|quais|o que|quem|porque|por que|voce|me ajude|me ajuda|ajude|ajuda|opine)\b/.test(text))return true;
  return /^(preciso|quero|gostaria|pode|poderia|consegue)\b/.test(text)&&!nouns.test(text);
 }
 function fileIntent(value){const text=normalize(value);return !howTo.test(text)&&/\b(busque|buscar|busca|procure|procurar|procura|encontre|encontrar|localize|localizar|traga|envie|envia|mande|manda|mostre|baixar)\b/.test(text)&&nouns.test(text);}
 return {conversation,fileIntent};
});
