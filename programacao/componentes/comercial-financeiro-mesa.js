'use strict';
(() => {
  const mode=new URLSearchParams(location.search).get('mesa');
  if(mode!=='cartao'&&mode!=='vendas')return;
  document.body.classList.add('cm-finance');
  const root=document.getElementById('finance-app');
  function attachmentShortcut(){
    const form=root.querySelector('#request-form');
    const first=form?.querySelector('[data-slot]');
    if(!first||form.querySelector('[data-cm-attachments]'))return;
    const jump=document.createElement('button');jump.type='button';jump.className='btn cm-attachments';
    jump.dataset.cmAttachments='';jump.textContent='Ir para anexos';
    jump.onclick=()=>{const slot=form.querySelector('[data-slot]');if(slot){slot.scrollIntoView({block:'center'});slot.focus({preventScroll:true});}};
    form.prepend(jump);
  }
  new MutationObserver(attachmentShortcut).observe(root,{subtree:true,childList:true});
  attachmentShortcut();
  if(mode!=='cartao')return;
  const nav=document.createElement('nav');
  nav.className='cm-finance-links';nav.setAttribute('aria-label','Link de cartão e documentos');
  for(const [label,hash] of [
    ['Pedidos de link','processo/link-cartao/comercial'],
    ['Autorização do titular','novo/fin-autorizacao-faturamento-cartao-link'],
    ['Autorização de uso de CNPJ','novo/fin-autorizacao-uso-cnpj'],
    ['Consultar autorizações','processo/autorizacoes-faturamento/comercial']
  ]){
    const link=document.createElement('a');link.textContent=label;link.href='#'+hash;nav.append(link);
  }
  document.querySelector('#finance-app').before(nav);
  function update(){
    nav.hidden=!location.hash.startsWith('#processo/');
    for(const link of nav.children){if(link.hash===location.hash)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');}
  }
  addEventListener('hashchange',update);update();
})();

// Complementos permanecem no próprio formulário e participam do rascunho.
(() => {
 const root=document.querySelector('#finance-app');
 if(!root)return;
 function organize(){
  const form=root.querySelector('#request-form');
  if(!form||form.dataset.complements)return;
  form.dataset.complements='1';
  const rows=[...form.querySelectorAll('.grid > label[data-field]')].filter(row=>{
   if(!['banco','refeito','observacoes'].includes(row.dataset.field))return false;
   return row.querySelector('input,textarea')&&!row.querySelector('[required],[readonly]');
  });
  if(!rows.length)return;
  const panel=document.createElement('details'),title=document.createElement('summary'),grid=document.createElement('div');
  panel.className='finance-additional';grid.className='grid';
  const label=rows.length===1?({banco:'Informar banco',observacoes:'Observações',refeito:'Pedido refeito'}[rows[0].dataset.field]):'Pedido refeito e observações';
  const update=()=>{
   const used=rows.filter(row=>row.querySelector('input,textarea').value.trim()).length;
   title.textContent=label+(used?' · '+used+' de '+rows.length:' (opcional)');
   return used;
  };
  rows[0].parentElement.after(panel);panel.append(title,grid);grid.append(...rows);
  panel.open=!!update();panel.addEventListener('input',update);
  panel.addEventListener('invalid',()=>{panel.open=true},true);
 }
 new MutationObserver(organize).observe(root,{childList:true});organize();
})();
