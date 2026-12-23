'use strict';
// Passar, entregar e conferir tarefas e checklists. Uma peça só: Meu dia, Planejamento, Tarefas e Checklists abrem as mesmas janelas.
// PortalPassar.abrir({para,titulo,tipo,due,modelo}) · PortalPassar.tarefa(id) · PortalPassar.lista(elemento,vista)
// PortalPassar.abrirChecklist({para,modelo}) · PortalPassar.checklist(id) · PortalPassar.lista(elemento,'conferir',{checklist:true})
(()=>{
 if(window.PortalPassar)return;
 let mae=null;try{if(window.top!==window&&window.top.PortalPassar)mae=window.top.PortalPassar}catch{}
 const doc=document,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const D={x:'M18 6 6 18M6 6l12 12',ok:'M20 6 9 17l-5-5',todos:'M18 6 7 17l-5-5M22 10l-7.5 7.5L13 16',volta:'M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5',relogio:'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',menos:'M5 12h14',vazio:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',mais:'M12 5v14M5 12h14',envia:'m22 2-7 20-4-9-9-4ZM22 2 11 13',sobe:'M12 16V4M7 9l5-5 5 5M4 20h16',lapis:'M4 20h4L20 8l-4-4L4 16Z',desfaz:'M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',arquivo:'M14 3H6v18h12V7ZM14 3v4h4'};
 const ic=n=>'<svg class="pt-i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+D[n]+'"/></svg>';
 // A janela trava sozinha enquanto envia; data-row-key tira o botão da trava comum, que o prenderia quando só falta preencher algo.
 const bt=(acao,nome,classe='',icone='',extra='')=>'<button type="button" class="pt-bt '+classe+'" data-pt="'+acao+'" '+(acao==='manda-form'?'data-row-key="formulario" ':'')+extra+'>'+(icone?ic(icone):'')+'<span>'+esc(nome)+'</span></button>';
 const hoje=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Araguaina',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const hora=v=>new Date(v).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',timeZone:'America/Araguaina'});
 const dm=d=>d.split('-').reverse().slice(0,2).join('/'),prazo=(d,h)=>!d?'sem prazo':(d===hoje()?'hoje':dm(d))+', '+h.replace(/^0/,'').replace(':00','h').replace(':','h');
 const quando=v=>{const d=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Araguaina'}).format(new Date(v));return (d===hoje()?'':dm(d)+' ')+'às '+hora(v)};
 const local=()=>{const p=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Araguaina',dateStyle:'short',timeStyle:'short'}).format(new Date());return p.replace(' ','T')};
 const itens=n=>n+(n===1?' item':' itens'),dizer=(t,o)=>window.PortalAviso?.dizer(t,o);
 let csrf='';
 // Palavras de cada um. O serviço é o mesmo; de=checklist diz de qual se trata.
 const TAREFA={nome:'Tarefa',a:'a tarefa',esta:'esta tarefa',g:'a',n:n=>n+(n===1?' tarefa':' tarefas'),q:'',caso:'PTT-'},CHECK={nome:'Checklist',a:'o checklist',esta:'este checklist',g:'o',n:n=>n+(n===1?' checklist':' checklists'),q:'de=checklist',caso:'PTC-'};
 const VEZES={once:'Uma vez',daily:'Todo dia',weekly:'Toda semana',selected:'Dias definidos'},RESULTADO={ok:'OK',not_ok:'Não OK',na:'Não se aplica'};
 const agir=(P,corpo,chave)=>api('acao',P===CHECK?{...corpo,de:'checklist'}:corpo,chave);
 async function api(rota,corpo,chave){
  let r;try{
   if(corpo&&!csrf)csrf=window.PortalAccount?.csrf||(await(await fetch('/api/session',{cache:'no-store'})).json()).csrf||'';
   r=await fetch(rota[0]==='/'?'/api'+rota:'/api/passar/'+rota,corpo?{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf,'Idempotency-Key':chave||crypto.randomUUID()},body:JSON.stringify(corpo)}:{cache:'no-store',signal:AbortSignal.timeout(20000)});
  }catch{throw Object.assign(Error('Sem conexão. Confira a internet e tente de novo.'),{status:0})}
  const d=await r.json().catch(()=>({}));if(!r.ok){if(r.status===403)csrf='';throw Object.assign(Error(d.error||'Não foi possível concluir. Tente de novo.'),{status:r.status})}return d;
 }
 const mudou=()=>{for(const w of new Set([window,...[...doc.querySelectorAll('iframe')].flatMap(f=>{try{return f.contentWindow?.document?[f.contentWindow]:[]}catch{return []}})]))try{w.dispatchEvent(new w.Event('portal-work-change'))}catch{}};
 // Janela comum. suja(): há algo escrito que se perderia.
 function janela(titulo,classe){
  const d=doc.createElement('dialog');d.className='pt-jan '+(classe||'');d.setAttribute('aria-labelledby','pt-titulo');
  d.innerHTML='<header><div><h2 id="pt-titulo"></h2><small></small></div>'+'<button type="button" class="pt-x" data-pt="fechar" aria-label="Fechar">'+ic('x')+'</button></header><div class="pt-co"></div><footer hidden></footer>';
  d.querySelector('h2').textContent=titulo;
  const j={d,co:d.querySelector('.pt-co'),pe:d.querySelector('footer'),sub:d.querySelector('small'),ocupada:false,suja:()=>false,
   async fecha(sem){if(j.ocupada||!d.open)return false;if(sem!==true&&j.suja()&&!await window.PortalAviso.perguntar({titulo:'Descartar o que você escreveu?',texto:'Nada disso foi enviado ainda.',manter:'Continuar escrevendo',fazer:'Descartar'}))return false;if(d.open)d.close();return true}};
  const origem=doc.activeElement;
  d.addEventListener('cancel',e=>{e.preventDefault();j.fecha()});d.addEventListener('close',()=>{d.remove();j.saiu?.();if(origem?.isConnected)origem.focus({preventScroll:true})});
  d.addEventListener('click',e=>{if(e.target.closest('[data-pt=fechar]'))j.fecha()});
  doc.body.append(d);d.showModal();return j;
 }
 const ocupar=(j,sim,botao)=>{j.ocupada=sim;for(const n of j.d.querySelectorAll('button,input,select,textarea'))if(sim){n.dataset.ptAntes=n.disabled?'1':'';n.disabled=true}else if(n.dataset.ptAntes!==undefined){n.disabled=n.dataset.ptAntes==='1';delete n.dataset.ptAntes}if(botao){if(sim){botao.dataset.nome=botao.querySelector('span').textContent;botao.querySelector('span').textContent='Enviando…'}else if(botao.dataset.nome){botao.querySelector('span').textContent=botao.dataset.nome}}};
 const falha=(j,t,campo)=>{let p=j.d.querySelector('.pt-er');if(p){p.textContent=t||'';if(t)p.scrollIntoView({block:'nearest'})}if(campo)j.d.querySelector(campo)?.focus()};
 const campo=(nome,html,classe='')=>'<label class="pt-fl '+classe+'"><span>'+nome+'</span>'+html+'</label>',grupo=(nome,html,classe='')=>'<fieldset class="pt-fl '+classe+'"><legend>'+nome+'</legend>'+html+'</fieldset>';
 const chip=(tipo,nome,valor,texto,on)=>'<label class="pt-cp"><input type="'+tipo+'" name="'+nome+'" value="'+esc(valor)+'"'+(on?' checked':'')+'><span>'+esc(texto)+'</span></label>';
 // A loja e o tipo vêm do modelo: primeiro o que ele guarda, depois o que o nome dele diz. Sem isso, a pessoa escolhe.
 const chaves=t=>String(t||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
 const unico=(texto,opcoes,marcas)=>{const t=chaves(texto),a=opcoes.filter(o=>marcas(o).some(m=>t.includes(m)));return a.length===1?a[0]:null};
 const lojaDe=(lojas,guardada,...textos)=>{if(lojas.includes(guardada))return guardada;for(const t of textos){const l=unico(t,lojas,x=>chaves(x).filter(p=>p.length>3&&p!=='carajas'));if(l)return l}return ''};
 const tipoDe=(c,modelo,texto)=>{const t=c.tipos.find(x=>x.id===c.usados?.[modelo]);return t?t.id:unico(texto,c.tipos,x=>chaves(x.name).filter(p=>p.length>3))?.id||''};
 /* Passar tarefa */
 async function abrir(o={}){
  if(doc.querySelector('.pt-jan.pt-passar'))return;
  const j=janela('Passar tarefa','pt-passar');j.co.innerHTML='<p class="pt-esp" role="status">Carregando…</p>';
  let c;try{c=await api('opcoes')}catch(e){j.co.innerHTML='<p class="pt-esp" role="alert">'+esc(e.message)+'</p>';return}
  if(!j.d.open)return;
  if(!c.pode||!c.pessoas.length){j.co.innerHTML='<p class="pt-esp">'+(c.pode?'Não há outra pessoa ativa na sua equipe.':'Passar tarefas depende da permissão da liderança do setor.')+'</p>';return}
  if(o.modelo)o={...o,branch:lojaDe(c.lojas,o.branch,o.titulo,o.orientacoes),tipo:o.tipo||tipoDe(c,o.modelo,o.titulo)};
  const lista=(o.itens||[]).slice(0,60),chave={v:crypto.randomUUID()};
  j.co.innerHTML='<form data-no-draft class="pt-fr" novalidate>'+
   grupo('Para quem','<div class="pt-cps">'+c.pessoas.map(p=>chip('radio','para',p.id,p.name,p.id===o.para||c.pessoas.length===1)).join('')+'</div>')+
   campo('O que precisa ser entregue','<input name="titulo" maxlength="160" autocomplete="off" placeholder="Ex.: fotos do produto novo" value="'+esc(o.titulo||'')+'">')+
   grupo('Tipo','<div class="pt-cps">'+c.tipos.map(t=>chip('radio','tipo',t.id,t.name,t.id===o.tipo)).join('')+'</div>')+
   '<div class="pt-tr">'+campo('Prazo','<input name="due" type="date" min="'+c.hoje+'" value="'+esc(o.due&&o.due>=c.hoje?o.due:'')+'">')+campo('Hora','<input name="hora" type="time" value="'+esc(o.hora||'18:00')+'">')+campo('Loja','<select name="branch"'+(o.modelo?' data-loja-livre':'')+'><option value="">Escolha a loja</option>'+c.lojas.map(l=>'<option'+(l===o.branch?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>')+'</div>'+
   grupo('Como entregar','<div class="pt-cps">'+c.entregas.map(t=>chip('radio','entrega',t.id,t.name,t.id==='marcar')).join('')+'</div>')+
   grupo('Itens <em>opcional, para conferir um por um</em>','<ul class="pt-its"></ul><div class="pt-ad"><input name="novo" maxlength="180" autocomplete="off" aria-label="Novo item" placeholder="Ex.: foto da frente">'+bt('incluir','Incluir','','mais')+'</div>')+
   campo('Orientações <em>opcional</em>','<textarea name="orientacoes" rows="3" maxlength="3000">'+esc(o.orientacoes||'')+'</textarea>')+
   '<label class="pt-tg"><input type="checkbox" name="conferir" checked><span><b>Quero conferir antes de encerrar</b><small>Só encerra depois do seu ok.</small></span></label>'+(o.outro?'<p class="pt-ou">'+bt('outro',o.outro.nome)+'</p>':'')+'</form>';
  j.pe.hidden=false;j.pe.innerHTML='<p class="pt-er" role="alert"></p>'+bt('fechar','Cancelar')+bt('enviar','Passar tarefa','pt-az','envia');
  const f=j.co.querySelector('form'),e=f.elements,ul=j.co.querySelector('.pt-its');let mexeu=false;
  const pinta=()=>{ul.hidden=!lista.length;ul.innerHTML=lista.map((t,i)=>'<li><span>'+esc(t)+'</span><button type="button" data-tira="'+i+'" aria-label="Tirar '+esc(t)+'">'+ic('x')+'</button></li>').join('')};pinta();
  const inclui=()=>{const t=e.novo.value.trim();if(!t)return;if(lista.length>=60)return falha(j,'Use até 60 itens.');lista.push(t);e.novo.value='';mexeu=true;pinta();e.novo.focus()};
  j.suja=()=>mexeu;
  f.addEventListener('input',ev=>{mexeu=true;chave.v=crypto.randomUUID();falha(j,'');if(ev.target===e.conferir)ev.target.parentElement.querySelector('small').textContent=ev.target.checked?'Só encerra depois do seu ok.':'Encerra sozinha quando for entregue.'});
  f.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target===e.novo){ev.preventDefault();inclui()}});
  f.addEventListener('submit',ev=>{ev.preventDefault();envia()});
  j.d.addEventListener('click',ev=>{const t=ev.target.closest('[data-tira]');if(t){lista.splice(+t.dataset.tira,1);chave.v=crypto.randomUUID();mexeu=true;pinta();e.novo.focus();return}const a=ev.target.closest('[data-pt]')?.dataset.pt;if(a==='incluir')inclui();if(a==='enviar')envia();if(a==='outro')j.fecha().then(ok=>{if(ok)o.outro.fazer()})});
  async function envia(){
   if(j.ocupada)return;const v=n=>f.querySelector('[name='+n+']:checked')?.value||'',para=c.pessoas.find(p=>p.id===v('para'));if(e.novo.value.trim())inclui();
   const p={acao:'criar',para:v('para'),titulo:e.titulo.value.trim(),tipo:v('tipo'),due:e.due.value,hora:e.hora.value,branch:e.branch.value,entrega:v('entrega'),conferir:e.conferir.checked,itens:lista,orientacoes:e.orientacoes.value,modelo:o.modelo||''};
   const falta=!p.para?['Escolha para quem é a tarefa.','[name=para]']:!p.titulo?['Escreva o que precisa ser entregue.','[name=titulo]']:!p.tipo?['Escolha o tipo da tarefa.','[name=tipo]']:!p.due?['Informe o prazo.','[name=due]']:!p.hora?['Informe a hora do prazo.','[name=hora]']:!p.branch?['Escolha a loja.','[name=branch]']:Date.parse(p.due+'T'+p.hora+':00-03:00')<=Date.now()?['Escolha um prazo que ainda não passou.','[name=due]']:null;
   if(falta)return falha(j,...falta);
   const b=j.pe.querySelector('[data-pt=enviar]');falha(j,'');ocupar(j,true,b);
   try{const r=await api('acao',p,chave.v);ocupar(j,false,b);await j.fecha(true);dizer('Tarefa passada. '+para.name+' recebeu um aviso.');o.feito?.(r.id);mudou()}
   catch(x){ocupar(j,false,b);falha(j,x.message)}
  }
  // Foco no título: no primeiro nome, o contorno parece uma escolha já feita.
  if(o.para)f.elements.titulo.focus();else{const h=j.d.querySelector('h2');h.tabIndex=-1;h.focus()}
 }
 /* Passar checklist: vai inteiro, com todos os itens do modelo */
 const SEMANA=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'];
 async function abrirChecklist(o={}){
  if(doc.querySelector('.pt-jan.pt-passar'))return;
  const j=janela('Passar checklist','pt-passar');j.sub.textContent='Vai inteiro, com todos os itens do modelo.';j.co.innerHTML='<p class="pt-esp" role="status">Carregando…</p>';
  let c;try{c=await api('opcoes?de=checklist')}catch(e){j.co.innerHTML='<p class="pt-esp" role="alert">'+esc(e.message)+'</p>';return}
  if(!j.d.open)return;
  const nao=!c.pode?'Passar checklists depende da permissão da liderança do setor.':!c.pessoas.length?'Não há outra pessoa ativa na sua equipe.':!c.modelos.length?'Ainda não há modelo de checklist para passar.':'';
  if(nao){j.co.innerHTML='<p class="pt-esp">'+nao+'</p>';return}
  const doModelo=id=>{const m=c.modelos.find(x=>x.id===id);return m?lojaDe(c.lojas,m.branch,m.title):''};if(o.modelo)o={...o,branch:doModelo(o.modelo)};
  const chave={v:crypto.randomUUID()};let mexeu=false,conferir=null,lojaSua=false;
  j.co.innerHTML='<form data-no-draft class="pt-fr" novalidate>'+
   grupo('Para quem','<div class="pt-cps">'+c.pessoas.map(p=>chip('radio','para',p.id,p.name,p.id===o.para||c.pessoas.length===1)).join('')+'</div>')+
   '<div class="pt-tr pt-meio">'+campo('Checklist','<select name="modelo"><option value="">Escolha o checklist</option>'+c.modelos.map(m=>'<option value="'+esc(m.id)+'"'+(m.id===o.modelo?' selected':'')+'>'+esc(m.title)+'</option>').join('')+'</select>')+campo('Loja','<select name="branch"'+(o.modelo?' data-loja-livre':'')+'><option value="">Escolha a loja</option>'+c.lojas.map(l=>'<option'+(l===o.branch?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>')+'</div>'+
   grupo('Quando','<div class="pt-cps">'+['once','daily','weekly'].map(k=>chip('radio','quando',k,VEZES[k],k==='once')).join('')+'</div>')+
   '<div class="pt-tr pt-dois">'+campo('<span data-quando>Prazo</span>','<input name="due" type="date" min="'+c.hoje+'" value="'+esc(o.due&&o.due>=c.hoje?o.due:c.hoje)+'">')+campo('Até que horas','<input name="hora" type="time" value="'+esc(o.hora||'18:00')+'">')+'</div><p class="pt-dica" aria-live="polite"></p>'+
   '<div class="pt-fl" data-itens hidden><span></span><ol class="pt-num"></ol></div>'+
   '<label class="pt-tg"><input type="checkbox" name="conferir" checked><span><b>Quero conferir antes de encerrar</b><small>Só encerra depois do seu ok.</small></span></label>'+(o.outro?'<p class="pt-ou">'+bt('outro',o.outro.nome)+'</p>':'')+'</form>';
  j.pe.hidden=false;j.pe.innerHTML='<p class="pt-er" role="alert"></p><p class="pt-re"></p>'+bt('fechar','Cancelar')+bt('enviar','Passar checklist','pt-az','envia');
  const f=j.co.querySelector('form'),e=f.elements,v=n=>f.querySelector('[name='+n+']:checked')?.value||'',quem=()=>c.pessoas.find(p=>p.id===v('para')),qual=()=>c.modelos.find(m=>m.id===e.modelo.value);
  const pinta=()=>{
   const p=quem(),m=qual(),q=v('quando'),d=e.due.value,cx=j.co.querySelector('[data-itens]');cx.hidden=!m;if(m){cx.firstElementChild.textContent=itens(m.itens.length)+' no modelo';cx.lastElementChild.innerHTML=m.itens.map(x=>'<li>'+esc(x)+'</li>').join('');if(conferir===null)e.conferir.checked=m.conferir}
   e.conferir.parentElement.querySelector('small').textContent=e.conferir.checked?'Só encerra depois do seu ok.':'Encerra sozinho quando for entregue.';
   j.co.querySelector('[data-quando]').textContent=q==='once'?'Prazo':'Começa em';
   j.co.querySelector('.pt-dica').textContent=q==='once'?'':(q==='daily'?'Um checklist por dia':d?'Um checklist a cada '+SEMANA[new Date(d+'T12:00Z').getUTCDay()]:'Um checklist por semana')+'. Feriado da loja e folga não contam.';
   j.pe.querySelector('.pt-re').textContent=p?p.name+' recebe um aviso e vê em Meu dia.':'';j.pe.querySelector('[data-pt=enviar] span').textContent=p?'Passar para '+p.name.split(' ')[0]:'Passar checklist';
  };pinta();
  j.suja=()=>mexeu;
  f.addEventListener('input',ev=>{mexeu=true;chave.v=crypto.randomUUID();falha(j,'');if(ev.target===e.conferir)conferir=true;if(ev.target===e.branch)lojaSua=true;if(ev.target===e.modelo&&e.modelo.value&&!lojaSua)e.branch.value=doModelo(e.modelo.value);pinta()});
  f.addEventListener('submit',ev=>{ev.preventDefault();envia()});
  j.d.addEventListener('click',ev=>{const a=ev.target.closest('[data-pt]')?.dataset.pt;if(a==='enviar')envia();if(a==='outro')j.fecha().then(ok=>{if(ok)o.outro.fazer(e.modelo.value)})});
  async function envia(){
   if(j.ocupada)return;const p=quem(),m=qual(),d={acao:'criar',para:v('para'),modelo:e.modelo.value,quando:v('quando'),due:e.due.value,hora:e.hora.value,branch:e.branch.value,conferir:e.conferir.checked};
   const falta=!p?['Escolha para quem é o checklist.','[name=para]']:!m?['Escolha o checklist.','[name=modelo]']:m.lideranca&&!p.lider?['Este checklist é só para a liderança.','[name=modelo]']:!d.branch?['Escolha a loja.','[name=branch]']:!d.due?['Informe a data.','[name=due]']:!d.hora?['Informe o horário.','[name=hora]']:Date.parse(d.due+'T'+d.hora+':00-03:00')<=Date.now()?['Escolha um horário que ainda não passou.','[name=hora]']:null;
   if(falta)return falha(j,...falta);
   const b=j.pe.querySelector('[data-pt=enviar]');falha(j,'');ocupar(j,true,b);
   try{const r=await agir(CHECK,d,chave.v);ocupar(j,false,b);await j.fecha(true);dizer(r.id?'Checklist passado. '+p.name+' recebeu um aviso.':'Checklist passado. O primeiro sai a partir de '+dm(d.due)+'.');o.feito?.(r.id);mudou()}
   catch(x){ocupar(j,false,b);falha(j,x.message)}
  }
  const h=j.d.querySelector('h2');h.tabIndex=-1;h.focus();
 }
 // Abrir já é ver os avisos.
 const lidos=(P,id)=>{const O=window.OperationsPortal;for(const n of O?.notices||[])if(n.case_id===P.caso+id&&!n.read_at&&(!n.recipient||n.recipient===O.owner))O.read(n.id,csrf||window.PortalAccount?.csrf).catch(()=>{})};
 /* Uma tarefa: quem recebeu entrega, quem passou confere */
 const NOMES={foto:'foto ou vídeo',arquivo:'arquivo',link:'link'};
 const fichasDe=P=>a=>a.length?'<div class="pt-arqs">'+a.map(f=>f.mime.startsWith('image/')?'<a href="/api/passar/arquivo?'+P.q+'&id='+f.id+'" target="_blank" rel="noopener"><img loading="lazy" src="/api/passar/arquivo?'+P.q+'&id='+f.id+'" alt="'+esc(f.name)+'"></a>':'<a class="pt-arq" href="/api/passar/arquivo?'+P.q+'&id='+f.id+'" target="_blank" rel="noopener">'+ic('arquivo')+'<span>'+esc(f.name)+'</span></a>').join('')+'</div>':'';
 const tarefa=(id,o)=>detalhe(TAREFA,id,o),checklist=(id,o)=>detalhe(CHECK,id,o);
 async function detalhe(P,id,o={}){
  const C=P===CHECK,fichas=fichasDe(P),chama=corpo=>agir(P,corpo),pede=i=>C?i.exige:['foto','arquivo'].includes(t.entrega);
  if(doc.querySelector('.pt-jan.pt-tarefa'))return;
  const j=janela(P.nome,'pt-tarefa');j.saiu=o.saiu;j.co.innerHTML='<p class="pt-esp" role="status">Carregando…</p>';
  let t,ops,marcados=new Set(),aberto='',rascunho={},confirma=false,mexeu=false;j.suja=()=>mexeu;
  async function le(){try{[t,ops]=await Promise.all([api('tarefa?'+P.q+'&id='+encodeURIComponent(id)),ops||api('opcoes?'+P.q)]);lidos(P,id);marcados=new Set([...marcados].filter(k=>t.itens.some(i=>i.estado==='entregue'&&i.id+':'+i.rev===k)));if(j.d.open)pinta()}catch(e){if(j.d.open){j.pe.hidden=true;j.co.innerHTML='<p class="pt-esp" role="alert">'+esc(e.message)+'</p>'+bt('reler','Tentar de novo')}}}
  const esperando=()=>t.itens.filter(i=>i.estado==='entregue'),chaves=()=>esperando().map(i=>i.id+':'+i.rev);
  const viva=()=>!['cancelada','devolvida'].includes(t.situacao.id);
  function linhaConfere(i){
   const vale=viva()&&t.podeConferir;
   const texto=i.estado==='fazer'?'Ainda não entregue':i.estado==='refazer'?'Voltou para '+t.para.name+' refazer até '+prazo(i.refazer.due,i.refazer.hora):(i.estado==='ok'?'Com ok. ':'')+'Feito '+quando(i.feito)+(i.entrega>1?' · '+i.entrega+'ª entrega':'');
   return '<li class="pt-it pt-'+i.estado+'"><div class="pt-mk">'+(i.estado==='entregue'&&vale?'<input type="checkbox" data-marca="'+i.id+':'+i.rev+'"'+(marcados.has(i.id+':'+i.rev)?' checked':'')+' aria-label="Selecionar '+esc(i.label)+'">':ic(i.estado==='ok'?'ok':i.estado==='refazer'?'volta':i.estado==='entregue'?'relogio':'menos'))+'</div><div class="pt-cm"><b>'+esc(i.label)+'</b><small>'+esc(texto)+'</small>'+(i.verificar?'<p class="pt-ver">Como conferir: '+esc(i.verificar)+'</p>':'')+(RESULTADO[i.resultado]?'<p class="pt-res'+(i.resultado==='not_ok'?' pt-ruim':'')+'">Resultado: <b>'+RESULTADO[i.resultado]+'</b></p>':'')+(i.nota?'<p>'+esc(i.nota)+'</p>':'')+(i.link?'<a class="pt-link" href="'+esc(i.link)+'" target="_blank" rel="noopener noreferrer">'+esc(i.link)+'</a>':'')+fichas(i.estado==='refazer'?i.anterior:i.arquivos)+(i.estado==='refazer'?'<p><b>'+esc(i.refazer.motivo)+'.</b> '+esc(i.refazer.mudar)+'</p>':'')+'</div><div class="pt-ac">'+(!vale?'':i.estado==='entregue'?bt('refazer','Refazer','','volta','data-i="'+i.id+'" aria-label="Refazer: '+esc(i.label)+'"')+bt('ok1','Ok','pt-vd','ok','data-i="'+i.id+'" aria-label="Ok: '+esc(i.label)+'"'):i.podeDesfazer?bt('desfazer','Desfazer ok','','desfaz','data-i="'+i.id+'"'):i.estado==='refazer'?bt('retirar','Retirar o pedido','','desfaz','data-i="'+i.id+'"'):'')+'</div>'+(aberto==='refazer:'+i.id?formRefazer(i):'')+'</li>';
  }
  const formRefazer=i=>'<form data-no-draft class="pt-dentro" data-f="refazer" data-i="'+i.id+'" novalidate>'+grupo('O que faltou','<div class="pt-cps">'+ops.motivos.map(m=>chip('radio','motivo',m,m,rascunho.motivo===m)).join('')+'</div>')+campo('O que precisa mudar','<textarea name="mudar" rows="2" maxlength="1000">'+esc(rascunho.mudar||'')+'</textarea>')+'<div class="pt-tr pt-dois">'+campo('Novo prazo','<input type="date" name="due" min="'+hoje()+'" value="'+esc(rascunho.due||'')+'">')+campo('Hora','<input type="time" name="hora" value="'+esc(rascunho.hora||'18:00')+'">')+'</div><p class="pt-er" role="alert"></p><div class="pt-ac">'+bt('fecha-form','Voltar')+bt('manda-form','Pedir para refazer','pt-az','volta')+'</div></form>';
  function linhaFaz(i){
   const pede_=viva()&&['fazer','refazer'].includes(i.estado),marca=!pede(i)&&t.entrega!=='link',edita=aberto==='entregar:'+i.id;
   const texto=i.estado==='ok'?(t.conferir?'Com ok de quem passou':'Feito '+quando(i.feito)):i.estado==='entregue'?'Feito '+quando(i.feito)+'. Esperando '+t.de.name+' conferir'+(i.entrega>1?' · '+i.entrega+'ª entrega':''):i.estado==='refazer'?'Refazer até '+prazo(i.refazer.due,i.refazer.hora):marca?'Marque quando terminar':'Entregar com '+(NOMES[t.entrega]||'foto, vídeo ou arquivo');
   return '<li class="pt-it pt-'+i.estado+'"><div class="pt-mk">'+ic(i.estado==='ok'?'ok':i.estado==='refazer'?'volta':i.estado==='entregue'?'relogio':'vazio')+'</div><div class="pt-cm"><b>'+esc(i.label)+'</b><small>'+esc(texto)+'</small>'+(i.verificar?'<p class="pt-ver">Como conferir: '+esc(i.verificar)+'</p>':'')+(pede_?'':(RESULTADO[i.resultado]?'<p class="pt-res'+(i.resultado==='not_ok'?' pt-ruim':'')+'">Resultado: <b>'+RESULTADO[i.resultado]+'</b></p>':''))+(i.estado==='refazer'?'<p><b>'+esc(i.refazer.motivo)+'.</b> '+esc(i.refazer.mudar)+'</p>':'')+(i.nota&&!pede_?'<p>'+esc(i.nota)+'</p>':'')+(i.link&&!edita?'<a class="pt-link" href="'+esc(i.link)+'" target="_blank" rel="noopener noreferrer">'+esc(i.link)+'</a>':'')+(edita?'':fichas(i.arquivos))+'</div><div class="pt-ac">'+(edita||!viva()?'':pede_?bt('entregar',i.estado==='refazer'?'Entregar de novo':marca?'Marcar feito':C?'Anexar e entregar':'Entregar','',marca?'ok':'sobe','data-i="'+i.id+'" aria-label="Entregar: '+esc(i.label)+'"'):i.estado==='entregue'?bt('entregar','Corrigir','','lapis','data-i="'+i.id+'" aria-label="Corrigir: '+esc(i.label)+'"'):'')+'</div>'+(edita?formEntrega(i):'')+'</li>';
  }
  const formEntrega=i=>'<form data-no-draft class="pt-dentro" data-f="entregar" data-i="'+i.id+'" novalidate>'+(i.tipo==='check'?grupo('Resultado','<div class="pt-cps">'+Object.entries(RESULTADO).map(([k,n])=>chip('radio','resultado',k,n,(rascunho.resultado??i.resultado)===k)).join('')+'</div>'):'')+(C||pede(i)?'<div class="pt-fl"><span>'+(t.entrega==='foto'?'Foto ou vídeo':C?'Foto, vídeo ou arquivo'+(i.exige?'':' <em>opcional</em>'):'Arquivo')+'</span><ul class="pt-its"'+(i.arquivos.length?'':' hidden')+'>'+i.arquivos.map(f=>'<li><span>'+esc(f.name)+'</span><button type="button" data-tira-arq="'+f.id+'" aria-label="Tirar '+esc(f.name)+'">'+ic('x')+'</button></li>').join('')+'</ul><label class="pt-bt pt-esc">'+ic('sobe')+'<span>Escolher '+(t.entrega==='foto'?'foto ou vídeo':'arquivo')+'</span><input type="file" data-arquivo'+(t.entrega==='foto'?' accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"':'')+'></label></div>':'')+(t.entrega==='link'?campo('Link','<input name="link" type="url" inputmode="url" maxlength="600" placeholder="https://" value="'+esc(rascunho.link??i.link)+'">'):'')+campo('Feito em','<input name="feito" type="datetime-local" max="'+local()+'" value="'+esc(rascunho.feito||local())+'">')+campo('Observação <em>opcional</em>','<textarea name="nota" rows="2" maxlength="1000">'+esc(rascunho.nota??(i.estado==='entregue'?i.nota:''))+'</textarea>')+'<p class="pt-er" role="alert"></p><div class="pt-ac">'+bt('fecha-form','Voltar')+bt('manda-form',i.estado==='entregue'?'Salvar correção':'Entregar','pt-az','ok')+'</div></form>';
  const formTopo=()=>['prazo','devolver','repassar','trocar'].includes(aberto)?'<form data-no-draft class="pt-dentro pt-solto" data-f="'+aberto+'" novalidate>'+(aberto==='trocar'?campo('Dia','<input type="date" name="dia" min="'+hoje()+'" value="'+esc(rascunho.dia||(t.dia>=hoje()?t.dia:hoje()))+'">'):'')+(['repassar','trocar'].includes(aberto)?grupo('Passar para','<div class="pt-cps">'+ops.pessoas.filter(p=>p.id!==t.para.id&&p.id!==t.de.id).map(p=>chip('radio','para',p.id,p.name,rascunho.para===p.id)).join('')+'</div>'):'')+(['devolver','trocar'].includes(aberto)?'':'<div class="pt-tr pt-dois">'+campo(aberto==='prazo'?'Novo prazo':'Prazo','<input type="date" name="due" min="'+hoje()+'" value="'+esc(rascunho.due||'')+'">')+campo('Hora','<input type="time" name="hora" value="'+esc(rascunho.hora||'18:00')+'">')+'</div>')+(['repassar','trocar'].includes(aberto)?'':campo(aberto==='prazo'?'Por que precisa de mais tempo':'Por que não dá para fazer','<textarea name="motivo" rows="2" maxlength="500">'+esc(rascunho.motivo||'')+'</textarea>'))+'<p class="pt-er" role="alert"></p><div class="pt-ac">'+bt('fecha-form','Voltar')+bt('manda-form',aberto==='prazo'?'Enviar pedido':aberto==='devolver'?'Devolver '+P.a:aberto==='trocar'?'Passar o dia':'Passar '+P.nome.toLowerCase(),'pt-az','envia')+'</div></form>':'';
  function recado(){
   const s=t.situacao.id;if(s==='cancelada')return '<div class="pt-cf"><p><b>'+P.nome+' cancelad'+P.g+'.</b> '+esc(t.motivo)+'</p></div>';
   if(s==='devolvida')return '<div class="pt-cf"><p><b>'+esc(t.para.name)+' devolveu.</b> '+esc(t.motivo)+'</p>'+(t.podeConferir&&aberto!=='repassar'?'<div class="pt-ac">'+bt('cancelar','Cancelar '+P.nome.toLowerCase(),'pt-vm')+bt('repassar','Passar para outra pessoa','pt-az','envia')+'</div>':'')+'</div>';
   if(t.pedidoPrazo)return t.podeConferir?'<div class="pt-cf"><p><b>'+esc(t.para.name)+' pediu para entregar em '+prazo(t.pedidoPrazo.due,t.pedidoPrazo.hora)+'.</b> '+esc(t.pedidoPrazo.motivo)+'</p><div class="pt-ac">'+bt('manter','Manter '+prazo(t.due,t.hora))+bt('aceitar','Aceitar','pt-vd','ok')+'</div></div>':t.minha?'<div class="pt-cf"><p><b>Você pediu '+prazo(t.pedidoPrazo.due,t.pedidoPrazo.hora)+'.</b> Até a resposta, vale '+prazo(t.due,t.hora)+'.</p></div>':'';
   if(s==='conferida'&&t.conferir)return '<div class="pt-cf pt-cv"><p><b>'+(t.minha?'Tudo com ok.':P.nome+' conferid'+P.g+'.')+'</b> Nada pendente aqui.</p></div>';
   return '';
  }
  function pedidoOk(n,todos){const faz=t.itens.filter(i=>i.estado==='fazer').length,ref=t.itens.filter(i=>i.estado==='refazer').length,fica=[faz?faz+(faz===1?' ainda não entregue':' ainda não entregues'):'',ref?ref+' para refazer':''].filter(Boolean);return '<div class="pt-cf" role="alert"><p><b>'+itens(n)+(n===1?' entregue recebe ok.':' entregues recebem ok.')+'</b> '+(fica.length?'Ficam pendentes: '+fica.join(' e ')+'.':'Nada fica pendente.')+'</p><div class="pt-ac">'+bt('nao-confirma','Voltar')+bt('confirma','Confirmar','pt-vd','todos')+'</div></div>'}
  // Quem passou pode cancelar a qualquer momento antes do fim; no que se repete, pode passar só um dia.
  function gere(){
   const b=(t.podeConferir&&viva()&&t.situacao.id!=='conferida'&&!aberto?(C&&t.passado&&t.frequencia!=='once'?bt('trocar','Passar só um dia para outra pessoa','','envia'):'')+bt('cancelar','Cancelar '+(C&&t.frequencia!=='once'?'só este dia':P.nome.toLowerCase()),'pt-vm'):'')+(C&&!aberto&&window.PortalTalk?.button(doc,'run',t.id)||'');
   return b?'<div class="pt-ac pt-gere">'+b+'</div>':'';
  }
  function pinta(){
   const foco=doc.activeElement?.dataset?.pt&&j.d.contains(doc.activeElement)?doc.activeElement.dataset:null,rolagem=j.co.scrollTop;
   j.d.querySelector('h2').textContent=t.titulo;j.sub.textContent=[t.minha?'Passad'+P.g+' por '+t.de.name:'Com '+t.para.name,C&&t.frequencia!=='once'?VEZES[t.frequencia]:'',(t.due?'prazo ':'')+prazo(t.due,t.hora),t.branch,t.situacao.nome].filter(Boolean).join(' · ');
   const n=esperando().length,m=marcados.size,confere=t.podeConferir&&viva();
   j.co.innerHTML=recado()+formTopo()+(confirma&&n?pedidoOk(n):'')+(t.orientacoes?'<p class="pt-or">'+esc(t.orientacoes)+'</p>':'')+'<ul class="pt-lista">'+t.itens.map(i=>t.minha?linhaFaz(i):linhaConfere(i)).join('')+'</ul>'+gere()+'<details class="pt-hi"><summary>Histórico</summary><ol>'+t.historico.map(h=>'<li><b>'+esc(h.actor)+'</b> '+esc(h.body)+(h.data.motivo?' '+esc(h.data.motivo)+(/[.!?]$/.test(h.data.motivo)?'':'.'):'')+(h.data.mudar?' '+esc(h.data.mudar):'')+' <time>'+esc(quando(h.at))+'</time></li>').join('')+'</ol></details>';
   let pe='';
   if(t.minha&&viva()&&!aberto&&t.itens.some(i=>['fazer','refazer'].includes(i.estado)))pe=(t.pedidoPrazo?'':bt('prazo','Pedir outro prazo','','relogio'))+bt('devolver','Devolver','','desfaz');
   if(confere&&n&&!confirma&&!aberto)pe='<label class="pt-tudo"><input type="checkbox" data-tudo'+(m===n?' checked':'')+'><span>'+(m?m+' de '+itens(n):'Selecionar')+'</span></label>'+bt('ok-marcados',m?'Dar ok em '+m:'Dar ok nos selecionados','','ok',m?'':'disabled')+bt('ok-todos','Vi tudo, dar ok em todos','pt-vd','todos');
   j.pe.hidden=!pe;j.pe.innerHTML=pe;j.co.scrollTop=rolagem;
   const tudo=j.pe.querySelector('[data-tudo]');if(tudo)tudo.indeterminate=m>0&&m<n;
   if(foco)j.d.querySelector('[data-pt="'+foco.pt+'"]'+(foco.i?'[data-i="'+foco.i+'"]':''))?.focus({preventScroll:true});
  }
  const guardaForm=()=>{const f=j.co.querySelector('.pt-dentro');if(f)rascunho={...rascunho,...Object.fromEntries([...new FormData(f)].filter(([,v])=>typeof v==='string'))}};
  const abre=(qual)=>{aberto=qual;rascunho={};mexeu=false;confirma=false;pinta();const f=j.co.querySelector('.pt-dentro');f?.scrollIntoView({block:'nearest'});const n=f?.querySelector('input:not([type=file]),textarea'),alvo=n?.type==='radio'?f:n;if(alvo===f&&f)f.tabIndex=-1;alvo?.focus({preventScroll:true})};
  async function faz(corpo,botao,depois){
   if(j.ocupada)return;falha(j,'');ocupar(j,true,botao);
   try{const r=await chama(corpo);ocupar(j,false,botao);aberto='';rascunho={};mexeu=false;confirma=false;await depois?.(r);mudou();if(j.d.open)await le();return r}
   catch(e){ocupar(j,false,botao);if(e.status===409){guardaForm();await le();}const p=j.d.querySelector('.pt-dentro .pt-er');if(p)falha(j,e.message);else dizer(e.message,{erro:true})}
  }
  const darOk=(vistos,botao)=>faz({acao:'ok',vistos:vistos.map(k=>{const p=k.lastIndexOf(':');return {item:k.slice(0,p),rev:+k.slice(p+1)}})},botao,r=>{
   marcados.clear();if(r.ok)dizer('Ok dado em '+itens(r.ok)+(r.fora.length?'. '+itens(r.fora.length)+(r.fora.length===1?' mudou e ficou de fora.':' mudaram e ficaram de fora.'):''),{acao:['Desfazer',async()=>{try{await chama({acao:'desfazer',grupo:r.grupo});dizer('Ok desfeito.');mudou();if(j.d.open)le()}catch(e){dizer(e.message,{erro:true})}}]});
   else dizer('Os itens mudaram. Confira de novo antes de dar ok.',{erro:true})});
  async function mandaForm(f,botao){
   const v=Object.fromEntries(new FormData(f)),q=f.dataset.f,i=t.itens.find(x=>x.id===f.dataset.i);
   if(q==='refazer'){const e=!v.motivo?'Escolha o que faltou.':!v.mudar.trim()?'Escreva o que precisa mudar.':!v.due||!v.hora?'Informe o novo prazo.':'';if(e)return falha(j,e);return faz({acao:'refazer',id:t.id,item:i.id,rev:i.rev,motivo:v.motivo,mudar:v.mudar,due:v.due,hora:v.hora},botao,()=>dizer('Pedido de refazer enviado.'))}
   if(q==='prazo'){if(!v.due||!v.hora||!v.motivo.trim())return falha(j,!v.motivo.trim()&&v.due?'Escreva o motivo.':'Informe o novo prazo.');return faz({acao:'pedir_prazo',id:t.id,due:v.due,hora:v.hora,motivo:v.motivo},botao,()=>dizer('Pedido de prazo enviado.'))}
   if(q==='devolver'){if(!v.motivo.trim())return falha(j,'Escreva o motivo.');return faz({acao:'devolver',id:t.id,motivo:v.motivo},botao,()=>dizer(P.nome+' devolvid'+P.g+'.'))}
   if(q==='repassar'){if(!v.para||!v.due||!v.hora)return falha(j,v.para?'Informe o prazo.':'Escolha a pessoa.');return faz({acao:'repassar',id:t.id,version:t.version,para:v.para,due:v.due,hora:v.hora},botao,()=>dizer(P.nome+' passad'+P.g+'.'))}
   if(q==='trocar'){if(!v.dia||!v.para)return falha(j,v.dia?'Escolha a pessoa.':'Informe o dia.');const quem=ops.pessoas.find(p=>p.id===v.para)?.name;return faz({acao:'trocar_dia',id:t.id,dia:v.dia,para:v.para},botao,()=>dizer('O dia '+dm(v.dia)+' ficou com '+quem+'.'))}
   const quandoFoi=Date.parse(v.feito+':00-03:00');if(!Number.isFinite(quandoFoi))return falha(j,'Informe quando foi feito.');if(quandoFoi>Date.now()+60000)return falha(j,'A hora em que foi feito não pode ser no futuro.');
   if(i.tipo==='check'&&!v.resultado)return falha(j,'Escolha o resultado.');if(v.resultado==='not_ok'&&!v.nota.trim())return falha(j,'Explique na observação o que não está OK.','[name=nota]');if(pede(i)&&v.resultado!=='na'&&!i.arquivos.length)return falha(j,t.entrega==='foto'?'Escolha a foto ou o vídeo.':C?'Escolha a foto, o vídeo ou o arquivo.':'Escolha o arquivo.');if(t.entrega==='link'&&!v.link.trim())return falha(j,'Informe o link.');
   return faz({acao:'entregar',id:t.id,item:i.id,rev:i.rev,feito:new Date(quandoFoi).toISOString(),nota:v.nota,link:v.link||'',...(C?{resultado:v.resultado||''}:{})},botao,()=>dizer(i.estado==='entregue'?'Entrega corrigida.':'Item entregue.'));
  }
  async function manda(arquivo,item){
   if(!arquivo||j.ocupada)return;guardaForm();ocupar(j,true);falha(j,'');let erro='';
   try{if(!csrf)csrf=window.PortalAccount?.csrf||(await(await fetch('/api/session',{cache:'no-store'})).json()).csrf||'';const r=await fetch('/api/passar/arquivo?'+new URLSearchParams({...(C?{de:'checklist'}:{}),id:t.id,item,name:arquivo.name}),{method:'POST',headers:{'Content-Type':'application/octet-stream','X-CSRF-Token':csrf,'Idempotency-Key':crypto.randomUUID()},body:arquivo}),d=await r.json().catch(()=>({}));if(!r.ok)erro=d.error||'Não foi possível enviar o arquivo.'}catch{erro='Sem conexão. Confira a internet e tente de novo.'}
   ocupar(j,false);await le();if(erro)falha(j,erro);
  }
  j.co.addEventListener('input',e=>{if(e.target.closest('.pt-dentro')){mexeu=true;falha(j,'')}});
  j.d.addEventListener('submit',e=>{e.preventDefault();mandaForm(e.target,e.target.querySelector('[data-pt=manda-form]'))});
  j.d.addEventListener('change',e=>{const n=e.target;if(n.dataset.arquivo!==undefined)return manda(n.files[0],n.closest('form').dataset.i);if(n.dataset.marca){n.checked?marcados.add(n.dataset.marca):marcados.delete(n.dataset.marca);pinta();j.co.querySelector('[data-marca="'+n.dataset.marca+'"]')?.focus({preventScroll:true})}if(n.dataset.tudo!==undefined){marcados=new Set(n.checked?chaves():[]);pinta();j.pe.querySelector('[data-tudo]')?.focus()}});
  j.d.addEventListener('click',async e=>{
   const a=e.target.closest('[data-tira-arq]');if(a){const f=a.closest('form');guardaForm();const id0=aberto,r=rascunho;ocupar(j,true);let er='';try{await chama({acao:'retirar',id:t.id,item:f.dataset.i,arquivo:a.dataset.tiraArq})}catch(x){er=x.message}ocupar(j,false);aberto=id0;rascunho=r;await le();if(er)falha(j,er);return}
   const b=e.target.closest('[data-pt]');if(!b||b.disabled||j.ocupada)return;const k=b.dataset.pt,i=t?.itens.find(x=>x.id===b.dataset.i);
   if(k==='reler')return le();if(k==='refazer')return abre('refazer:'+i.id);if(k==='entregar')return abre('entregar:'+i.id);if(['prazo','devolver','repassar','trocar'].includes(k))return abre(k);
   if(k==='fecha-form'){if(mexeu&&!await window.PortalAviso.perguntar({titulo:'Descartar o que você escreveu?',texto:'Nada disso foi enviado ainda.',manter:'Continuar escrevendo',fazer:'Descartar'}))return;return abre('')}
   if(k==='manda-form')return mandaForm(b.closest('form'),b);
   if(k==='ok1')return darOk([i.id+':'+i.rev],b);if(k==='ok-marcados')return darOk([...marcados],b);
   if(k==='ok-todos'){confirma=t.itens.some(x=>['fazer','refazer'].includes(x.estado));if(!confirma)return darOk(chaves(),b);visto=chaves();pinta();j.co.scrollTop=0;j.co.querySelector('[data-pt=confirma]')?.focus();return}
   if(k==='nao-confirma'){confirma=false;return pinta()}if(k==='confirma')return darOk(visto,b);
   if(k==='desfazer')return faz({acao:'desfazer',item:i.id},b,()=>dizer('Ok desfeito.'));if(k==='retirar')return faz({acao:'retirar_refazer',id:t.id,item:i.id,rev:i.rev},b,()=>dizer('Pedido de refazer retirado.'));
   if(k==='aceitar'||k==='manter')return faz({acao:'responder_prazo',id:t.id,pedido:t.pedidoPrazo.id,aceitar:k==='aceitar'},b,()=>dizer(k==='aceitar'?'Novo prazo aceito.':'Prazo mantido.'));
   if(k==='cancelar'&&await window.PortalAviso.perguntar({titulo:'Cancelar '+P.esta+'?',texto:t.titulo+(C&&t.frequencia!=='once'?'. Vale só para este dia; a rotina continua nos outros.':''),manter:'Voltar',fazer:'Cancelar '+P.nome.toLowerCase()}))return faz({acao:'cancelar',id:t.id,version:t.version,motivo:''},b,()=>dizer(P.nome+' cancelad'+P.g+'.'));
  });
  let visto=[];await le();
 }
 /* Listas de Tarefas: enviadas, para conferir e recebidas */
 const TOM={atrasada:'vm',refazer:'vm',devolvida:'vm',conferir:'az',andamento:'am',fazer:'nt',conferida:'vd'};
 const peso=r=>(r.podeConferir&&(r.esperando||r.situacao.id==='devolvida'||r.pedidoPrazo)?0:['atrasada','refazer'].includes(r.situacao.id)?1:r.situacao.id==='conferida'?3:2);
 function lista(el,vista,o={}){
  const P=o.checklist?CHECK:TAREFA,C=P===CHECK;
  const NOME={enviadas:'Passei para a equipe',conferir:'Para conferir',recebidas:'Recebidas por mim',equipe:'Tarefas da equipe'}[vista],pede=()=>le();let vez=0,dados=null,ultima='';
  el.classList.add('pt-quadro');el.innerHTML='<section class="pt-bl"><header><h2>'+NOME+'</h2><em hidden></em></header><div class="pt-ls" aria-busy="true"><p class="pt-esp" role="status">Carregando…</p></div></section>';
  const corpo=el.querySelector('.pt-ls'),num=el.querySelector('em'),confere=vista==='conferir',barra=doc.createElement('div');let marcados=new Set(),pedido=null,ocupado=false;
  if(confere){barra.className='pt-barra';barra.hidden=true;corpo.before(barra)}
  const daTarefa=ids=>dados.itens.filter(r=>ids.has(r.id)).flatMap(r=>r.vistos);
  function pintaBarra(){
   if(!confere)return;const l=dados.itens,m=marcados.size,n=daTarefa(marcados).length;barra.hidden=!l.length;
   if(pedido){const alvo=l.filter(r=>pedido.ids.has(r.id)),fica=alvo.reduce((s,r)=>s+r.total-r.entregues,0);barra.innerHTML='<div class="pt-cf" role="alert"><p><b>'+itens(pedido.vistos.length)+(pedido.vistos.length===1?' entregue recebe ok':' entregues recebem ok')+' em '+P.n(pedido.ids.size)+'.'+'</b> '+(fica?(fica===1?'Fica 1 item pendente.':'Ficam '+fica+' itens pendentes.'):'Nada fica pendente.')+'</p><div class="pt-ac">'+bt('volta','Voltar')+bt('confirma','Confirmar','pt-vd','todos')+'</div></div>';return}
   barra.innerHTML='<div class="pt-bs"><label class="pt-tudo"><input type="checkbox" data-tudo'+(m&&m===l.length?' checked':'')+'><span>'+(m?m+' de '+P.n(l.length):'Selecionar')+'</span></label>'+bt('marcados',n?'Dar ok em '+itens(n):'Dar ok nos selecionados','','ok',m?'':'disabled')+bt('todos','Vi tudo, dar ok em todos','pt-vd','todos')+'</div>';
   const t=barra.querySelector('[data-tudo]');t.indeterminate=m>0&&m<l.length;
  }
  async function confirma(){
   if(ocupado||!pedido)return;ocupado=true;for(const b of barra.querySelectorAll('button'))b.disabled=true;
   try{const r=await agir(P,{acao:'ok',vistos:pedido.vistos});marcados.clear();pedido=null;
    if(r.ok)dizer('Ok dado em '+itens(r.ok)+(r.fora.length?'. '+itens(r.fora.length)+(r.fora.length===1?' mudou e ficou de fora.':' mudaram e ficaram de fora.'):''),{acao:['Desfazer',async()=>{try{await agir(P,{acao:'desfazer',grupo:r.grupo});dizer('Ok desfeito.');mudou()}catch(e){dizer(e.message,{erro:true})}}]});
    else dizer('Os itens mudaram. Confira de novo antes de dar ok.',{erro:true});mudou()}
   catch(e){dizer(e.message,{erro:true})}finally{ocupado=false;await le()}
  }
  async function le(){
   if(!el.isConnected)return solta();const n=++vez;try{const d=await api('lista?'+P.q+'&vista='+vista);if(n!==vez||!el.isConnected)return;dados=d;for(const k of marcados)if(!d.itens.some(r=>r.id===k))marcados.delete(k);if(pedido&&!ocupado&&!d.itens.length)pedido=null;pinta();pintaBarra()}catch(e){if(n===vez&&el.isConnected){corpo.removeAttribute('aria-busy');corpo.innerHTML='<p class="pt-esp" role="alert">'+esc(e.message)+'</p>'+bt('reler','Tentar de novo')}}
  }
  function pinta(){
   const l=dados.itens.slice().sort((a,b)=>peso(a)-peso(b)||(a.due+a.hora).localeCompare(b.due+b.hora)),q=(el.dataset.busca||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),v=q?l.filter(r=>[r.titulo,r.de.name,r.para.name,r.branch].join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q)):l,outros=dados.outros||[];
   num.hidden=false;num.textContent=v.length+outros.length;corpo.removeAttribute('aria-busy');
   const html=v.length+outros.length?'<ul>'+v.map(r=>'<li>'+(confere?'<label class="pt-sel"><input type="checkbox" data-marca="'+r.id+'"'+(marcados.has(r.id)?' checked':'')+' aria-label="Selecionar '+esc(r.titulo)+'"></label>':'')+'<button type="button" data-tarefa="'+r.id+'" aria-label="Abrir: '+esc(r.titulo)+'"><span class="pt-l1"><b>'+esc(r.titulo)+'</b><small>'+esc((r.minha?'De '+r.de.name:'Para '+r.para.name)+(C?' · '+VEZES[r.frequencia]:'')+' · '+r.branch)+'</small></span><span class="pt-l2">'+esc(prazo(r.due,r.hora))+'</span><span class="pt-l3">'+r.entregues+' de '+r.total+'</span><span class="pt-st pt-t-'+TOM[r.pedidoPrazo?'refazer':r.situacao.id]+'">'+esc(r.pedidoPrazo&&!r.minha?'Pediu outro prazo':r.situacao.nome)+'</span></button></li>').join('')+outros.map(r=>'<li><button type="button" data-antigo="'+r.id+'" aria-label="Conferir: '+esc(r.titulo)+'"><span class="pt-l1"><b>'+esc(r.titulo)+'</b><small>'+esc(['Para '+r.para,'Conferir na tela completa',r.branch].filter(Boolean).join(' · '))+'</small></span><span class="pt-l2">'+esc(prazo(r.due,r.hora||'23:59'))+'</span><span class="pt-l3"></span><span class="pt-st pt-t-az">Para conferir</span></button></li>').join('')+'</ul>':'<p class="pt-esp">'+(q?'Nada com esse nome.':vista==='conferir'?'Nada esperando sua conferência.':'Nada por aqui.')+'</p>';
   if(html!==ultima){ultima=html;const f=doc.activeElement?.dataset?.tarefa;corpo.innerHTML=html;if(f)corpo.querySelector('[data-tarefa="'+f+'"]')?.focus({preventScroll:true})}
   el.dispatchEvent(new CustomEvent('pt-lista',{detail:{vista,total:l.length+outros.length},bubbles:true}));
  }
  el.addEventListener('change',e=>{const n=e.target;if(n.dataset.marca){n.checked?marcados.add(n.dataset.marca):marcados.delete(n.dataset.marca);pintaBarra()}else if(n.dataset.tudo!==undefined){marcados=new Set(n.checked?dados.itens.map(r=>r.id):[]);ultima='';pinta();pintaBarra();barra.querySelector('[data-tudo]')?.focus()}});
  if(confere)barra.addEventListener('click',e=>{const k=e.target.closest('[data-pt]:not(:disabled)')?.dataset.pt;if(!k||ocupado)return;if(k==='confirma')return confirma();if(k==='volta')pedido=null;else{const ids=new Set(k==='todos'?dados.itens.map(r=>r.id):marcados);pedido={ids,vistos:daTarefa(ids)}}pintaBarra();barra.querySelector(pedido?'[data-pt=confirma]':'[data-pt=todos]')?.focus()});
  el.addEventListener('click',e=>{const b=e.target.closest('[data-tarefa]');const velho=e.target.closest('[data-antigo]');if(velho)o.antigo?.(velho.dataset.antigo,velho.querySelector('b').textContent);else if(b)window.PortalPassar[C?'checklist':'tarefa'](b.dataset.tarefa,{saiu:pede});else if(e.target.closest('[data-pt=reler]'))le()});
  const solta=()=>removeEventListener('portal-work-change',pede);addEventListener('portal-work-change',pede);le();
  return {atualizar:le,buscar(q){el.dataset.busca=q;if(dados)pinta()}};
 }
 // Aviso do sino ou do celular: abre a tarefa por cima da tela em que a pessoa está.
 if(!mae&&window===window.top){
  const AVISO=/(?:^|\/)case(?:\/|%2F)(PT[TC]-[0-9a-f-]{36}|RGD-\d{4}-\d{2}-\d{2})$/i,acha=h=>AVISO.exec(h)?.[1];let antes=acha(location.hash)?'#inicio':location.hash||'#inicio';
  const abreJa=(id,ate=Date.now()+180000)=>{if(window.PortalAccount?.member&&doc.querySelector('#app main#main'))/^RGD/i.test(id)?window.PortalRegistro?.abrir({dia:id.slice(4)}):(/^PTC/i.test(id)?checklist:tarefa)(id.slice(4));else if(Date.now()<ate)setTimeout(abreJa,300,id,ate)};
  const rota=e=>{const id=acha(location.hash);if(id){e?.stopImmediatePropagation();history.replaceState(history.state,'',antes);if(doc.querySelector(/^RGD/i.test(id)?'.pt-jan.rd-jan':'.pt-jan.pt-tarefa'))return;abreJa(id)}else if(e?.type==='hashchange'&&e.newURL&&acha(e.newURL))e.stopImmediatePropagation();else antes=location.hash||'#inicio'};
  for(const t of ['popstate','hashchange'])addEventListener(t,rota,true);if(acha(location.hash))rota();
  // Chegou aviso novo de tarefa ou checklist no sino: as telas abertas buscam de novo. Só lê o que o sino já trouxe.
  let dono=null,vi=null;setInterval(()=>{const O=window.OperationsPortal;if(!O?.owner||doc.hidden)return;const ids=(O.notices||[]).filter(n=>/^(PT[TC]|RGD)-/.test(n.case_id)).map(n=>n.id);
   if(dono!==O.owner||!vi){dono=O.owner;vi=new Set(ids);return}const nova=ids.some(i=>!vi.has(i));for(const i of ids)vi.add(i);if(nova)mudou()},4000);
 }
 window.PortalPassar=Object.freeze({pecas:Object.freeze({api,janela,ocupar,campo,grupo,chip,bt,esc,dizer,mudou,dm,hoje}),abrir:mae?mae.abrir:abrir,tarefa:mae?mae.tarefa:tarefa,abrirChecklist:mae?mae.abrirChecklist:abrirChecklist,checklist:mae?mae.checklist:checklist,lista,opcoes:check=>api('opcoes'+(check?'?de=checklist':''))});
})();
