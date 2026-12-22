'use strict';
window.CommercialClientWallet = (() => {
  const money = new Intl.NumberFormat('pt-BR', {style:'currency',currency:'BRL'});
  const extractedAt = new Intl.DateTimeFormat('pt-BR',{dateStyle:'short',timeStyle:'short'});
  const warehouseTime = new Intl.DateTimeFormat('pt-BR',{
    timeZone:'America/Belem',dateStyle:'short',timeStyle:'short'
  });
  function documentLabel(value) {
    if (!value) return '';
    if (value.length===11) return 'CPF '+value.replace(/^(...)(...)(...)(..)$/, '$1.$2.$3-$4');
    return 'CNPJ '+value.replace(/^(..)(...)(...)(....)(..)$/, '$1.$2.$3/$4-$5');
  }
  function build(doc, consult, openDesk, initial={}) {
    const root = doc.createElement('section');
    root.className = 'cu-wallet';
    function el(tag,text,cls) {
      const item = doc.createElement(tag);
      if (text !== undefined) item.textContent=text;
      if (cls) item.className=cls;
      return item;
    }
    const form=el('form'), label=el('label','Buscar cliente'), field=el('input');
    field.type='search'; field.maxLength=180; field.placeholder='Nome, código ou CPF/CNPJ'; field.autocomplete='off';
    label.append(field);
    const search=el('button','Buscar','btn primary');
    search.type='submit'; form.append(label,search);
    const status=el('p',undefined,'cu-wallet-status'); status.setAttribute('role','status');
    const list=el('ul',undefined,'cu-wallet-results'), detail=el('section'), stamp=el('small');
    const retry=el('button','Tentar novamente','btn cu-wallet-retry');
    retry.type='button';
    retry.hidden=true;
    retry.onclick=()=>void read({focusHeading:Boolean(code)});
    detail.hidden=true;
    root.append(form,stamp,status,retry,list,detail);
    let pending=null, timer=null, query='', code=initial.code||'', page=1, asOf='', drawnVersion='';
    let orderNumber=initial.orderNumber||'', orderQuery='', orderSection='sale';
    const dateLabel=value=>value.split('-').reverse().join('/');
    const price=value=>money.format(value/100);
    function cancel() { pending?.abort(); pending=null; root.removeAttribute('aria-busy'); }
    function clear() {
      drawnVersion=''; stamp.textContent='';
      list.replaceChildren(); detail.replaceChildren();
      form.hidden=Boolean(code); list.hidden=Boolean(code); detail.hidden=!code;
      if (code) {
        const back=el('button',orderNumber?'Voltar aos pedidos':'Voltar à busca','btn');
        back.type='button'; back.onclick=orderNumber?()=>{
          const focusOrder=orderNumber;
          orderNumber=''; void read({focusOrder});
        }:backToList;
        detail.append(back);
      }
    }
    function backToList() {
      const focusCode=code;
      code=''; orderNumber=''; orderQuery=''; page=1; asOf=''; field.value=query;
      void read({focusCode});
    }
    function showResults(data,focusCode) {
      status.textContent=data.more?'Primeiros 30 resultados. Refine a busca.':data.clients.length ?
        (data.clients.length===1?'1 cliente encontrado.':data.clients.length+' clientes encontrados.') :
        (query?'Nenhum cliente encontrado nesta carteira.':'Nenhum cliente nesta carteira.');
      let selected;
      for (const client of data.clients) {
        const row=el('li'), btn=el('button');
        btn.type='button'; btn.append(el('strong',client.name),el('small','Código '+client.code));
        btn.onclick=()=>{ code=client.code; page=1; asOf=''; void read({focusHeading:true}); };
        row.append(btn); list.append(row);
        if (client.code===focusCode) selected=btn;
      }
      if (focusCode) (selected || field).focus();
    }
    function showOrder(data,focusHeading) {
      const {order,client,details:info}=data;
      const heading=el('h3','Pedido '+order.number);
      heading.tabIndex=-1;
      const mast=el('div',undefined,'cu-order-mast');
      const identity=el('div',undefined,'cu-order-identity');
      identity.append(heading,el('p',client.name),el('small',dateLabel(order.day)+' · '+order.status));
      const total=el('div',undefined,'cu-order-grand-total');
      total.append(el('small','Total do pedido'),el('strong',price(order.cents)));
      mast.append(identity,total);detail.append(mast);
      const nav=el('div',undefined,'cu-order-nav');
      nav.setAttribute('role','group');nav.setAttribute('aria-label','Partes do pedido');
      const sections=new Map();
      const buttons=new Map();
      const renderOnce=new Map();
      function activate(id) {
        orderSection=id;
        if (renderOnce.has(id)) {
          renderOnce.get(id)();renderOnce.delete(id);
        }
        for (const [key,panel] of sections) {
          panel.hidden=key!==id;buttons.get(key).setAttribute('aria-pressed',String(key===id));
        }
      }
      detail.append(nav);
      for (const [id,title] of [['sale','Resumo'],['items','Itens'],['delivery','Entrega'],['fiscal','Notas fiscais']]) {
        const btn=el('button',title,'btn'); btn.type='button';btn.onclick=()=>activate(id);
        const panel=el('section',undefined,'cu-order-panel');
        panel.setAttribute('aria-label',title); sections.set(id,panel);buttons.set(id,btn);
        nav.append(btn);detail.append(panel);
      }
      function group(panel,title,fields) {
        const dl=el('dl',undefined,'cu-order-fields');
        for (const [label,value] of fields) {
          if (value==null) continue;
          const pair=el('div'); pair.append(el('dt',label),el('dd',String(value))); dl.append(pair);
        }
        if (dl.childElementCount) panel.append(el('h4',title),dl);
      }
      const cash=value=>value==null ? undefined : price(value);
      const overview=sections.get('sale');
      group(overview,'Acompanhamento',[
        ['Motivo da pendência',info.holdReason],['Separação e conferência',info.warehouseStage],
        ['Entrega',info.deliveryStatus || 'Sem informação na extração'],
        ['Notas relacionadas',info.invoices?.length ?? 'Sem informação na extração']
      ]);
      group(overview,'Condições da venda',[
        ['Orçamento de origem',info.quote],['Filial de venda',info.saleBranch],['Forma de pagamento',info.paymentMethod],
        ['Plano de pagamento',info.paymentPlan],['Entrada',cash(info.depositCents)]
      ]);
      function renderItems() {
        if (info.items?.length) {
          const items=el('ul',undefined,'cu-order-lines');
          for (const line of info.items) {
            const item=el('li'),description=el('div',undefined,'cu-line-description');
            const quantity=value=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:12}).format(value)+(line.unit?'\u00a0'+line.unit:'');
            description.append(el('strong',line.name),el('small','Cód. '+line.code+' · Pedido '+quantity(line.quantity)));
            const progress=[];
            if (line.invoicedQuantity!=null) progress.push('Faturado '+quantity(line.invoicedQuantity));
            if (line.deliveredQuantity!=null) progress.push('Entregue '+quantity(line.deliveredQuantity));
            if (progress.length) description.append(el('small',progress.join(' · ')));
            const row=el('div',undefined,'cu-document-line');row.append(description);
            const amounts=el('dl',undefined,'cu-line-amounts');
            for (const [label,cents] of [['Unitário',line.unitCents],['Desconto',line.discountCents],['Total do item',line.lineCents]]) {
              if (cents==null) continue;
              const pair=el('div');pair.append(el('dt',label),el('dd',price(cents)));
              if (label==='Total do item') pair.className='cu-line-total';
              amounts.append(pair);
            }
            if (amounts.childElementCount) row.append(amounts);
            item.append(row);
            items.append(item);
          }
          sections.get('items').append(el('h4','Itens do pedido'),items);
        } else sections.get('items').append(el('p',info.items?'Nenhum item relacionado nesta extração.':'Itens indisponíveis nesta extração.'));
      }
      renderOnce.set('items',renderItems);
      sections.get('delivery').append(el('h4','Entrega'),el('p',info.deliveryStatus || 'Situação da entrega indisponível nesta extração.'));
      let freight=cash(info.freightCents);
      if (info.freightPending===true) freight='A confirmar'+(freight?' · '+freight+' registrado':'');
      else if (info.freightCents===0 && info.freightPending===undefined) freight+=' registrado · confirmação indisponível';
      group(sections.get('delivery'),'Dados de expedição',[
        ['Separação e conferência',info.warehouseStage],
        ['Previsão de entrega',info.expectedDeliveryDate && dateLabel(info.expectedDeliveryDate)],
        ['Entrega realizada em',info.deliveryDate && dateLabel(info.deliveryDate)],['Filial de retirada',info.pickupBranch],
        ['Tipo de frete',info.freightType],['Transportadora',info.carrier],['Valor do frete',freight],
        ['Observação de entrega',info.deliveryNote],['Observação interna do depósito',info.warehouseNote]
      ]);
      if (info.warehouseWork) {
        const work = info.warehouseWork;
        const localTime = value => value && warehouseTime.format(new Date(value));
        group(sections.get('delivery'),'Horários do depósito · hora da loja',[
          ['Início da separação',localTime(work.pickingStartedAt)],['Fim da separação',localTime(work.pickingEndedAt)],
          ['Início da conferência',localTime(work.checkingStartedAt)],['Fim da conferência',localTime(work.checkingEndedAt)]
        ]);
        group(sections.get('delivery'),'Encaminhamento do pedido',[
          ['Volumes',work.volumes],['Caixa',work.box],['Palete',work.pallet],['Destino para faturamento',work.billingDestination]
        ]);
      }
      function renderFiscal() {
        const fiscal=sections.get('fiscal');fiscal.append(el('h4','Notas fiscais de saída'));
        if (info.invoices?.length) {
          const notes=el('ul',undefined,'cu-order-lines');
          for (const note of info.invoices) {
            const item=el('li');
            const row=el('div',undefined,'cu-document-line'),description=el('div',undefined,'cu-line-description');
            description.append(el('strong','NF '+note.number+' · Série '+note.series),el('span',note.status || 'Situação fiscal indisponível na extração'));
            if (note.processingQueue) description.append(el('small','Processamento · '+note.processingQueue));
            description.append(el('small',[note.issuer,note.date && dateLabel(note.date)].filter(Boolean).join(' · ')));
            row.append(description);
            if (note.totalCents!=null) {
              const amount=el('div',undefined,'cu-note-total');
              amount.append(el('small','Valor da nota'),el('strong',price(note.totalCents)));row.append(amount);
            }
            item.append(row);
            if (note.key) {
              const key=el('details'),summary=el('summary','Chave de acesso'); key.append(summary,el('code',note.key));item.append(key);
            }
            notes.append(item);
          }
          fiscal.append(notes);
        } else fiscal.append(el('p',info.invoices?'Nenhuma nota relacionada nesta extração.':'Dados fiscais indisponíveis nesta extração.'));
      }
      renderOnce.set('fiscal',renderFiscal);
      activate(orderSection);
      status.textContent='';
      if (focusHeading) heading.focus();
    }
    function showCard(data,focusHeading,focusOrder,focusResults) {
      page=data.page;
      const client=data.client, heading=el('h3',client.name);
      heading.tabIndex=-1;
      const info=el('p',['Código '+client.code,documentLabel(client.document)].filter(Boolean).join(' · '));
      detail.append(heading,info);
      if(openDesk){
        const sales=el('button','Orçamentos e contatos','btn');
        sales.type='button';sales.onclick=()=>openDesk(client.code);detail.append(sales);
      }
      detail.append(el('h4','Histórico de pedidos'));
      const refForm=el('form'),refLabel=el('label','Localizar pedido, orçamento ou nota'),refInput=el('input');
      refInput.type='search'; refInput.maxLength=48; refInput.placeholder='Número ou chave';
      refInput.value=orderQuery; refLabel.append(refInput);
      const find=el('button','Localizar','btn');find.type='submit';refForm.append(refLabel,find);
      refForm.onsubmit=event=>{event.preventDefault();orderQuery=refInput.value.trim();page=1;void read({focusResults:true});};
      detail.append(refForm);
      const orders=el('ul',undefined,'cu-wallet-orders');
      for(const order of data.orders) {
        const row=el('li');
        const open=el('button'); open.type='button'; open.dataset.number=order.number;
        open.append(el('strong','Pedido '+order.number),el('span',price(order.cents),'cu-order-price'),
          el('small',dateLabel(order.day)+' · '+order.status));
        open.onclick=()=>{orderNumber=order.number;orderSection='sale';void read({focusHeading:true});}; row.append(open);orders.append(row);
      }
      const tools=el('div',undefined,'cu-order-count');
      const start=(page-1)*10+1;
      const count=data.total===1?'1 pedido':start+'–'+(start+orders.children.length-1)+' de '+data.total+' pedidos';
      tools.append(el('p',data.total?count:orderQuery?'Nenhum pedido com essa referência.':'Nenhum pedido nesta extração.'));
      if (orderQuery) {
        const reset=el('button','Limpar','btn'); reset.type='button';
        reset.setAttribute('aria-label','Limpar filtro de pedido');
        reset.onclick=()=>{orderQuery='';page=1;void read({focusResults:true});};tools.append(reset);
      }
      detail.append(tools);
      if (data.total) detail.append(orders);
      if (data.total>10) {
        const nav=el('nav',undefined,'cu-wallet-pages');
        nav.setAttribute('aria-label','Páginas do histórico de pedidos');
        for(const [title,dest] of [['Página anterior',page-1],['Próxima página',page+1]]) {
          const button=el('button',title,'btn');
          button.type='button'; button.disabled=dest<1 || dest>Math.ceil(data.total/10);
          button.onclick=()=>{ page=dest; void read({focusResults:true}); };
          nav.append(button);
        }
        detail.append(nav);
      }
      status.textContent=data.reset?'A carteira foi atualizada. O histórico voltou à primeira página.':'';
      if (focusHeading) heading.focus();
      if (focusOrder) (Array.from(orders.querySelectorAll('button')).find(b=>b.dataset.number===focusOrder) || heading).focus();
      if (focusResults) (orders.querySelector('button') || refInput).focus();
    }
    function updateStamp(data) {
      const age=Math.max(0,Math.floor((Date.parse(data.checkedAt)-Date.parse(data.asOf))/86400000));
      const duration=age ? 'há '+age+(age===1?' dia':' dias') : 'há menos de 24 h';
      stamp.textContent='Extração em '+extractedAt.format(new Date(data.asOf))+' · '+duration;
    }
    async function read({background=false,focusCode,focusHeading=false,focusOrder,focusResults=false}={}) {
      if (doc.hidden || (background && pending)) return;
      cancel();
      const request=new AbortController();
      pending=request;
      retry.hidden=true;
      const deadline=doc.defaultView.setTimeout(()=>request.abort(),15000);
      const payload=orderNumber?{code,orderNumber}:code?{code,page,asOf,orderQuery}:{query};
      if (background && drawnVersion) payload.ifUnchangedSince=drawnVersion;
      else {
        clear();
        status.textContent='Consultando carteira…'; root.setAttribute('aria-busy','true');
      }
      try {
        const data=await consult(payload,request.signal);
        if (request!==pending) return;
        if (typeof data?.available !== 'boolean') throw Error('Resposta de consulta incompleta.');
        if (!data.available) {
          code=''; orderNumber=''; orderQuery=''; asOf=''; page=1; clear();
          status.textContent='A carteira de clientes desta unidade ainda não foi carregada.'; return;
        }
        asOf=data.asOf;
        if (!data.unchanged) {
          const ref=background && !orderNumber && code && detail.querySelector('input[type="search"]');
          const draft=ref && {value:ref.value,focused:doc.activeElement===ref,start:ref.selectionStart,end:ref.selectionEnd};
          clear();
          if (orderNumber) showOrder(data,focusHeading);
          else if (code) showCard(data,focusHeading,focusOrder,focusResults);
          else showResults(data,focusCode);
          if (draft) {
            const input=detail.querySelector('input[type="search"]');input.value=draft.value;
            if (draft.focused) {input.focus({preventScroll:true});input.setSelectionRange(draft.start,draft.end);}
          }
          drawnVersion=data.asOf;
        }
        updateStamp(data);
      } catch (error) {
        if (request!==pending) return;
        if (error.status===401 || error.status===403) {
          code=''; orderNumber=''; orderQuery=''; asOf=''; page=1; field.value=''; query='';
        }
        clear();
        const transient=!error.status || error.status>=500 || error.status===408 || error.status===429;
        retry.hidden=!transient;
        if (request.signal.aborted) status.textContent='A consulta demorou mais que o esperado.';
        else if (transient) status.textContent='A carteira está temporariamente indisponível.';
        else status.textContent=error.message;
      } finally {
        doc.defaultView.clearTimeout(deadline);
        if (request===pending) { pending=null; root.removeAttribute('aria-busy'); syncSearchFields(); }
      }
    }
    let syncSearchFields=()=>{};
    function searchInput(event) {
      if (event.target.matches('input[type="search"]')) syncSearchFields();
    }
    function visibility() {
      if (doc.hidden) { cancel(); clear(); retry.hidden=true; status.textContent=''; syncSearchFields(); }
      else void read();
    }
    function online() {
      if (!retry.hidden && !pending) void read();
    }
    form.onsubmit=event=>{ event.preventDefault(); query=field.value.trim(); void read(); };
    return {
      root,
      start(onSearchFieldsChanged=()=>{}) {
        syncSearchFields=onSearchFieldsChanged;
        root.addEventListener('input',searchInput);
        doc.addEventListener('visibilitychange',visibility);
        doc.defaultView.addEventListener('online',online);
        timer=doc.defaultView.setInterval(()=>void read({background:true}),30000);
        return read();
      },
      close() {
        root.removeEventListener('input',searchInput); syncSearchFields=()=>{};
        doc.defaultView.removeEventListener('online',online);
        doc.removeEventListener('visibilitychange',visibility); doc.defaultView.clearInterval(timer); cancel();
      }
    };
  }
  return {build};
})();
