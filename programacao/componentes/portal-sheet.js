'use strict';
/* Optional presentation layer. Loaded only by PortalUI.sheet; no workflow or API calls. */
(()=>{
 const stack=[];let serial=0,listening=false;
 const own=window,doc=document;
 const media=()=>own.matchMedia('(prefers-reduced-motion: reduce)').matches;
 const visible=e=>!!(e.getClientRects().length&&!e.closest('[hidden],[inert]'));
 const fields=root=>[...root.querySelectorAll('input,textarea,select,[contenteditable="true"]')];
 const fingerprint=root=>JSON.stringify(fields(root).map(e=>[e.name||e.id,e.type,e.type==='file'?[...e.files].map(f=>[f.name,f.size,f.lastModified]):['checkbox','radio'].includes(e.type)?e.checked:e.multiple?[...e.selectedOptions].map(o=>o.value):e.isContentEditable?e.textContent:e.value]));
 const focusables=root=>[...root.querySelectorAll('button:not([disabled]),a[href],input:not([disabled]):not([type="hidden"]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(visible);
 const focus=e=>{try{e?.focus({preventScroll:true});}catch{}};
 function place(){
  const v=own.visualViewport,w=v?.width||innerWidth,h=v?.height||innerHeight,x=v?.offsetLeft||0,y=v?.offsetTop||0;
  for(const handle of stack){const mobile=w<=760;Object.assign(handle.dialog.style,{left:(mobile?x:x+w/2)+'px',top:(mobile?y+h:y+h/2)+'px',transform:mobile?'translateY(-100%)':'translate(-50%,-50%)',width:(mobile?w:Math.min(handle.size==='lg'?880:640,w-24))+'px',maxWidth:(mobile?w:w-24)+'px',maxHeight:(mobile?h*.92:h-24)+'px',overflow:'hidden',padding:'0'});handle.dialog.dataset.mobile=String(mobile);}
 }
 function unloading(e){if(stack.some(h=>h.dirty)){e.preventDefault();e.returnValue='';}}
 function listeners(on){if(on===listening)return;listening=on;for(const target of [own,own.visualViewport].filter(Boolean)){target[on?'addEventListener':'removeEventListener']('resize',place);if(target!==own)target[on?'addEventListener':'removeEventListener']('scroll',place);}own[on?'addEventListener':'removeEventListener']('beforeunload',unloading);}
 function content(target,value){if(typeof value==='string')target.innerHTML=value;else if(value)target.append(value);}
 function open(options={}){
  // Render in the same-origin portal shell, above its iframe, so long pages cannot clip it.
  if(own.parent!==own)try{if(own.parent.location.origin===own.location.origin&&own.parent.PortalUI?.sheet)return own.parent.PortalUI.sheet({...options,trigger:options.trigger||doc.activeElement,_routeWindow:own});}catch{}
  const level=options.level??stack.length+1;if(level!==stack.length+1||level>2)throw Error('Use no máximo duas janelas. Feche a janela atual antes de continuar.');
  const parent=stack.at(-1),trigger=options.trigger||doc.activeElement,id='portal-sheet-'+(++serial),routeWindow=options.route||parent?.route?(options._routeWindow||own):own;
  if(options.route&&(!/^#[^\s]*$/.test(options.route)||options.route.startsWith('#//')))throw Error('Endereço da janela inválido.');
  const dialog=doc.createElement('dialog');dialog.className='portal-sheet';dialog.dataset.level=String(level);dialog.setAttribute('aria-modal','true');dialog.setAttribute('aria-labelledby',id+'-title');dialog.tabIndex=-1;
  const header=doc.createElement('header');header.className='portal-sheet-header';const heading=doc.createElement('div'),eyebrow=doc.createElement('p'),title=doc.createElement('h2');eyebrow.className='portal-sheet-eyebrow';eyebrow.textContent=options.eyebrow||'';eyebrow.hidden=!options.eyebrow;title.id=id+'-title';title.textContent=options.title||'Detalhes';heading.append(eyebrow,title);
  const close=doc.createElement('button');close.type='button';close.className='portal-sheet-close';close.setAttribute('aria-label','Fechar '+title.textContent);close.innerHTML=own.portalIcon?own.portalIcon('close'):'×';header.append(heading,close);
  const body=doc.createElement('div');body.className='portal-sheet-body';content(body,options.body);
  const footer=doc.createElement('footer');footer.className='portal-sheet-footer';dialog.append(header,body,footer);
  let baseline=fingerprint(body),manualDirty=false,closing=false,pending=null,confirmation=null,resolveClosed;const closed=new Promise(r=>resolveClosed=r);
  const previous=options.returnRoute||routeWindow.location.hash,route=options.route||parent?.route||previous||null,previousState=routeWindow.history.state;let pushed=false;
  const historyState=()=>({...((previousState&&typeof previousState==='object')?previousState:{}),portalSheet:id});
  const handle={dialog,body,footer,size:options.size==='lg'?'lg':'md',level,route,closed,get dirty(){return manualDirty||fingerprint(body)!==baseline||!!options.isDirty?.();},setDirty(value=true){manualDirty=!!value;if(!value)baseline=fingerprint(body);},close:requestClose};
  function setConfirmation(show){body.inert=show;footer.inert=show;close.disabled=show;}
  function confirmDiscard(){
   if(pending)return pending;
   pending=new Promise(resolve=>{confirmation=doc.createElement('section');confirmation.className='portal-sheet-confirm';confirmation.setAttribute('role','alert');const message=doc.createElement('p');message.textContent='Descartar o que foi preenchido?';const actions=doc.createElement('div'),keep=doc.createElement('button'),discard=doc.createElement('button');keep.type=discard.type='button';keep.textContent='Continuar preenchendo';discard.textContent='Descartar';discard.className='portal-sheet-discard';actions.append(keep,discard);confirmation.append(message,actions);dialog.insertBefore(confirmation,footer);setConfirmation(true);const answer=yes=>{confirmation.remove();confirmation=null;setConfirmation(false);pending=null;resolve(yes);if(!yes)focus(fields(body).find(visible)||close);};keep.onclick=()=>answer(false);discard.onclick=()=>answer(true);confirmation._keep=keep;focus(keep);});return pending;
  }
  async function requestClose(reason='close',{force=false}={}){
   if(closing||stack.at(-1)!==handle)return false;
   if(!force&&handle.dirty&&!(await confirmDiscard()))return false;
   if(closing||stack.at(-1)!==handle)return false;closing=true;dialog.classList.add('portal-sheet-leave');
   if(!media())await new Promise(r=>setTimeout(r,160));
   routeWindow.removeEventListener('hashchange',changed);routeWindow.removeEventListener('popstate',changed);
   // Settle our own history entry while this remains the top sheet. A rapid next
   // action must not be affected by a delayed popstate from the preceding close.
   if(route&&routeWindow.history.state?.portalSheet===id){if(pushed)await new Promise(resolve=>{let timer;const settled=()=>{clearTimeout(timer);routeWindow.removeEventListener('popstate',settled);resolve();};routeWindow.addEventListener('popstate',settled,{once:true});timer=setTimeout(()=>{routeWindow.history.replaceState(previousState,'',previous);settled();},500);routeWindow.history.back();});else routeWindow.history.replaceState(previousState,'',previous);}
   dialog.close();dialog.remove();stack.pop();parent?.dialog.classList.remove('portal-sheet-underlay');listeners(stack.length>0);
   if(trigger?.isConnected)focus(trigger);else if(parent)focus(focusables(parent.dialog)[0]);
   resolveClosed({reason});options.onClose?.({reason});return true;
  }
  async function changed(){if(closing||stack.at(-1)!==handle||!route||routeWindow.location.hash===route&&routeWindow.history.state?.portalSheet===id)return;const destination=routeWindow.location.hash,state=routeWindow.history.state;if(handle.dirty){routeWindow.history.pushState(historyState(),'',route);if(!(await confirmDiscard()))return;routeWindow.history.replaceState(state,'',destination);}await requestClose('history',{force:true});}
  for(const action of options.actions||[]){const button=doc.createElement('button');button.type='button';button.textContent=action.label;button.disabled=!!action.disabled;if(action.primary)button.className='primary';button.onclick=async()=>{if(button.disabled)return;try{button.disabled=true;await action.onClick?.(handle);}catch(e){own.PortalUI.notify(e.message||'Não foi possível concluir.',true);}finally{button.disabled=!!action.disabled;}};footer.append(button);}footer.hidden=!footer.children.length;
  close.onclick=()=>requestClose('close');dialog.addEventListener('cancel',e=>{e.preventDefault();if(confirmation)confirmation._keep.click();else requestClose('escape');});
  let backdropDown=false;dialog.addEventListener('pointerdown',e=>{backdropDown=e.target===dialog&&outside(e);});dialog.addEventListener('click',e=>{if(backdropDown&&e.target===dialog&&outside(e))requestClose('backdrop');backdropDown=false;});
  function outside(e){const r=dialog.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;}
  dialog.addEventListener('keydown',e=>{if(stack.at(-1)!==handle)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(confirmation)confirmation._keep.click();else requestClose('escape');return;}if(e.key!=='Tab')return;const choices=focusables(confirmation||dialog),first=choices[0],last=choices.at(-1);if(!first){e.preventDefault();focus(dialog);}else if(e.shiftKey&&(doc.activeElement===first||!choices.includes(doc.activeElement))){e.preventDefault();focus(last);}else if(!e.shiftKey&&(doc.activeElement===last||!choices.includes(doc.activeElement))){e.preventDefault();focus(first);}});
  doc.body.append(dialog);stack.push(handle);parent?.dialog.classList.add('portal-sheet-underlay');own.PortalUI.openDialog(dialog);place();listeners(true);
  if(route){if(!options.route||routeWindow.location.hash!==route||parent){routeWindow.history.pushState(historyState(),'',route);pushed=true;}else routeWindow.history.replaceState(historyState(),'',route);routeWindow.addEventListener('hashchange',changed);routeWindow.addEventListener('popstate',changed);}
  own.requestAnimationFrame(()=>{if(!closing)focus(fields(body).find(e=>!e.disabled&&visible(e))||focusables(body)[0]||focusables(footer)[0]||close);});return handle;
 }
 own.PortalSheets={open,get depth(){return stack.length;}};
})();
