'use strict';
/* Portal 3.0 · (1) listas longas de marcação (pessoas, lojas, setores) viram um seletor compacto.
   As caixas originais continuam no formulário, com os mesmos nomes e valores: só mudam de lugar dentro do grupo.
   Mostra os escolhidos como etiquetas; "Escolher" abre a lista com busca, "Marcar visíveis" e "Limpar".
   (2) Campos de arquivo viram uma área única: clicar, arrastar ou colar (Ctrl+V); no celular, botão "Tirar foto".
   O campo original continua o mesmo: recebe os arquivos e dispara 'change', como se a pessoa tivesse escolhido. */
(()=>{
 if(window.P3Pick)return;
 const MIN=6;
 const norm=v=>String(v||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const visible=e=>!!e.getClientRects().length;
 const skip='table,.ui-table,#dede-guide,.dede-chat,.p3-pick-list,[data-p3-pick-off]';

 function textOf(label){return [...label.childNodes].filter(n=>n.nodeType===3||(n.nodeType===1&&!n.matches('input'))).map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim();}
 function dress(label){
  if(label.dataset.p3Dressed)return;label.dataset.p3Dressed='1';
  const full=textOf(label),[name,...rest]=full.split(/\s+·\s+/);
  for(const n of [...label.childNodes])if(n.nodeType===3||(n.nodeType===1&&!n.matches('input')))n.remove();
  label.insertAdjacentHTML('beforeend','<span class="p3-pick-text"><span class="p3-pick-name">'+esc(name)+'</span>'+(rest.length?'<small>'+esc(rest.join(' · '))+'</small>':'')+'</span>');
  label.dataset.p3Search=norm(full);label.dataset.p3Name=name;
 }
 function enhance(group,name){
  const boxes=[...group.querySelectorAll('input[type=checkbox]')].filter(b=>b.name===name&&!b.closest('.p3-pick-list:not([data-p3-owner="'+name+'"])'));
  const rows=boxes.map(b=>b.closest('label')).filter(Boolean);
  if(rows.length<MIN||rows.length!==boxes.length)return;
  const legend=group.querySelector(':scope > legend')?.textContent.trim()||'';
  const noun=/pessoa|l[ií]der|respons|colaborador|destinat|participant|equipe|usu[aá]rio/i.test(legend+' '+group.textContent.slice(0,200))?'pessoas':'itens';
  const box=document.createElement('div');box.className='p3-pick';box.dataset.p3For=name;
  box.innerHTML='<div class="p3-pick-bar"><div class="p3-pick-chips" aria-live="polite"></div><button type="button" class="p3-pick-toggle" aria-expanded="false"></button></div>'+
   '<div class="p3-pick-panel" hidden><div class="p3-pick-tools"><input type="search" class="p3-pick-search" placeholder="Buscar por nome ou setor" aria-label="Buscar '+esc(noun)+'"><button type="button" class="p3-pick-all">Marcar visíveis</button><button type="button" class="p3-pick-none">Limpar</button></div>'+
   '<div class="p3-pick-list" data-p3-owner="'+esc(name)+'"></div><div class="p3-pick-foot"><span class="p3-pick-count" role="status"></span><button type="button" class="p3-pick-done">Concluir</button></div></div>';
  // Entra logo depois do título/explicação do grupo, no lugar da primeira linha.
  rows[0].before(box);
  const list=box.querySelector('.p3-pick-list'),chips=box.querySelector('.p3-pick-chips'),toggle=box.querySelector('.p3-pick-toggle'),panel=box.querySelector('.p3-pick-panel'),search=box.querySelector('.p3-pick-search'),count=box.querySelector('.p3-pick-count');
  for(const r of rows){dress(r);r.classList.add('p3-pick-row');list.append(r);}
  const checked=()=>boxes.filter(b=>b.checked);
  const draw=()=>{const on=checked();
   chips.innerHTML=on.length?on.slice(0,8).map(b=>'<span class="p3-chip">'+esc(b.closest('label')?.dataset.p3Name||b.value)+'<button type="button" class="p3-chip-x" data-value="'+esc(b.value)+'" aria-label="Remover '+esc(b.closest('label')?.dataset.p3Name||b.value)+'">×</button></span>').join('')+(on.length>8?'<span class="p3-chip p3-chip-more">+'+(on.length-8)+'</span>':''):'<span class="p3-pick-empty">Nenhuma seleção ainda.</span>';
   toggle.textContent=panel.hidden?(on.length?'Alterar ('+on.length+')':'Escolher '+noun):'Fechar lista';
   count.textContent=on.length+' de '+boxes.length+' marcados';};
  const open=v=>{panel.hidden=!v;toggle.setAttribute('aria-expanded',String(v));draw();if(v){search.focus({preventScroll:true});panel.animate?.([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:240,easing:'cubic-bezier(.16,1,.3,1)'});}else toggle.focus({preventScroll:true});};
  toggle.addEventListener('click',()=>open(panel.hidden));
  box.querySelector('.p3-pick-done').addEventListener('click',()=>open(false));
  search.addEventListener('input',()=>{const t=norm(search.value);for(const r of rows)r.classList.toggle('p3-off',!!t&&!r.dataset.p3Search.includes(t));});
  search.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const first=rows.find(r=>!r.classList.contains('p3-off'));first?.querySelector('input')?.click();}if(e.key==='Escape'){e.preventDefault();e.stopPropagation();open(false);}});
  box.querySelector('.p3-pick-all').addEventListener('click',()=>{for(const r of rows)if(!r.classList.contains('p3-off')){const b=r.querySelector('input');if(!b.checked&&!b.disabled)b.click();}});
  box.querySelector('.p3-pick-none').addEventListener('click',()=>{for(const b of checked())if(!b.disabled)b.click();});
  chips.addEventListener('click',e=>{const x=e.target.closest('.p3-chip-x');if(!x)return;boxes.find(b=>b.value===x.dataset.value)?.click();});
  group.addEventListener('change',e=>{if(boxes.includes(e.target))draw();});
  // Se o formulário reclamar de algo neste grupo, a lista abre para a pessoa ver.
  boxes.forEach(b=>b.addEventListener('invalid',()=>open(true)));
  draw();
  if(!checked().length&&rows.length<=MIN+2)open(true);
 }
 function scan(root){
  const seen=new Set();
  for(const b of root.querySelectorAll('input[type=checkbox][name]')){
   if(b.closest(skip))continue;const label=b.closest('label');if(!label)continue;
   const group=b.closest('fieldset')||label.parentElement;if(!group||seen.has(group))continue;
   const key=b.name;const mark='p3Pick_'+key.replace(/\W/g,'_');
   if(group.dataset[mark]&&group.querySelector('.p3-pick[data-p3-for="'+CSS.escape(key)+'"]'))continue;
   seen.add(group);
   const same=[...group.querySelectorAll('input[type=checkbox]')].filter(x=>x.name===key&&!x.closest(skip));
   if(same.length<MIN||!same.some(visible))continue;
   group.dataset[mark]='1';enhance(group,key);
  }
 }
 // ---------- Envio de arquivos: área única para clicar, arrastar ou colar (Ctrl+V) ----------
 const dropSkip='.upload-area,.manual-drop,.slot,.mc-photo-picker,.photo-picker,.manual-material-device,.rt-evidence,.p3-drop,label.btn,[data-p3-drop-off]';
 const fmtSize=n=>n>=1048576?(n/1048576).toFixed(1).replace('.',',')+' MB':Math.max(1,Math.round(n/1024))+' KB';
 function assign(input,files){
  const list=[...files].filter(f=>f&&f.size>=0);if(!list.length)return false;
  const dt=new DataTransfer();(input.multiple?list:list.slice(0,1)).forEach(f=>dt.items.add(f));
  try{input.files=dt.files;}catch{return false;}
  input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));return true;
 }
 function dropzone(input){
  const label=input.closest('label');if(!label||label.dataset.p3Drop||input.hidden||input.closest(dropSkip)||input.hasAttribute('capture'))return;
  label.dataset.p3Drop='1';
  let title=[...label.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join(' ').replace(/\s+/g,' ').trim()||'Arquivos';if(/^(selecionar arquivos|arquivos?|escolher arquivos)$/i.test(title))title='Adicionar fotos ou arquivos';
  for(const n of [...label.childNodes])if(n.nodeType===3&&n.textContent.trim())n.remove();
  const accept=(input.accept||'').toLowerCase(),images=!accept||/image/.test(accept),onlyImages=accept&&/image/.test(accept)&&!/pdf|\.|application/.test(accept);
  const kinds=onlyImages?'Imagens PNG, JPG ou WebP':accept&&!images?accept.replace(/application\/|text\//g,'').toUpperCase():'Imagens, PDF e documentos';
  const touch=matchMedia('(pointer:coarse)').matches;
  label.classList.add('p3-drop');label.tabIndex=0;label.setAttribute('aria-label',title+': clique para escolher, arraste ou cole com Ctrl+V');
  label.insertAdjacentHTML('afterbegin','<span class="p3-drop-icon" aria-hidden="true">'+(window.portalIcon?window.portalIcon(onlyImages?'image':'upload'):'')+'</span><span class="p3-drop-copy"><strong>'+esc(title)+'</strong><small>'+(touch?'Toque para escolher':'Clique para escolher, arraste para cá ou cole com Ctrl+V')+' · '+esc(kinds)+'</small><span class="p3-drop-files" role="status"></span></span><span class="p3-drop-btn" aria-hidden="true">'+(input.multiple?'Escolher arquivos':'Escolher arquivo')+'</span>');
  input.classList.add('p3-drop-input');
  const files=label.querySelector('.p3-drop-files');
  const show=()=>{const l=[...(input.files||[])];files.textContent=l.length?(l.length===1?l[0].name+' · '+fmtSize(l[0].size):l.length+' arquivos: '+l.slice(0,3).map(f=>f.name).join(', ')+(l.length>3?'…':'')):'';label.classList.toggle('p3-drop-has',!!l.length);};
  input.addEventListener('change',()=>setTimeout(show,0));
  // Câmera direto (celular), sem mudar o campo original: a foto entra como se tivesse sido escolhida.
  if(images&&touch&&!label.parentElement.querySelector(':scope > .p3-drop-cam')){
   const cam=document.createElement('label');cam.className='p3-drop-cam';cam.innerHTML=(window.portalIcon?window.portalIcon('camera'):'')+'<span>Tirar foto</span><input type="file" accept="image/*" capture="environment" hidden data-p3-drop-off>';
   label.after(cam);cam.querySelector('input').addEventListener('change',e=>{assign(input,e.target.files);e.target.value='';});
  }
  ['dragenter','dragover'].forEach(t=>label.addEventListener(t,e=>{if(![...(e.dataTransfer?.types||[])].includes('Files'))return;e.preventDefault();label.classList.add('p3-drop-over');}));
  ['dragleave','dragend'].forEach(t=>label.addEventListener(t,e=>{if(!label.contains(e.relatedTarget))label.classList.remove('p3-drop-over');}));
  label.addEventListener('drop',e=>{e.preventDefault();label.classList.remove('p3-drop-over');assign(input,e.dataTransfer.files);});
  label.addEventListener('paste',e=>{const f=[...(e.clipboardData?.files||[])];if(!f.length)return;e.preventDefault();const named=f.map((x,i)=>x.name&&x.name!=='image.png'?x:new File([x],'print-'+new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')+(i?'-'+i:'')+'.'+((x.type.split('/')[1]||'png').replace('jpeg','jpg')),{type:x.type}));assign(input,named);});
  label.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target===label){e.preventDefault();input.click();}});
  show();
 }
 function scanFiles(root){for(const i of root.querySelectorAll('input[type=file]'))dropzone(i);}
 function roots(){const out=[document];for(let i=0;i<out.length;i++)for(const e of out[i].querySelectorAll('*'))if(e.shadowRoot)out.push(e.shadowRoot);return out;}
 let queued=false;
 const run=()=>{queued=false;for(const r of roots()){observe(r);scan(r);scanFiles(r);}};
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(run);}};
 const observed=new WeakSet();let settleTimer;
 const observe=root=>{if(observed.has(root))return;observed.add(root);new MutationObserver(()=>{clearTimeout(settleTimer);settleTimer=setTimeout(schedule,200);}).observe(root===document?document.documentElement:root,{childList:true,subtree:true});};
 const start=()=>{observe(document);const refresh=()=>{for(const root of roots())observe(root);clearTimeout(settleTimer);settleTimer=setTimeout(schedule,200);};window.addEventListener('portal-shadow-ready',refresh);document.addEventListener('focusin',refresh,true);document.addEventListener('pointerdown',refresh,true);refresh();};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
 window.P3Pick={refresh:schedule};
})();
