'use strict';
let dedeOwner=null,dedeOpen=false,dedeStep=0,dedeContext='',dedeTopic=null,dedeDragging=false;
function dedeContextKey(){return location.hash.slice(1).split('?')[0]||'inicio';}
function dedePage(key=dedeContextKey()){
 const guide=window.DedeHelp?.stepsFor?.(key)||DedeGuides.resolve(key);
 return Array.isArray(guide)&&guide.length>1?guide:DedeGuides.resolve('default');
}
function dedeMount(){
 if(dedeDragging&&window.PortalAccount?.user?.id===dedeOwner&&historySession())return;let host=document.getElementById('dede-guide');
 if(!historySession()||!window.PortalAccount?.member||document.body.classList.contains('login-page')){host?.remove();dedeOpen=false;if(dedeOwner)document.dispatchEvent(new Event('dede-session-ended'));dedeOwner=null;dedeContext='';dedeTopic=null;return;}
 const owner=window.PortalAccount.user.id;if(dedeOwner&&dedeOwner!==owner){host?.remove();host=null;dedeContext='';dedeTopic=null;dedeOpen=false;document.dispatchEvent(new Event('dede-session-ended'));}dedeOwner=owner;
 const key=dedeContextKey();if(key!==dedeContext){dedeContext=key;dedeStep=0;dedeTopic=null;}
 const guide=dedeTopic||dedePage(key);dedeStep=Math.max(0,Math.min(dedeStep,guide.length-2));
 if(!host){host=document.createElement('aside');host.id='dede-guide';host.setAttribute('aria-label','Guia Dedé');host.innerHTML='<section id="dede-panel" class="dede-panel" hidden aria-labelledby="dede-title"><header><div><small>Ajuda do Dedé</small><h2 id="dede-title"></h2></div><button type="button" data-dede="speak" aria-label="Ouvir explicação" title="Ouvir explicação">'+icon('volume')+'</button><button type="button" data-dede="close" aria-label="Fechar explicação"><svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></header><div aria-live="polite" aria-atomic="true"><small data-dede-step></small><p></p></div><div class="dede-tools"><button type="button" class="btn primary" data-dede="faq">Dúvidas desta página</button><button type="button" class="btn" data-dede="screen">Explicar esta tela</button><button type="button" class="btn" data-dede="reset">Restaurar posição</button></div><footer><button type="button" class="btn" data-dede="prev">Anterior</button><button type="button" class="btn primary" data-dede="next">Próximo</button></footer></section><button type="button" class="dede-launcher" data-dede="faq" aria-haspopup="dialog" aria-label="Dúvidas desta página" aria-expanded="false"><span class="dede-sprite" aria-hidden="true"></span><span class="dede-label">Ajuda do Dedé</span></button>';document.body.append(host);
 }
 const panel=host.querySelector('.dede-panel');panel.hidden=!dedeOpen;const set=(sel,text)=>{const e=panel.querySelector(sel);if(e.textContent!==text)e.textContent=text;};set('#dede-title',guide[0]);set('[aria-live] p',guide[dedeStep+1]);set('[data-dede-step]','Passo '+(dedeStep+1)+' de '+(guide.length-1));panel.querySelector('[data-dede-step]').hidden=guide.length===2;
 const prev=panel.querySelector('[data-dede=prev]'),next=panel.querySelector('footer .primary');prev.hidden=guide.length===2;prev.disabled=dedeStep===0;next.dataset.dede=dedeStep===guide.length-2?'close':'next';set('footer .primary',dedeStep===guide.length-2?'Entendi':'Próximo');panel.querySelector('[data-dede=reset]').hidden=!dedePosition;panel.querySelector('[data-dede=screen]').hidden=!dedeTopic;
 window.dispatchEvent(new Event('dede-ready'));
}
const dedeRender=render;render=function(){dedeRender();dedeMount();};document.addEventListener('DOMContentLoaded',dedeMount);

