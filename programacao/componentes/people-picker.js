'use strict';
(()=>{
 const mounted=new WeakMap();let active=null,serial=0;
 const normal=v=>String(v).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const element=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node;};
 const button=(text,cls='')=>{const node=element('button',cls,text);node.type='button';return node;};
 const titleOf=(select,label)=>{if(select.getAttribute('aria-label'))return select.getAttribute('aria-label');const copy=(label||select.labels?.[0])?.cloneNode(true);copy?.querySelectorAll('select,input,button,svg').forEach(x=>x.remove());return copy?.textContent.trim()||'Pessoas responsáveis';};
 const selectionLabel=(adapter,n)=>n+' '+(adapter.department?(n===1?'departamento selecionado':'departamentos selecionados'):(n===1?'pessoa selecionada':'pessoas selecionadas'));
 const selected=adapter=>adapter.items().filter(x=>adapter.chosen(x));
 function mount(adapter,container){
  const box=element('section','people-picker people-picker-compact');box.setAttribute('aria-label',adapter.title);const summary=element('div','people-summary'),count=element('span','people-count'),names=element('p','people-selected-names'),open=button(adapter.department?'Selecionar departamentos':'Selecionar pessoas','people-open btn primary');count.setAttribute('role','status');summary.append(count,names);open.setAttribute('aria-haspopup','dialog');open.setAttribute('aria-expanded','false');open.setAttribute('aria-label',(adapter.department?'Selecionar departamentos — ':'Selecionar pessoas — ')+adapter.title);box.append(summary,open);container.append(box);
  const draw=()=>{const values=selected(adapter);count.textContent=selectionLabel(adapter,values.length);names.textContent=values.length?values.slice(0,2).map(x=>adapter.label(x).split(' · ')[0]).join(' · ')+(values.length>2?' · +'+(values.length-2):''):adapter.department?'Nenhum departamento selecionado':'Nenhuma pessoa selecionada';names.title=values.map(x=>adapter.label(x)).join('; ');open.textContent=adapter.department?(values.length?'Alterar departamentos':'Selecionar departamentos'):(values.length?'Alterar pessoas':'Selecionar pessoas');open.disabled=adapter.disabled();};
  const cancel=()=>{if(active?.adapter===adapter)active.close();};
  open.addEventListener('click',()=>show(adapter,open,draw));adapter.node.addEventListener('change',draw);adapter.node.form?.addEventListener('reset',()=>{cancel();setTimeout(draw,0);});
  new MutationObserver(records=>{if(!records.some(record=>!box.contains(record.target)))return;if(active?.adapter===adapter){if(adapter.disabled())cancel();else active.refresh();}draw();}).observe(adapter.node,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['disabled','selected','label','checked']});
  mounted.set(adapter.node,{adapter,draw});draw();adapter.node.addEventListener('invalid',event=>{event.preventDefault();if(!adapter.disabled())show(adapter,open,draw);});
 }
 function show(adapter,trigger,draw){
  if(adapter.disabled())return;if(active)active.close();const draft=new Set(selected(adapter)),dialog=element('dialog','people-picker-dialog'),headingId='people-picker-heading-'+(++serial);dialog.setAttribute('aria-labelledby',headingId);dialog.dataset.kind=adapter.department?'department':'person';
  const header=element('div','people-dialog-head'),heading=element('h2','',adapter.department?'Selecionar departamentos':'Selecionar pessoas'),close=button('Fechar','people-close btn');heading.id=headingId;header.append(heading,close);const context=element('p','people-context',adapter.title),searchLabel=element('label','people-search',adapter.department?'Buscar departamento':'Buscar por nome ou departamento'),search=element('input');search.type='search';search.placeholder=adapter.department?'Digite um departamento':'Digite um nome ou departamento';search.autocomplete='off';searchLabel.append(search);
  const tools=element('div','people-dialog-tools'),only=button(adapter.department?'Somente selecionados':'Somente selecionadas','people-only btn'),clear=button('Limpar seleção','people-clear btn');only.setAttribute('aria-pressed','false');tools.append(only,clear);const list=element('div','people-dialog-list'),found=element('p','people-found'),more=button(adapter.department?'Carregar mais departamentos':'Carregar mais pessoas','people-more btn');found.setAttribute('role','status');const footer=element('div','people-dialog-foot'),total=element('span','people-draft-count'),actions=element('div','people-dialog-actions'),back=button('Cancelar','btn'),apply=button('Confirmar seleção','btn primary');actions.append(back,apply);footer.append(total,actions);dialog.append(header,context,searchLabel,tools,found,list,more,footer);
  let onlySelected=false,limit=60,closed=false;
  let items=adapter.items();
  let labels=new WeakMap();
  const current=()=>items;
  const chosen=()=>Array.from(draft).filter(item=>adapter.node.contains(item));
  function searchable(item){
    if(!labels.has(item))labels.set(item,normal(adapter.label(item)));
    return labels.get(item);
  }
  const status=()=>{const values=chosen();total.textContent=selectionLabel(adapter,values.length);clear.disabled=!values.some(x=>!adapter.locked(x));apply.disabled=adapter.disabled();};
  const render=()=>{const query=normal(search.value);
    const matches=current().filter(x=>(!onlySelected||draft.has(x))&&(!query||searchable(x).includes(query)));
    const fragment=document.createDocumentFragment();for(const item of matches.slice(0,limit)){const row=element('label','people-choice'),check=element('input'),avatar=element('span','people-avatar'),text=element('span','people-choice-name',adapter.label(item));check.type='checkbox';check.checked=draft.has(item);check.disabled=adapter.disabled()||adapter.locked(item);avatar.dataset.avatarUser=adapter.value(item);avatar.dataset.avatarSize='32';const availability=element('small');availability.dataset.personAvailability=adapter.value(item);text.append(availability);if(adapter.department)row.append(check,text);else row.append(check,avatar,text);check.addEventListener('change',()=>{if(check.checked)draft.add(item);else draft.delete(item);status();if(onlySelected){render();(list.querySelector('input:not(:disabled)')||search).focus();}});fragment.append(row);}list.replaceChildren(fragment);if(!matches.length)list.append(element('p','people-empty',adapter.department?(current().length?'Nenhum departamento nesta busca.':'Nenhum departamento disponível.'):(current().length?'Nenhuma pessoa nesta busca.':'Nenhuma pessoa disponível.')));found.textContent=matches.length+' '+(adapter.department?(matches.length===1?'departamento encontrado':'departamentos encontrados'):(matches.length===1?'pessoa encontrada':'pessoas encontradas'));more.hidden=matches.length<=limit;status();window.PortalAvatars?.hydrate(list);};
  const cleanup=()=>{if(closed)return;closed=true;if(active?.dialog===dialog)active=null;document.documentElement.classList.remove('people-selection-open');trigger.setAttribute('aria-expanded','false');dialog.remove();if(trigger.isConnected)trigger.focus();};
  const dismiss=()=>{if(dialog.open)dialog.close();cleanup();};active={adapter,dialog,close:dismiss,refresh(){items=adapter.items();labels=new WeakMap();render();}};
  close.onclick=back.onclick=dismiss;apply.onclick=()=>{if(!adapter.disabled()&&adapter.node.isConnected)adapter.commit(draft);draw();dismiss();};search.oninput=()=>{limit=60;render();};only.onclick=()=>{onlySelected=!onlySelected;limit=60;only.setAttribute('aria-pressed',String(onlySelected));render();};clear.onclick=()=>{for(const item of current())if(!adapter.locked(item))draft.delete(item);render();};more.onclick=()=>{limit+=60;render();};
  dialog.addEventListener('close',cleanup);dialog.addEventListener('cancel',event=>{event.preventDefault();dismiss();});dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dismiss();});
  dialog.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();event.stopPropagation();dismiss();return;}if(event.key==='Tab'){const controls=[...dialog.querySelectorAll('button,input,select,textarea,[tabindex]')].filter(x=>!x.disabled&&!x.hidden&&x.getClientRects().length),first=controls[0],last=controls.at(-1),focused=document.activeElement;if(controls.length&&(!dialog.contains(focused)||event.shiftKey&&focused===first||!event.shiftKey&&focused===last)){event.preventDefault();(event.shiftKey?last:first).focus();}}});
  document.body.append(dialog);render();trigger.setAttribute('aria-expanded','true');document.documentElement.classList.add('people-selection-open');try{dialog.showModal();search.focus();}catch{cleanup();}
 }
 function enhance(select){
  if(mounted.has(select))return;const label=select.closest('label'),title=titleOf(select,label),anchor=label||select,field=element('div','people-field');anchor.before(field);field.append(anchor);if(label)label.classList.add('people-field-label');select.hidden=true;select.dataset.peoplePicker='2';
  const adapter={node:select,title,department:/(?:^|[:_-])departments?(?:$|[:_-])/i.test(select.name)||/^Departamentos\b/i.test(title),items:()=>[...select.options].filter(o=>o.value),chosen:o=>o.selected,label:o=>o.textContent,value:o=>o.value,disabled:()=>select.disabled,locked:o=>o.disabled||!!o.closest('optgroup')?.disabled,commit(draft){let changed=false;for(const o of this.items())if(!this.locked(o)&&o.selected!==draft.has(o)){o.selected=draft.has(o);changed=true;}if(changed)select.dispatchEvent(new Event('change',{bubbles:true}));}};mount(adapter,field);
 }
 function enhanceFiles(fieldset){
  if(mounted.has(fieldset))return;fieldset.dataset.peopleSearch='2';const rows=[...fieldset.querySelectorAll('.file-person')];for(const row of rows){row.hidden=true;row.dataset.peopleOriginal='';}const adapter={node:fieldset,title:fieldset.querySelector('legend')?.textContent||'Pessoas autorizadas',items:()=>{for(const row of fieldset.querySelectorAll('.file-person:not([data-people-original])')){row.hidden=true;row.dataset.peopleOriginal='';}return [...fieldset.querySelectorAll('.file-person input[type=checkbox]')];},chosen:x=>x.checked,label:x=>x.closest('.file-person')?.textContent.trim()||x.value,value:x=>x.value,disabled:()=>fieldset.disabled,locked:x=>x.disabled,commit(draft){for(const x of this.items())if(!this.locked(x)&&x.checked!==draft.has(x)){x.checked=draft.has(x);x.dispatchEvent(new Event('change',{bubbles:true}));}}};mount(adapter,fieldset);
 }
 function scan(){if(active&&!active.adapter.node.isConnected)active.close();document.querySelectorAll('select[multiple]').forEach(enhance);document.querySelectorAll('#file-access-people').forEach(enhanceFiles);}
 if(typeof document.createElement('dialog').showModal!=='function')return;new MutationObserver(records=>{
    if(active&&!active.adapter.node.isConnected)active.close();
    for(const record of records)for(const node of record.addedNodes){
      if(node.nodeType!==1||!node.isConnected)continue;
      if(node.matches('select[multiple]'))enhance(node);
      else if(node.id==='file-access-people')enhanceFiles(node);
      else if(node.childElementCount){
        node.querySelectorAll('select[multiple]').forEach(enhance);
        node.querySelectorAll('#file-access-people').forEach(enhanceFiles);
      }
    }
  }).observe(document.body,{childList:true,subtree:true});scan();
})();
