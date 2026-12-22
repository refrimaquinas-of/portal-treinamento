'use strict';
window.CommercialUnitCards = (() => {
  const building = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M10 12h4M10 8h4M14 21v-3a2 2 0 0 0-4 0v3M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16"/></svg>';
  function grid(units, { destination, selected } = {}) {
    const list = document.createElement('div');
    list.className = 'cu-card-grid';
    for (const [id, name] of Object.entries(units)) {
      const card = document.createElement(destination ? 'a' : 'label');
      card.className = 'cu-store-card';
      card.dataset.store = id;
      const top = document.createElement('span');
      top.className = 'cu-store-top';
      const icon = document.createElement('span');
      icon.className = 'cu-building';
      icon.setAttribute('aria-hidden', 'true');
      icon.innerHTML = building;
      top.append(icon);
      const mark = document.createElement('span');
      mark.className = 'cu-mark';
      mark.setAttribute('aria-hidden', 'true');
      top.append(mark);

      const title = document.createElement('span');
      title.className = 'cu-store-name';
      title.textContent = name;

      card.append(top, title);
      if (destination) {
        card.href = destination(id);
      } else {
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'unit';
        input.value = id;
        input.required = true;
        input.defaultChecked = selected === id;
        card.prepend(input);
      }
      list.append(card);
    }
    return list;
  }
  return { grid };
})();