const dedeTouch=matchMedia('(max-width:760px), (pointer:coarse)');
let dedePosition=null,dedePointer=null,dedeSuppressClick=false;
try {
 const pos=JSON.parse(sessionStorage.getItem('dede-position')||'null');
 if(Number.isFinite(pos?.x)&&Number.isFinite(pos?.y))dedePosition=pos;
} catch {}
function dedeSavePosition(){
 try{if(dedePosition)sessionStorage.setItem('dede-position',JSON.stringify(dedePosition));
 else sessionStorage.removeItem('dede-position')}catch{}
}
function dedeReset(){
 dedePosition=null;dedeSavePosition();
 window.DedeDock?.sync();
 dedePlace();
}
function dedePlace(){
 const host=document.getElementById('dede-guide');
 if(!host)return;
 if(dedePosition && !dedeTouch.matches)window.DedeDock?.free(host,dedePosition);
 const panel=host.querySelector('.dede-panel');
 if (!panel||panel.hidden)return;
 const r=host.querySelector('.dede-launcher').getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;
 const x=Math.max(12,Math.min(innerWidth-w-12,r.right-w));
 const below=r.top<h+24&&r.bottom+12+h<=innerHeight-12;
 const y=Math.max(12,Math.min(innerHeight-h-12,below?r.bottom+12:r.top-h-12));
 Object.assign(panel.style,{position:'fixed',left:x+'px',top:y+'px',margin:'0'});
}
function dedeClosePanel(focus=true){
 if(!dedeOpen)return;
 dedeOpen=false;dedeTopic=null;dedeStep=0;
 window.speechSynthesis?.cancel();
 dedeMount();
 if(focus)document.querySelector('#dede-guide .dede-launcher')?.focus({preventScroll:true});
}
document.addEventListener('click',event=>{
 const c=event.target.closest('#dede-guide [data-dede]');
 if(!c)return;
 const action=c.dataset.dede;
 if(action==='chat'||action==='faq'||action==='close'){dedeClosePanel(action==='close');return}
 if(action==='speak'){dedeSpeak();return}
 if(action==='screen'){dedeTopic=null;dedeStep=0;dedeOpen=true}
 if(action==='reset'){dedeReset();dedeClosePanel();return}
 if(action==='next')dedeStep++;
 if(action==='prev')dedeStep=Math.max(0,dedeStep-1);
 dedeMount();dedePlace();
 const current=document.querySelector('#dede-panel');
 if(current&&!current.hidden){
  current.scrollTop=0;
  if(c.hidden||c.disabled)current.querySelector('header [data-dede=close]').focus({preventScroll:true})
 }
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&dedeOpen&&!document.querySelector('dialog[open]'))dedeClosePanel();
});
window.addEventListener('dede-reset-position',()=>{dedeReset();if(dedeOpen)dedeClosePanel(false)});

function dedeSpeak(){if(!('speechSynthesis'in window)){document.querySelector('#dede-panel p').textContent+=' A leitura em voz não está disponível neste navegador.';return;}speechSynthesis.cancel();const g=dedeTopic||dedePage(),u=new SpeechSynthesisUtterance(g[dedeStep+1]);u.lang='pt-BR';speechSynthesis.speak(u);}
function dedeHit(x,y){let doc=document,el=doc.elementFromPoint(x,y);for(let n=0;n<3&&el?.tagName==='IFRAME';n++){try{const r=el.getBoundingClientRect();x-=r.left;y-=r.top;doc=el.contentDocument;el=doc?.elementFromPoint(x,y);}catch{return null;}}return el;}
function dedeExplain(x,y){const host=document.querySelector('#dede-guide');if(!host)return;host.style.pointerEvents='none';const el=dedeHit(x,y);host.style.pointerEvents='';if(!el)return;const topic=el.closest('[data-feed-filter],.composer,.post,.social-filters,#marketing-search,#library-query,.folder-tile,.visual-preview,.department-tabs,.request-row,.board-card,[data-action],.social-tool-list,.campaign-banner,.notification');let guide=null;const screen=dedePage();
if(topic?.matches('.composer'))guide=['Publicar no Refri Conecta','Compartilhe uma mensagem, foto, pergunta ou reconhecimento. Confira o público antes de publicar. Avisos e conquistas dependem das permissões.'];
else if(topic?.matches('.post'))guide=['Publicação da equipe','Você pode curtir, comentar e abrir as imagens. O menu de opções reúne as ações permitidas para o seu perfil.'];
else if(topic?.matches('#marketing-search'))guide=['Buscar solicitações','Digite o nome do solicitante, departamento, título ou código. A busca encontra pedidos em todas as etapas, respeitando as permissões.'];
else if(topic?.matches('#library-query,.folder-tile,.visual-preview'))guide=dedeGuides.biblioteca;
else if(topic?.matches('.campaign-banner'))guide=['Campanha','Use Participar para abrir o álbum e enviar fotos conforme as regras da campanha. O Marketing avalia antes da publicação.'];
else if(topic?.matches('.social-tool-list'))guide=['Ferramentas do Refri Conecta','Aqui ficam as ferramentas de administração liberadas ao seu perfil, incluindo moderação, campanhas e configurações.'];
else if(el.closest('main,#main,.server-frame')||topic||el.ownerDocument!==document)guide=screen;
if(guide){window.dispatchEvent(new CustomEvent('dede-context',{detail:{route:dedeContextKey(),topic:guide[0],mode:'guide'}}));dedeTopic=guide===screen?null:guide;dedeStep=0;dedeOpen=true;dedeMount();dedePlace();host.querySelector("[data-dede=close]")?.focus({preventScroll:true});}}

