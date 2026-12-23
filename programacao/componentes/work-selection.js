'use strict';
(()=>{
  // A lista de origem fornece apenas registros já autorizados e carregados.
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fold=x=>String(x||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
  const count=(n,s,p)=>n+' '+(n===1?s:p);
  const day=x=>/^\d{4}-\d{2}-\d{2}/.test(x)?x.slice(0,10).split('-').reverse().join('/'):'';
  const local=x=>x&&Number.isFinite(Date.parse(x))?new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo'}).format(new Date(x)):'';
  const icon=kind=>'<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+({
    pick:'M14 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8 M8 11l4 4 9-11',
    repeat:'M4 11V9a4 4 0 0 1 4-4h11m-3-3 3 3-3 3m4 5v2a4 4 0 0 1-4 4H5m3-3-3 3 3 3',
    trash:'M3 6h18M9 6V3h6v3m-9 0 1 15h10l1-15M10 10v7m4-7v7',
    search:'M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0ZM15 15l6 6'
  })[kind]+'"/></svg>';
  const eligible=it=>it.kind==='request'?true:it.kind==='task'?it.raw?.canDelete&&it.raw.taskScope==='department':it.kind==='checklist'&&it.raw?.canDelete;
  const badge=(kind,txt)=>'<button type="button" class="wp-launch" data-work-pick="'+kind+'">'+icon(kind)+esc(txt)+'</button>';
  const toolbar=(rows,repeat=false,partial=false)=>{
    const amount=rows.filter(eligible).length;
    if(!amount&&!repeat)return '';
    return '<div class="wp-tools" role="group" aria-label="Organizar atividades">'+
      (amount?badge('pick','Selecionar meus envios ('+amount+')'):'')+(repeat?badge('repeat','Envios automáticos'):'')+
      (partial&&amount?'<small>Seleção entre os itens carregados.</small>':'')+'</div>'
  };
  function entry(it){
    const r=it.raw,task=it.kind==='task',kind=it.kind==='request'?'request':task?'task':'run';
    const date=kind!=='run'?local(r.created):r.day;
    const info=[r.branch||r.data?.branch,(task?r.recipientNames:r.participantNames)?.join(', ')||r.visibilityLabel||it.visibilityLabel||r.assigneeName].filter(Boolean).join(' · ');
    const title=r.title||it.title;
    const status=it.statusLabel||r.status;
    return {id:r.id,kind,title,info,status,statusCode:r.status,date,progress:r.status!=='pending'||r.version>1||r.updated!==r.created||!!r.progress?.answered||!!r.progress?.issues,
      version:r.version,updated:r.updated,issueVersion:r.issueVersion,text:fold([title,info,status,day(date),r.department,task?'tarefa':'checklist'].join(' '))}
  }
  function itemLine(it){
    const type=it.schedule?'Desde':it.kind==='request'?'Solicitação':it.kind==='run'?'Checklist':'Tarefa';
    return '<span class="wp-name"><strong>'+esc(it.title)+'</strong><small>'+esc(it.info)+'</small><small>'+esc([it.schedule?'Desde '+day(it.date):type,it.schedule?'':day(it.date),it.status].filter(Boolean).join(' · '))+'</small></span>'
  }
  function shell(opts,title){
    const {dialog,show,close,toast,refresh}=opts;
    const foot='<div class="wp-foot"></div>';
    show(title,'<div class="wp-main"></div>',foot);
    const body=dialog.querySelector('.wp-main'),bar=dialog.querySelector('.wp-foot');
    const head=dialog.querySelector('header h2'),dismiss=dialog.querySelector('header button');
    let busy=false;
    const cancel=e=>{if(busy){e.preventDefault();e.stopImmediatePropagation()}};
    dialog.addEventListener('cancel',cancel,true);
    dialog.addEventListener('close',()=>dialog.removeEventListener('cancel',cancel,true),{once:true});
    const step=(name,html,actions)=>{
      head.textContent=name;body.innerHTML=html;
      bar.innerHTML='<span role="alert"></span>'+actions;
      body.scrollTop=0;body.parentElement.scrollTop=0;
      opts.fit?.()
    };
    const status=msg=>{bar.querySelector('[role=alert]').textContent=msg};
    const act=(key,txt,cls='')=>'<button class="'+cls+'" type="button" data-wp="'+key+'">'+txt+'</button>';
    const focus=s=>dialog.querySelector(s)?.focus({preventScroll:true});
    function lock(v){
      busy=v;dismiss.disabled=v;body.inert=v;bar.inert=v;
      dialog.setAttribute('aria-busy',String(v))
    }
    async function submit(fn,success){
      if(busy||!dialog.open)return;
      lock(true);status('Atualizando…');
      try{
        await fn()
      }catch(e){
        if(!body.isConnected||!dialog.open)return;
        lock(false);
        if([403,404,409].includes(e.status)){
          step('Confira a lista novamente','<div class="wp-tip">Uma atividade mudou ou ficou indisponível. Nenhuma alteração deste envio foi aplicada.</div>',act('refresh','Atualizar lista','wp-go'));
          bar.querySelector('[data-wp=refresh]').onclick=async()=>{close();try{await refresh()}catch{toast('Não foi possível atualizar a lista. Abra a aba outra vez.')}};
          focus('[data-wp=refresh]')
        }else status(e.message||'Confira a conexão e tente novamente.');
        return
      }
      if(!body.isConnected)return;
      lock(false);close();
      try{await refresh();toast(success)}catch{toast(success+' Atualize a lista para conferir.')}
    }
    return {body,bar,step,status,act,focus,submit}
  }
  function pick(opts){
    const rows=opts.rows.filter(eligible).map(entry);
    if(!rows.length)return;
    const {body,bar,step,status,act,focus,submit}=shell(opts,'Selecionar atividades');
    const tasks=rows.some(r=>r.kind==='task'),checks=rows.some(r=>r.kind==='run');
    const orders=rows.every(r=>r.kind==='request');const heading=orders?'Selecionar minhas solicitações':tasks&&checks?'Selecionar atividades':tasks?'Selecionar tarefas':'Selecionar checklists';
    const now=local(new Date().toISOString());
    const selected=new Set(),limit=100;
    let term='',subset='all',lastTop=0;
    const list=()=>body.querySelector('.wp-list');
    function choose(){
      step(heading,
        '<div class="wp-query"><label>'+icon('search')+'<input type="search" maxlength="160" placeholder="Nome, pessoa ou data" aria-label="Buscar por nome, pessoa ou data" value="'+esc(term)+'"></label>'+
        '<div class="wp-status"><select aria-label="Filtrar atividades">'+[['all','Todas'],['old','Pendentes de dias anteriores'],['before','Antes de hoje'],['pending','Pendentes'],['done','Concluídas'],...(checks&&tasks?[['task','Tarefas'],['run','Checklists']]:[])].map(([key,name])=>'<option value="'+key+'"'+(key===subset?' selected':'')+'>'+name+'</option>').join('')+'</select><svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 6l4 4 4-4"/></svg></div></div>'+
        '<div class="wp-head"><label><input type="checkbox" data-wp-all><span>Selecionar todos do filtro</span></label>'+act('reset','Limpar')+'</div>'+
        '<div class="wp-list" role="group" aria-label="Atividades que você pode excluir"></div>'+
        '<p class="wp-help">Só aparecem os seus envios.'+(checks?' Os próximos envios continuam.':'')+'</p>',
        '<strong role="status"></strong>'+act('review',icon('trash')+'Excluir','wp-danger'));
      const all=body.querySelector('[data-wp-all]'),reset=body.querySelector('[data-wp=reset]'),next=bar.querySelector('button');
      let visible=[];
      function sync(){
        const n=visible.filter(i=>selected.has(i)).length,hidden=selected.size-n;
        all.disabled=!visible.length;all.indeterminate=n>0&&n<visible.length;all.checked=!!n&&n===visible.length;
        all.nextElementSibling.textContent=(visible.length>limit&&!selected.size?'Marcar os primeiros 100':'Selecionar todos do filtro ('+visible.length+')');
        reset.disabled=!selected.size;next.disabled=!selected.size;
        bar.querySelector('[role=status]').textContent=count(selected.size,'selecionado','selecionados')+(hidden?' · '+hidden+' fora do filtro':'');
        status(selected.size===limit?'Limite de 100 por vez.':'')
      }
      function filter(){
        const q=fold(term);visible=[];
        rows.forEach((r,i)=>{
          if(q&&!r.text.includes(q))return;
          if(subset==='old'&&(!r.date||r.date>=now||!['pending','recebida','in_progress','aguardando_informacoes'].includes(r.statusCode)))return;
          if(subset==='before'&&(!r.date||r.date>=now)||subset==='pending'&&r.statusCode!=='pending'||subset==='done'&&r.statusCode!=='completed')return;
          if(['task','run'].includes(subset)&&subset!==r.kind)return;
          visible.push(i)
        });
        list().innerHTML=visible.map(i=>'<label class="wp-row"><input type="checkbox" data-wp-index="'+i+'" '+(selected.has(i)?'checked':'')+'>'+itemLine(rows[i])+'</label>').join('')||'<p class="wp-tip">Nenhuma atividade neste filtro.</p>';
        list().scrollTop=0;sync()
      }
      body.querySelector('input[type=search]').oninput=e=>{term=e.target.value;filter()};
      body.querySelector('select').onchange=e=>{subset=e.target.value;filter()};
      list().onchange=e=>{
        const cb=e.target,i=Number(cb.dataset.wpIndex);
        if(!visible.includes(i))return;
        if(cb.checked&&selected.size>=limit){cb.checked=false;status('Limite de 100 por vez.');return}
        if(cb.checked)selected.add(i);else selected.delete(i);
        sync()
      };
      all.onchange=()=>{
        if(all.checked&&!selected.size&&visible.length>limit){
          visible.slice(0,limit).forEach(i=>selected.add(i));
          for(const cb of list().querySelectorAll('input'))cb.checked=selected.has(Number(cb.dataset.wpIndex));
          sync();return
        }
        if(all.checked&&new Set([...selected,...visible]).size>limit){
          sync();status('Mais de 100 itens. Refine a busca ou marque apenas os que deseja excluir.');return
        }
        visible.forEach(i=>all.checked?selected.add(i):selected.delete(i));
        for(const cb of list().querySelectorAll('input'))cb.checked=selected.has(Number(cb.dataset.wpIndex));
        sync()
      };
      reset.onclick=()=>{selected.clear();filter()};
      next.onclick=()=>{lastTop=list().scrollTop;review()};
      filter();list().scrollTop=lastTop;focus('header button')
    }
    function review(){
      const chosen=[...selected].map(i=>rows[i]);if(!chosen.length)return;
      const n=chosen.length,done=chosen.filter(it=>it.progress).length;
      const what=orders?count(n,'solicitação','solicitações'):count(n,'atividade','atividades');
      const copy=orders?'Os pedidos sairão do quadro e das pendências de todos, sem registrar conclusão. O histórico interno será preservado.':(n===1?'O item sairá':'Os itens sairão')+' da sua lista e das pendências de quem recebeu.';
      const warning=done?(done===1?'1 item já tem movimentação.':done+' itens já têm movimentação.'):'';
      const routine=chosen.some(it=>it.kind==='run');
      step('Excluir '+what+'?', '<div class="wp-tip">'+copy+(routine?' Os modelos e os próximos envios ficam mantidos.':'')+
          (warning?'<strong>'+warning+'</strong>':'')+'</div><div class="wp-list" tabindex="0" aria-label="Conferir seleção">'+chosen.map(r=>'<div class="wp-row">'+itemLine(r)+'</div>').join('')+'</div>',
          act('back','Voltar')+act('apply','Excluir '+n,'wp-danger'));
      const key=crypto.randomUUID(),items=chosen.map(({kind,id,version,updated,issueVersion})=>({kind,id,version,updated,issueVersion}));
      bar.querySelector('[data-wp=back]').onclick=choose;
      bar.querySelector('[data-wp=apply]').onclick=()=>submit(async()=>{
        const data=await opts.remove({items},key);
        if(data?.deleted!==n)throw Error('Confira a lista antes de tentar novamente.')
      },orders?'Quadro atualizado.':n===1?'Atividade excluída.':n+' atividades excluídas.');
      focus('[data-wp=back]')
    }
    if(opts.single&&rows.length===1){selected.add(0);review()}else choose()
  }

  function schedules(opts){
    const {body,bar,step,act,focus,submit}=shell(opts,'Envios automáticos');
    const draw=()=>{
      step('Envios automáticos','<p class="wp-help">Pausar evita os próximos envios. Os checklists já gerados continuam disponíveis.</p><div class="wp-list">'+opts.recurring.map((r,i)=>'<div class="wp-row wp-auto">'+itemLine(r)+act(String(i),r.active?'Pausar':'Retomar',r.active?'':'wp-go')+'</div>').join('')+'</div>',act('close','Fechar'));
      body.querySelectorAll('button[data-wp]').forEach(b=>b.onclick=()=>review(opts.recurring[Number(b.dataset.wp)]));
      bar.querySelector('button').onclick=opts.close;focus('header button')
    };
    function review(r){
      const action=r.active?'Pausar':'Retomar',key=crypto.randomUUID();
      step(action+' este envio?', '<div class="wp-row">'+itemLine(r)+'</div><div class="wp-tip">'+(r.active?'A rotina deixará de gerar novos checklists para esses destinatários. Você pode retomá-la depois.':'Os envios voltam a seguir o calendário a partir de hoje. Os dias em pausa não serão gerados.')+' As atividades existentes ficam mantidas.</div>',act('back','Voltar')+act('confirm',action,'wp-go'));
      bar.querySelector('[data-wp=back]').onclick=draw;
      bar.querySelector('[data-wp=confirm]').onclick=()=>submit(()=>opts.state({kind:'assignment',id:r.id,version:r.version,status:r.active?'paused':'active'},key),r.active?'Envio automático pausado.':'Envio automático retomado.');
      focus('[data-wp=back]')
    }
    draw()
  }
  function recurring(models,me,scope={}){
    const templates=new Map([...models.templates.filter(t=>t.status==='active').map(t=>[t.id,t.data.title]),...models.assignments.filter(a=>a.templateTitle).map(a=>[a.template_id,a.templateTitle])]);
    const freq={daily:'Diário',weekly:'Semanal',selected:'Dias definidos'};
    const now=local(new Date().toISOString());
    return models.assignments.filter(a=>a.author===me&&templates.has(a.template_id)&&['active','paused'].includes(a.status)&&Object.hasOwn(freq,a.data.frequency)&&
      (!a.data.end||a.data.end>=now)&&(!scope.department||a.department===scope.department)&&(!scope.branch||a.data.branch===scope.branch)&&(!scope.teamKey||a.data.teamKey===scope.teamKey))
     .map(a=>({kind:'run',schedule:true,id:a.id,version:a.version,title:templates.get(a.template_id),active:a.status==='active',date:a.data.start,
       info:[a.data.branch,a.recipientNames?.join(', ')||a.department].filter(Boolean).join(' · '),
       status:freq[a.data.frequency]+' · '+(a.status==='active'?'Ativo':'Pausado')}));
  }
  // Lista comum de Checklists e Tarefas: caixinhas que filtram e menus de linha. Uma peça só para as telas ficarem iguais.
  const listIcons={late:'M12 3.5L2.5 20h19z M12 10v4.5 M12 17.3h.01',todo:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18 M12 7v5l3 2',doing:'M20 6v5h-5 M4 18v-5h5 M18.5 9A7 7 0 0 0 6 7l-2 2 M5.5 15A7 7 0 0 0 18 17l2-2',done:'M5 12.5l4.5 4.5L19 7.5'};
  const lista={
    mais:'<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
    caixas:(names,total,chosen)=>'<div class="ck-caixas" role="group" aria-label="Filtrar por situação">'+Object.entries(names).map(([key,name])=>
      '<button type="button" class="ck-caixa is-'+key+'" data-ck-filter="'+key+'" aria-pressed="'+(chosen===key)+'"><span class="ck-ic"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+listIcons[key]+'"/></svg></span><span>'+esc(name)+'</span><b>'+(total[key]||0)+'</b></button>').join('')+'</div>',
    // Os menus fecham com Esc, com um clique fora ou quando outro abre; sem espaço embaixo, abrem para cima.
    menus(root,blocked){
      const fora=alvo=>{for(const m of root.querySelectorAll('.ck-menu[open]'))if(!m.contains(alvo))m.open=false};
      if(window.PortalFlow?.fora)window.PortalFlow.fora(fora);else document.addEventListener('pointerdown',e=>fora(e.target));
      document.addEventListener('keydown',e=>{
        const m=e.key==='Escape'&&!blocked()&&root.querySelector('.ck-menu[open]');
        if(m){e.preventDefault();e.stopPropagation();m.open=false;m.querySelector('summary').focus()}
      },true);
      root.addEventListener('toggle',e=>{
        const m=e.target;
        if(!m.matches?.('.ck-menu'))return;
        if(!root.querySelector('.ck-menu[open]'))root.style.removeProperty('padding-bottom');
        if(!m.open)return;
        const panel=m.querySelector('.ck-painel');panel.classList.remove('para-cima');
        const box=panel.getBoundingClientRect(),frame=window.frameElement?.getBoundingClientRect(),area=root.getBoundingClientRect();
        const end=Math.min(area.bottom,frame?parent.innerHeight-frame.top:innerHeight),start=frame?Math.max(0,64-frame.top):0;
        if(box.bottom<=end-4)return;
        if(box.top-box.height-48>=start)panel.classList.add('para-cima');
        else root.style.paddingBottom=Math.ceil(parseFloat(getComputedStyle(root).paddingBottom)+Math.max(0,box.bottom-area.bottom)+12)+'px'
      },true)
    }
  };
  window.PortalWorkSelection={toolbar,pick,schedules,recurring,lista};
})();
