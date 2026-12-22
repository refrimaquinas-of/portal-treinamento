'use strict';
(()=>{
 const observers=new WeakMap();let queued=false;
 function presentationRoots(){return [document,...[...document.querySelectorAll('#routine-module')].map(e=>e.shadowRoot).filter(Boolean)];}
 function decorateRails(){for(const root of presentationRoots())for(const rail of root.querySelectorAll('.department-tabs,.process-stages,.mc-tabs,.social-filters .tabs,.social-top-actions,.finance-stages,.notice-tabs,.rt-tabs')){
  if(rail.closest('dialog')&&!rail.matches('.notice-tabs,.acc-tabs')||rail.dataset.responsiveRail)continue;rail.dataset.responsiveRail='true';rail.classList.add('responsive-rail');
  let wrap=rail.parentElement;if(!wrap.classList.contains('portal-tab-strip')){wrap=document.createElement('div');wrap.className='portal-tab-strip';rail.before(wrap);wrap.append(rail);}
  if(rail.matches('.mkt-department-tabs')){
   rail.classList.remove('responsive-rail');
   requestAnimationFrame(()=>window.DepartmentHeader?.reveal());continue;
  }
  wrap.querySelectorAll('.portal-tab-arrow').forEach(e=>e.remove());const arrows=[];
  for(const [direction,label,glyph] of [[-1,'Abas anteriores','back'],[1,'Próximas abas','arrow']]){const b=document.createElement('button');b.type='button';b.className='icon-button portal-tab-arrow';b.dataset.direction=direction;b.setAttribute('aria-label',label);b.innerHTML=window.portalIcon?.(glyph)||window.icon?.(glyph)|| (direction<0?'←':'→');b.onclick=()=>rail.scrollBy({left:direction*Math.max(100,rail.clientWidth*.65),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});wrap.append(b);arrows.push(b);}
  const update=()=>{const left=rail.scrollLeft>2,right=rail.scrollLeft+rail.clientWidth<rail.scrollWidth-2;wrap.classList.toggle('more-left',left);wrap.classList.toggle('more-right',right);arrows[0].hidden=!left;arrows[1].hidden=!right;};
  rail.addEventListener('scroll',update,{passive:true});
  new ResizeObserver(()=>requestAnimationFrame(update)).observe(rail,{box:'border-box'});
  requestAnimationFrame(()=>{update();if(rail.matches('.mkt-department-tabs'))window.DepartmentHeader?.reveal();});
 }}
 function update(){queued=false;decorateRails();for(const root of presentationRoots()){if(root!==document&&!observers.has(root)){const o=new MutationObserver(schedule);o.observe(root,{childList:true,subtree:true});observers.set(root,o);}for(const e of root.querySelectorAll('.count,[data-update-count],.notification-count,.notice-tabs button>span')){const text=e.textContent.trim();if(!/^\d+$|^99\+$/.test(text))continue;const n=text==='99+'?Math.max(100,Number(e.dataset.countValue)||100):Number(text);if(!e.classList.contains('count'))e.classList.add('count');if(e.dataset.countValue!==String(n))e.dataset.countValue=String(n);const hide=!n&&!e.hasAttribute('data-count-keep-zero');if(e.hidden!==hide)e.hidden=hide;const label=window.PortalControls?.formatCount(n)||String(n);if(e.textContent!==label)e.textContent=label;}const controls=[];for(const b of root.querySelectorAll('button:not(.portal-control)')){if(b.closest('#dede-chat,#dede-guide,.dede-chat,.culture-strip,.sidebar')||b.matches('.top-profile,.user-button,.nav-item,.request-move-button,.icon-button,.rt-task,.rt-link,.post-menu'))continue;if(b.matches('.mosaic-open')||b.getBoundingClientRect().height<=64)controls.push(b)}for(const b of controls)b.classList.add('portal-control')} for(const e of document.querySelectorAll('.board-card strong,.board-card .request-title,.board-card-title')){const label=e.textContent.trim();if(e.title!==label)e.title=label;if(e.getAttribute('aria-label')!==label)e.setAttribute('aria-label',label);}
  for(const p of document.querySelectorAll('.post>.body,.post>.post-content .body')){if(p.dataset.clampReady)continue;p.dataset.clampReady='true';const lh=parseFloat(getComputedStyle(p).lineHeight)||24;if(p.scrollHeight<=lh*6+2)continue;p.classList.add('post-collapsed');const b=document.createElement('button');b.type='button';b.className='post-expand';b.textContent='Ver mais';b.setAttribute('aria-expanded','false');b.onclick=()=>{const open=p.classList.toggle('post-collapsed')===false;b.textContent=open?'Ver menos':'Ver mais';b.setAttribute('aria-expanded',String(open));};p.after(b);}
  const nav=document.querySelector('.portal-nav-scroll');if(nav){const updateMore=()=>nav.closest('.main-nav')?.classList.toggle('has-more',nav.scrollTop+nav.clientHeight<nav.scrollHeight-2);if(!nav.dataset.bound){nav.dataset.bound='true';nav.addEventListener('scroll',updateMore,{passive:true});new ResizeObserver(()=>requestAnimationFrame(updateMore)).observe(nav);}updateMore();const active=nav.querySelector('[aria-current=page],.nav-item.active');
   if(active&&nav._visibleActive!==active){nav._visibleActive=active;const a=active.getBoundingClientRect(),n=nav.getBoundingClientRect();if(a.top<n.top)nav.scrollTop-=n.top-a.top;else if(a.bottom>n.bottom)nav.scrollTop+=a.bottom-n.bottom;}
   const nr=nav.getBoundingClientRect(),ar=active?.getBoundingClientRect();nav.classList.toggle('active-near-edge',!!ar&&ar.bottom>nr.bottom-24);
  }
  document.querySelectorAll('dialog').forEach(d=>{if(observers.has(d))return;const o=new MutationObserver(()=>window.dispatchEvent(new Event('dede-ready')));o.observe(d,{attributes:true,attributeFilter:['open']});observers.set(d,o);});
 }
 const schedule=()=>{if(!queued){queued=true;requestAnimationFrame(update);}};
 window.PortalResponsive=Object.freeze({decorateRails,refresh:schedule});
 document.addEventListener('click',e=>{const box=e.target.closest('.searchbox');if(box&&!e.target.matches('input'))box.querySelector('input')?.focus();});
 document.addEventListener('change',e=>{if(!e.target.matches('.mc-photo-picker input'))return;const box=e.target.closest('.mc-photo-field')?.querySelector('.mc-photo-previews');if(!box)return;box.querySelectorAll('img').forEach(i=>URL.revokeObjectURL(i.src));box.replaceChildren();for(const f of e.target.files){const img=document.createElement('img');img.src=URL.createObjectURL(f);img.alt=f.name;img.onload=()=>URL.revokeObjectURL(img.src);box.append(img);}});
 // Child-list changes update presentation once per frame. No body attribute scan.
 function start(){for(const id of ['main','app','mc-app','community','finance-app','consumption-app']){const root=document.getElementById(id);if(root)new MutationObserver(schedule).observe(root,{childList:true,subtree:true});}schedule();}
 document.addEventListener('DOMContentLoaded',start);window.addEventListener('hashchange',schedule);window.addEventListener('resize',schedule);
})();
