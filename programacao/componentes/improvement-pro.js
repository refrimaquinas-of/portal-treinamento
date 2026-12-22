(function () {
  'use strict';

  var rafId = 0;
  var timerId = 0;

  function syncSetupSteps() {
    var setup = document.querySelector('.mc-setup');
    if (!setup) return;
    var sets = setup.querySelectorAll('fieldset');
    for (var i = 0; i < sets.length; i += 1) {
      var step = String(i + 1);
      var lg = sets[i].querySelector('legend');
      if (lg && lg.getAttribute('data-pro-step') !== step) {
        lg.setAttribute('data-pro-step', step);
      }
    }
  }

  function resolveRowState(row) {
    var checked = row.querySelector('button.mc-choice[aria-checked="true"]');
    if (!checked) return 'pending';
    var tone = checked.getAttribute('data-tone') || '';
    if (tone === 'green') return 'ok';
    if (tone === 'orange' || tone === 'amber') return 'partial';
    if (tone === 'red') return 'issue';
    if (tone === 'neutral') return 'na';
    return 'pending';
  }

  function syncChecklistDialog() {
    var dialog = document.getElementById('mc-checklist');
    if (!dialog || !dialog.hasAttribute('open')) return;

    var rows = dialog.querySelectorAll('.mc-sheet-row');
    var answered = 0;
    var issues = 0;
    for (var i = 0; i < rows.length; i += 1) {
      var row = rows[i];
      var state = resolveRowState(row);
      if (state !== 'pending') answered += 1;
      if (state === 'issue' || state === 'partial') issues += 1;
      if (row.getAttribute('data-pro-row-state') !== state) {
        row.setAttribute('data-pro-row-state', state);
      }
      var hasMissing = row.classList.contains('mc-missing-evidence');
      if (hasMissing) {
        if (row.getAttribute('data-pro-missing') !== '1') row.setAttribute('data-pro-missing', '1');
      } else if (row.hasAttribute('data-pro-missing')) {
        row.removeAttribute('data-pro-missing');
      }
    }

    var sections = dialog.querySelectorAll('.mc-sheet-category[data-cat]');
    var tabButtons = dialog.querySelectorAll('.mc-category-tabs button[data-category]');
    for (var s = 0; s < sections.length; s += 1) {
      var sec = sections[s];
      var catId = sec.getAttribute('data-cat');
      var secRows = sec.querySelectorAll('.mc-sheet-row');
      var secDone = 0;
      var secIssue = 0;
      for (var r = 0; r < secRows.length; r += 1) {
        var st = secRows[r].getAttribute('data-pro-row-state');
        if (st && st !== 'pending') secDone += 1;
        if (st === 'issue' || st === 'partial') secIssue += 1;
      }
      var catState = 'empty';
      if (secIssue > 0) catState = 'issues';
      else if (secRows.length > 0 && secDone === secRows.length) catState = 'done';
      else if (secDone > 0) catState = 'partial';

      for (var b = 0; b < tabButtons.length; b += 1) {
        if (tabButtons[b].getAttribute('data-category') === catId) {
          if (tabButtons[b].getAttribute('data-pro-cat-state') !== catState) {
            tabButtons[b].setAttribute('data-pro-cat-state', catState);
          }
          break;
        }
      }
    }

    var top = dialog.querySelector('.mc-top');
    if (top) {
      var actions = top.querySelector('.mc-actions') || top;
      var pill = top.querySelector('.mc-pro-live-pill');
      if (!pill) {
        pill = document.createElement('span');
        pill.className = 'mc-pro-live-pill';
        actions.insertBefore(pill, actions.firstChild);
      }
      var total = rows.length || 64;
      var pct = total ? Math.round((answered / total) * 100) : 0;
      var label = answered + '/' + total + ' itens · ' + pct + '%';
      if (issues > 0) label += ' · ' + issues + (issues === 1 ? ' desvio' : ' desvios');
      if (pill.textContent !== label) pill.textContent = label;
      var toneAttr = issues > 0 ? 'warn' : (answered === total && total > 0 ? 'done' : 'idle');
      if (pill.getAttribute('data-tone') !== toneAttr) pill.setAttribute('data-tone', toneAttr);
    }
  }

  function applyEnhancements() {
    rafId = 0;
    syncSetupSteps();
    syncChecklistDialog();
  }

  function schedule() {
    if (!rafId) rafId = window.requestAnimationFrame(applyEnhancements);
    if (timerId) window.clearTimeout(timerId);
    timerId = window.setTimeout(applyEnhancements, 45);
  }

  var observer = new MutationObserver(schedule);
  observer.observe(document.body || document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['open', 'aria-checked', 'aria-pressed', 'aria-current', 'class']
  });

  document.addEventListener('click', schedule, true);
  document.addEventListener('input', schedule, true);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule, { once: true });
  } else {
    schedule();
  }
})();

// Ao abrir uma confirmação sobre a preparação, o WebKit pode rolar a página
// externa para o foco interno. Preserve só a posição anterior à primeira janela.
(() => {
  const frame = window.frameElement;
  if (frame?.id !== 'improvement-frame') return;
  const host = window.parent;
  let candidate, origin, release;
  const snapshot = () => ({
    x: host.scrollX, y: host.scrollY, width: host.innerWidth,
    route: host.location.href, time: performance.now()
  });
  function gesture() {
    release?.();
    if (!origin && !frame.dataset.modal) candidate = snapshot();
  }
  function sync() {
    if (frame.dataset.modal === 'open') {
      release?.();
      if (!origin) origin = candidate && performance.now() - candidate.time < 1500 ? candidate : snapshot();
      candidate = null;
      return;
    }
    if (!origin) return;
    const start = origin;
    origin = null;
    const abort = new AbortController();
    let tick = 0;
    const stop = () => {
      abort.abort();
      window.clearTimeout(timeout);
      window.cancelAnimationFrame(tick);
      release = null;
    };
    const timeout = window.setTimeout(stop, 650);
    release = stop;
    const align = () => {
      tick = 0;
      if (!frame.isConnected || frame.hidden || frame.contentDocument !== document ||
          host.location.href !== start.route || host.innerWidth !== start.width ||
          frame.dataset.modal || host.document.querySelector('dialog:modal')) return stop();
      if (host.scrollY !== start.y || host.scrollX !== start.x)
        host.scrollTo({left:start.x,top:start.y,behavior:'instant'});
    };
    function schedule() { if (!tick) tick = window.requestAnimationFrame(align); }
    for (const type of ['scroll','resize']) host.addEventListener(type,schedule,{passive:true,signal:abort.signal});
    schedule();
  }
  const observer = new MutationObserver(sync);
  observer.observe(frame,{attributes:true,attributeFilter:['data-modal']});
  const lifetime = new AbortController();
  for (const target of [window,host]) for (const type of ['pointerdown','touchstart','keydown','wheel'])
    target.addEventListener(type,gesture,{passive:true,capture:true,signal:lifetime.signal});
  addEventListener('pagehide',event=>{
    release?.();
    if (!event.persisted) { observer.disconnect(); lifetime.abort(); }
  });
})();
