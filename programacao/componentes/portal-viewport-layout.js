'use strict';
(() => {
  const compact = matchMedia('(max-width:760px)');
  const main = document.querySelector('#app');
  if (!main) return;

  const style = document.querySelector('link[data-layout-viewport]');
  const watched = new WeakSet();
  function mountChecklist() {
    const root = main.querySelector('#routine-module')?.shadowRoot;
    if (!root || watched.has(root)) return;
    watched.add(root);
    root.append(style.cloneNode());
    function enhance() {
      const tabs = root.querySelector('.rt-tabs:not(.rt-head-ranking + .rt-tabs)');
      if (!tabs || root.querySelector('.rt-section-picker')) return;
      const label = document.createElement('label');
      label.className = 'rt-section-picker';
      label.append('Visualizar');
      const select = document.createElement('select');
      for (const button of tabs.querySelectorAll('[data-tab]')) {
        select.add(new Option(button.textContent, button.dataset.tab, false, button.getAttribute('aria-selected') === 'true'));
      }
      select.onchange = () => {
        const button = Array.from(tabs.querySelectorAll('[data-tab]')).find(b => b.dataset.tab === select.value);
        button?.click();
      };
      label.append(select);
      tabs.before(label);
    }
    enhance();
    new MutationObserver(enhance).observe(root.querySelector('#routines') || root, {childList:true,subtree:true});
  }
  window.addEventListener('portal-shadow-ready', () => queueMicrotask(mountChecklist));
  mountChecklist();

  let editor, appObserver, dialogObserver, spacer;
  let resizeTask=0, dialogMode=false;
  function queueFit(){if(!resizeTask)resizeTask=requestAnimationFrame(fit);}
  function fit(){
    resizeTask=0;
    if(!editor?.isConnected)return;
    const doc=editor.contentDocument, app=doc?.getElementById('app');
    if(!app)return;
    const height=window.visualViewport?.height || innerHeight;
    const dialog=!!doc.querySelector('dialog[open]');
    if(dialog!==dialogMode){
      dialogMode=dialog;
      if(dialog){
        spacer=document.createElement('div');
        spacer.style.height=editor.getBoundingClientRect().height+'px';
        spacer.setAttribute('aria-hidden','true');
        editor.before(spacer);
      }
      editor.classList.toggle('portal-editor-modal',dialog);
      if(!dialog){spacer?.remove();spacer=null;}
    }
    // O guia e os diálogos do editor usam uma camada fixa. Conservar a largura
    // do editor na página, inclusive na tela larga e com a barra recolhida.
    if(dialog && spacer && !compact.matches){
      const slot=spacer.getBoundingClientRect(),scale=editor.currentCSSZoom||1;
      const x=Math.max(0,slot.left/scale)+'px',width=(slot.width/scale)+'px';
      if(editor.style.left!==x)editor.style.left=x;
      if(slot.width>0&&editor.style.width!==width)editor.style.width=width;
      editor.style.right='auto';
    }else if(editor.style.left||editor.style.right){
      editor.style.removeProperty('left');editor.style.removeProperty('right');
      editor.style.width='100%';
    }
    doc.documentElement.classList.toggle('portal-editor-flow',!dialog);
    const preview=Math.round(Math.min(800,height*(compact.matches?0.55:0.62)))+'px';
    if(doc.documentElement.style.getPropertyValue('--portal-preview-height')!==preview)
      doc.documentElement.style.setProperty('--portal-preview-height',preview);
    editor.style.minHeight='0';
    if(dialog){editor.style.height=height/(editor.currentCSSZoom||1)+'px';return;}
    const measured=Math.ceil(app.getBoundingClientRect().height);
    if(measured>0 && editor.style.height!==measured+'px')editor.style.height=measured+'px';
    const dock=document.querySelector('.p3-tabbar')?.getBoundingClientRect();
    const end=dock?.height?Math.min(height,dock.top):height;
    const offset=Math.max(0,Math.ceil(editor.getBoundingClientRect().bottom-end));
    doc.documentElement.style.setProperty('--portal-hidden-bottom',offset+'px');
    if(editor.contentWindow.scrollY)editor.contentWindow.scrollTo({top:0,behavior:'instant'});
  }
  function attachEditor(){
    appObserver?.disconnect();dialogObserver?.disconnect();
    const doc=editor?.contentDocument, app=doc?.getElementById('app');
    if(!app)return;
    appObserver=new ResizeObserver(queueFit);appObserver.observe(app);
    dialogObserver=new MutationObserver(queueFit);
    for(const dialog of doc.querySelectorAll('dialog'))dialogObserver.observe(dialog,{attributes:true,attributeFilter:['open']});
    fit();
  }
  function observeEditor(){
    const next=document.getElementById('marketing-studio-frame');
    if(editor===next)return;
    appObserver?.disconnect();dialogObserver?.disconnect();spacer?.remove();spacer=null;dialogMode=false;
    editor?.removeEventListener('load',attachEditor);
    editor=next;
    if(editor){editor.addEventListener('load',attachEditor);attachEditor();}
  }
  new MutationObserver(observeEditor).observe(main,{childList:true,subtree:true});
  observeEditor();
  addEventListener('scroll',queueFit,{passive:true});
  addEventListener('resize',queueFit);
  window.visualViewport?.addEventListener('resize',queueFit);

  function top() { window.scrollTo({top:0,behavior:'instant'}); }
  const route = () => location.hash.split('?')[0];
  let section = route();
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  addEventListener('hashchange', () => {
    const next = route();
    if (next !== section && !document.getElementById(next.slice(1))) {
      top();
      const expected = next;
      requestAnimationFrame(() => {if (route() === expected) top();});
    }
    section = next;
  });
  addEventListener('pageshow', top);
})();
