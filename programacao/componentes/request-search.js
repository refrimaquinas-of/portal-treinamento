'use strict';
// The caller supplies only requests already authorized by the server.
(function(root){
 const normalize=value=>String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').trim();
 function matches(request,query,departments={},extra=[]){
  const terms=normalize(query).split(/\s+/).filter(Boolean);
  const author=normalize([request.author_name,request.external_requester].filter(Boolean).join(' ')).split(/[^a-z0-9]+/).filter(Boolean);
  const content=normalize([request.title,request.id,request.description,request.branch,...(request.lojas||[]),departments[request.source_department]||request.source_department,...extra].join(' '));
  // Match complete name parts, so Cora does not accidentally select Davi.
  return terms.every(term=>content.includes(term)||author.includes(term));
 }
 const api={matches,normalize};if(typeof module==='object'&&module.exports)module.exports=api;else root.RequestSearch=api;
})(globalThis);