function dedeMove(x,y){
 dedePosition={x:Math.round(Math.max(8,Math.min(innerWidth-80,x))),y:Math.round(Math.max(8,Math.min(innerHeight-86,y)))};
 dedePlace();
}
document.addEventListener('pointerdown',e=>{
 if(e.isPrimary&&!dedePointer)dedeSuppressClick=false;
 const button=e.target.closest('.dede-launcher');
 if(!button||e.button!==0||!e.isPrimary||dedeTouch.matches||e.pointerType==='touch'||dedePointer)return;
 const r=button.getBoundingClientRect();
 dedePointer={id:e.pointerId,x:e.clientX,y:e.clientY,lastX:e.clientX,left:r.left,top:r.top,button,previous:dedePosition};
 try{button.setPointerCapture(e.pointerId)}catch{dedePointer=null}
});
document.addEventListener('pointermove',e=>{
 const p=dedePointer;
 if(!p||e.pointerId!==p.id)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(!dedeDragging&&Math.hypot(dx,dy)<7)return;
 const host=p.button.closest('#dede-guide');
 if(!host)return;
 if(!dedeDragging){
  dedeDragging=true;dedeSuppressClick=true;dedeOpen=false;
  host.querySelector('#dede-panel').hidden=true;
  host.classList.add('dede-moving');
  host.querySelector('.dede-label').textContent='Solte para explicar';
 }
 if(p.lastX!==e.clientX)host.classList.toggle('dede-left',e.clientX<p.lastX);
 p.lastX=e.clientX;
 dedeMove(p.left+dx,p.top+dy);
 dedeTarget(e.clientX,e.clientY);
});
function dedeRelease(e){
 const p=dedePointer;
 if(!p||e.pointerId!==p.id)return;
 const moved=dedeDragging;
 dedeClearTarget();dedePointer=null;dedeDragging=false;
 const host=p.button.closest('#dede-guide');
 if(p.button.hasPointerCapture(e.pointerId))p.button.releasePointerCapture(e.pointerId);
 if(!moved)return;
 if(!host?.isConnected)return;
 host.classList.remove('dede-moving','dede-left');
 host.querySelector('.dede-label').textContent='Ajuda do Dedé';
 if(e.type!=='pointerup'){
  dedePosition=p.previous;window.DedeDock?.sync();return;
 }
 dedeSavePosition();dedeExplain(e.clientX,e.clientY);
 if(!dedeOpen)dedeMount();
}
for(const key of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(key,dedeRelease);
function cancelDede(){
 if(dedePointer)dedeRelease({pointerId:dedePointer.id,type:'pointercancel'});
 dedeClearTarget();
}
// O WebKit pode entregar o clique bem depois de Esc. Só outro toque ou clique inicia uma nova interação.
window.addEventListener('click',e=>{
 if(!dedeSuppressClick||!e.detail||!e.target.closest?.('#dede-guide'))return;
 e.preventDefault();e.stopImmediatePropagation();dedeSuppressClick=false;
},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&dedeDragging){cancelDede();return}
 if(dedeTouch.matches||!e.target.matches('.dede-launcher'))return;
 if(e.key==='Home'){e.preventDefault();dedeReset();return}
 const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
 if(!dir)return;
 e.preventDefault();
 const r=e.target.getBoundingClientRect();
 dedeMove(r.left+24*dir[0],r.top+24*dir[1]);dedeSavePosition();
});
window.addEventListener('resize',()=>{cancelDede();window.DedeDock?.sync();dedePlace()});
window.addEventListener('blur',cancelDede);
window.addEventListener('hashchange',()=>{
 cancelDede();dedeTopic=null;dedeOpen=false;window.speechSynthesis?.cancel();dedeMount();
});
document.addEventListener('dede-session-ended',()=>{cancelDede();dedePosition=null;dedeSavePosition()});

// Stable, read-only context boundary for a future assistant. No account or page data is exported.
window.DedeAssistant=Object.freeze({version:1,getGuide:()=>{const g=dedeTopic||dedePage();return {title:g[0],text:g.slice(1).join('\n\n')};},getContext:()=>({route:dedeContextKey(),topic:(dedeTopic||dedePage())[0],mode:'guide'})});
let dedeTargetBox=null;
function dedeClearTarget(){dedeTargetBox?.remove();dedeTargetBox=null;}
function dedeTarget(x,y){const host=document.querySelector('#dede-guide');if(!host)return;host.style.pointerEvents='none';const hit=dedeHit(x,y);host.style.pointerEvents='';const el=hit?.closest('#marketing-search,#library-query,.folder-tile,.visual-preview,.composer,.post,.slot,.request-row,.board-card,.department-tabs,.notification,button,a,input,select,textarea');if(!el){dedeClearTarget();return;}let r=el.getBoundingClientRect(),left=r.left,top=r.top,win=el.ownerDocument.defaultView;try{while(win!==window&&win.frameElement){const fr=win.frameElement.getBoundingClientRect();left+=fr.left;top+=fr.top;win=win.parent;}}catch{dedeClearTarget();return;}if(!dedeTargetBox){dedeTargetBox=document.createElement('div');dedeTargetBox.className='dede-target';dedeTargetBox.setAttribute('aria-hidden','true');document.body.append(dedeTargetBox);}Object.assign(dedeTargetBox.style,{left:left+'px',top:top+'px',width:r.width+'px',height:r.height+'px'});}
