'use strict';
(() => {
  function observe(root){window.PortalEffects?.bind(root);window.PortalSafety?.bind(root);window.PortalContinuity?.bind(root)}
  function routines() {
    const root = document.getElementById('routine-module')?.shadowRoot;
    if (root) observe(root);
  }
  observe(document);
  routines();
  window.addEventListener('portal-shadow-ready', () => queueMicrotask(routines));
})();
;/* Mostra o texto integral na dica nativa apenas se a linha foi reduzida.
   Não altera a marcação nem interfere na abertura do item pelo toque. */
(() => {
 const linhas='.dc-who,.p3-label,.nav-label-text,.v3-wa-preview,.mail-summary>span,.history-list button>span>span,.v3-person-cell strong,.v3-person-cell small,.ex-ticket strong,.ex-subject strong,.dash-kpi-label';
 const titulos=new WeakMap();
 function conferir(n){
  const anterior=titulos.get(n);
  if(n.hasAttribute('title')&&n.title!==anterior)return;
  const corte=n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1;
  if(!corte){if(anterior!==undefined)n.removeAttribute('title');titulos.delete(n);return}
  const valor=n.textContent.trim();
  if(valor&&n.title!==valor){n.title=valor;titulos.set(n,valor)}
 }
 function aoLer(ev){
  if(!(ev.target instanceof Element))return;
  const alvo=ev.target.closest(linhas);
  if(alvo)conferir(alvo);
  if(ev.type==='focusin'&&ev.target.matches('button,a,[tabindex]'))ev.target.querySelectorAll(linhas).forEach(conferir);
 }
 document.addEventListener('pointerover',aoLer,{passive:true});
 document.addEventListener('focusin',aoLer);
})();