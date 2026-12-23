'use strict';
(() => {
  const header = 'Pedido de informação\n';
  function splitDraft(text) {
    if (!text.startsWith(header)) return { question: text, reference: '' };
    const lines = text.slice(header.length).split('\n');
    const reference = lines.length > 1 && lines.at(-1).startsWith('Referência: ')
      ? lines.pop().slice('Referência: '.length) : '';
    return { question: lines.join('\n'), reference };
  }

  function repliesByRequest(messages) {
    const authors = new Map();
    const replies = new Map();
    for (const message of messages) {
      if (message.id && !message.file && !message.removed && message.body?.startsWith(header)) authors.set(message.id, message.author);
    }
    for (const message of messages) {
      const requestId = message.reply?.id;
      if (!message.id || message.removed || message.reply?.unavailable || !authors.has(requestId) || message.author === authors.get(requestId)) continue;
      const count = (replies.get(requestId)?.count || 0) + 1;
      replies.set(requestId, { count, latestId: message.id });
    }
    return replies;
  }

  function syncResponseButton(button, reply) {
    button.hidden = !reply;
    if (!reply) {
      delete button.dataset.infoResponse;
      button.textContent = '';
      return;
    }
    if (button.dataset.infoResponse !== reply.latestId) button.dataset.infoResponse = reply.latestId;
    const label = reply.count === 1 ? 'Ver resposta' : 'Ver última de ' + reply.count + ' respostas';
    if (button.textContent !== label) button.textContent = label;
  }

  function actions(message, canAnswer, reply) {
    if (message.removed || !message.body?.startsWith(header)) return '';
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.infoStatus = '';
    syncResponseButton(button, reply);
    return '<div class="wa-info-actions">' + button.outerHTML +
      (canAnswer ? '<button type="button" data-info-answer>Responder ao pedido</button>' : '') + '</div>';
  }
  function body(message) {
    const linked=parent.PortalTalk?.linkedBody(document,message);
    if(linked)return linked;
    if (message.removed || !message.body?.startsWith(header)) return null;
    const { question, reference } = splitDraft(message.body);
    const paragraph = document.createElement('p');
    const title = document.createElement('strong');
    title.className = 'wa-info-heading';
    title.textContent = 'Pedido de informação';
    paragraph.append(title, document.createTextNode(question));
    if (reference) {
      const detail = document.createElement('small');
      detail.className = 'wa-info-reference';
      detail.textContent = 'Referência: ' + reference;
      paragraph.append(detail);
    }
    return paragraph;
  }
  const pendingPanel = '<details class="wa-info-pending" hidden><summary><b></b> <span></span></summary><ul aria-label="Pedidos sem resposta"></ul></details>';
  const pendingSignatures = new WeakMap();

  function syncPending(panel, messages, responses, myId) {
    if (!panel) return;
    const items = [];
    for (const m of messages) {
      if (!m.id || m.file || m.removed || responses.has(m.id) || !m.body?.startsWith(header)) continue;
      const {question, reference} = splitDraft(m.body);
      const author = m.author === myId ? 'Você' : m.author_name || m.name || 'Participante';
      items.push({id:m.id, author, question, reference});
    }
    const signature = JSON.stringify(items);
    if (pendingSignatures.get(panel) === signature) return;
    pendingSignatures.set(panel, signature);
    const summary = panel.querySelector('summary'), list = panel.querySelector('ul');
    const focus = panel.contains(document.activeElement), focusedId = document.activeElement?.dataset.infoJump;
    const previousTop = list.scrollTop;
    summary.querySelector('b').textContent = String(items.length);
    summary.querySelector('span').textContent = items.length === 1 ? 'pedido sem resposta' : 'pedidos sem resposta';
    function paint() {
      panel.ontoggle = null;
      const children = items.map(({id, author, question, reference}) => {
        const item = document.createElement('li'), button = document.createElement('button');
        button.type = 'button';
        button.dataset.infoJump = id;
        const label = document.createElement('strong'), text = document.createElement('span');
        label.textContent = author;
        text.textContent = question;
        button.append(label, text);
        if (reference) {
          const ref = document.createElement('small');
          ref.textContent = 'Referência: ' + reference;
          button.append(ref);
        }
        item.append(button);
        return item;
      });
      list.replaceChildren(...children);
      list.scrollTop = previousTop;
      if (focusedId) (list.querySelector('[data-info-jump="' + CSS.escape(focusedId) + '"]') || summary).focus({preventScroll:true});
    }
    panel.hidden = !items.length;
    panel.ontoggle = null;
    if (panel.hidden) {
      list.replaceChildren();
      panel.open = false;
      if (focus) {
        const chat = panel.closest('.v3-wa-chat-inner');
        (chat?.querySelector('#v3-wa-compose-input') || chat?.querySelector('.v3-wa-back-btn'))?.focus({preventScroll:true});
      }
    } else if (panel.open) {
      paint();
    } else {
      list.replaceChildren();
      panel.ontoggle = () => { if (panel.open) paint(); };
    }
  }

  window.PortalChatInformation = { actions, repliesByRequest, syncResponseButton, body, pendingPanel, syncPending };

  function openRequest(form) {
    const input = form.querySelector('#v3-wa-compose-input');
    const view = form.closest('#v3-atendimentos-view');
    if (!input || !view || input.readOnly || form.querySelector('[type=submit]')?.disabled) return;
    const context = form.dataset.waContext;
    const originalText = input.value;
    const currentForm = () => view.querySelector('#v3-wa-compose-form');
    const receiver = form.closest('.v3-wa-chat-inner')?.querySelector('.v3-wa-chat-title h2')?.textContent.trim();
    if (!receiver || document.querySelector('.wa-info-dialog')) return;

    const dialog = document.createElement('dialog');
    dialog.className = 'wa-info-dialog';
    dialog.setAttribute('aria-labelledby', 'wa-info-title');
    dialog.innerHTML = `<form>
      <header><h2 id="wa-info-title">Pedir informação</h2><p>Para <strong data-info-recipient></strong></p></header>
      <label>O que você precisa saber?<textarea name="question" rows="3" required autofocus></textarea></label>
      <label>Referência (opcional)<input name="reference" maxlength="180" placeholder="Pedido, nota ou protocolo"></label>
      <p role="alert" hidden></p>
      <footer><button type="button" data-info-cancel>Cancelar</button><button type="submit">Usar na conversa</button></footer>
    </form>`;
    const fields = dialog.querySelector('form');
    const { question, reference } = splitDraft(originalText);
    fields.elements.question.value = question;
    fields.elements.question.maxLength = input.maxLength;
    fields.elements.reference.value = reference;
    dialog.querySelector('[data-info-recipient]').textContent = receiver;
    const alert = dialog.querySelector('[role=alert]');
    let applied = false;
    dialog.addEventListener('close', () => {
      dialog.remove();
      const current = currentForm();
      if (current?.dataset.waContext === context) {
        current.querySelector(applied ? '#v3-wa-compose-input' : '.v3-wa-clip>summary')?.focus();
      }
    }, {once:true});
    dialog.querySelector('[data-info-cancel]').onclick = () => dialog.close();
    fields.onsubmit = event => {
      event.preventDefault();
      const current = currentForm(), field = current?.querySelector('textarea');
      const fail = message => { alert.textContent = message; alert.hidden = false; };
      if (!view.isConnected || current?.dataset.waContext !== context || !field || field.value !== originalText ||
          field.readOnly || current.querySelector('[type=submit]')?.disabled || !current.getClientRects().length) {
        fail('A conversa mudou. Cancele e confira o destinatário antes de continuar.');
        return;
      }
      const question = fields.elements.question.value.trim(), reference = fields.elements.reference.value.trim();
      if (!question) { fail('Escreva a pergunta.'); fields.elements.question.focus(); return; }
      const text = header + question + (reference ? '\nReferência: ' + reference : '');
      if (text.length > field.maxLength) { fail('Encurte o texto para caber no limite da mensagem.'); return; }
      field.value = text;
      field.dispatchEvent(new Event('input', { bubbles:true }));
      applied = true;
      dialog.close();
    };
    document.body.append(dialog);
    dialog.showModal();
  }
  document.addEventListener('click', e => {
    const open = e.target.closest?.('[data-info-open]');
    if (open) {const mais=open.closest('details');if(mais)mais.open=false;openRequest(open.form||mais?.closest('form'));}
    const answer = e.target.closest?.('[data-info-answer]');
    if (answer) answer.closest('[data-wa-message-id]')?.querySelector('.wa-quick-reply')?.click();
  });
})();
