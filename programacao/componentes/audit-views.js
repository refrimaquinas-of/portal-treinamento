'use strict';
(function(root){
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const eye='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
 function render(views,expanded=false){
  if(!views)return '';
  const label=views.viewed+' de '+views.total+(views.viewed===1?' visualizou':' visualizaram');
  return '<details class="mc-view-receipt"'+(expanded?' open':'')+'><summary>'+eye+'<span>'+esc(label)+'</span></summary><ul>'+views.people.map(p=>'<li><span><strong>'+esc(p.name)+'</strong><small>'+(p.viewedAt?'Visualizou em <time datetime="'+esc(p.viewedAt)+'">'+esc(new Date(p.viewedAt).toLocaleString('pt-BR'))+'</time>':p.pending?'Ainda não visualizou · acesso pendente':'Ainda não visualizou')+'</small></span><span class="mc-view-state'+(p.viewedAt?' is-viewed':'')+'">'+(p.viewedAt?'Visto':'Pendente')+'</span></li>').join('')+'</ul><p>Abertura do checklist. Não substitui a confirmação de ciência. Visualizações registradas a partir de 27/10/2026.</p></details>';
 }
 const api={render};if(typeof module==='object'&&module.exports)module.exports=api;else root.AuditViewsUI=api;
})(typeof window==='object'?window:globalThis);
