'use strict';
// Registrar o dia: o que já foi feito e não estava na Agenda. Uma janela só, aberta por Meu dia, Agenda, Tarefas, Checklists e pelo sino.
// PortalRegistro.abrir({dia,id,tipo}) · PortalRegistro.quadro(elemento) · PortalRegistro.pode()
(()=>{
 if(window.PortalRegistro||!window.PortalPassar)return;
 let mae=null;try{if(window.top!==window&&window.top.PortalRegistro)mae=window.top.PortalRegistro}catch{}
 const doc=document,{api,janela,ocupar,campo,grupo,chip,bt,esc,dizer,mudou,dm}=window.PortalPassar.pecas;
 const TINTA={producao:'#102d56'},CORES={producao:'#f2c200',reuniao:'#6b2fb0',gravacao:'#0a6f85',viagem:'#e06a00',montagem:'#1f7a3d',evento:'#b3261e',criacao:'#1856a9',escritorio:'#4f6079',ausente:'#4f6079'};
 const T={producao:'M14 3H6v18h12V7ZM14 3v4h4M9 13h6M9 17h6',reuniao:'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',gravacao:'M4 8h3l2-3h6l2 3h3v11H4ZM12 16.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4Z',viagem:'M5 16V11l2-5h10l2 5v5ZM5 11h14M7.5 19v-3M16.5 19v-3',montagem:'M4 10v10h16V10M3 10l2-6h14l2 6ZM9 20v-6h6v6',evento:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3l-5.5 2.9 1-6.2L3 9.6l6.2-.9Z',criacao:'M4 20h4L20 8l-4-4L4 16Z',escritorio:'M3 5h18v12H3ZM8 21h8M12 17v4',ausente:'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',check:'M9 4h6v3H9ZM15 5h4v16H5V5h4M9 14l2 2 4-4',mais:'M12 5v14M5 12h14'};
 const ic=n=>'<svg class="pt-i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+(T[n]||T.producao)+'"/></svg>';
 const tile=b=>'<i class="rd-ti" style="--c:'+(b==='check'?'#1f7a3d':CORES[b]||'#4f6079')+';--k:'+(TINTA[b]||'#fff')+'">'+ic(b)+'</i>';
 const hm=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0'),mh=s=>{const [a,b]=String(s||'').split(':').map(Number);return a*60+(b||0)};
 const du=m=>{const h=Math.floor(m/60),r=m%60;return h?h+' h'+(r?' '+String(r).padStart(2,'0')+' min':''):r+' min'};
 const nomeDia=(d,hoje,curto)=>{const s=new Date(d+'T12:00:00-03:00').toLocaleDateString('pt-BR',{weekday:curto?'short':'long',timeZone:'America/Araguaina'}).replace(/-feira|\./g,'');return (d===hoje?'Hoje':s[0].toUpperCase()+s.slice(1))+(curto?' ':', ')+dm(d)};
 const quando=v=>{const p=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Araguaina',dateStyle:'short',timeStyle:'short'}).format(new Date(v));return dm(p.slice(0,10))+' às '+p.slice(11)};
 const pode=()=>{try{const a=window.top.PortalAccount||window.PortalAccount;return !!a?.member&&!a.visitor&&a.user?.department==='marketing'}catch{return false}};
 const PX=.78;
 // Lugar de cada atividade: no mesmo horário ficam lado a lado, sem uma cobrir a outra.
 function colunas(lista){
  let grupo=[],ate=-1;const fecha=()=>{const n=Math.max(0,...grupo.map(g=>g.col))+1;for(const g of grupo)g.de=n;grupo=[]};
  for(const a of lista){const fim=Math.max(a.fim,a.ini+30/PX);if(a.ini>=ate)fecha();let c=0;while(grupo.some(g=>g.col===c&&g.vis>a.ini))c++;a.col=c;a.vis=fim;grupo.push(a);ate=Math.max(ate,fim)}fecha();return lista;
 }
 async function abrir(o={}){
  if(doc.querySelector('.pt-jan.rd-jan'))return;
  const j=janela('Registrar o dia','rd-jan');j.sub.textContent='Hoje e os dois dias úteis anteriores. Dia mais antigo, só com a liberação da liderança.';j.co.innerHTML='<p class="pt-esp" role="status">Carregando…</p>';
  j.saiu=()=>{removeEventListener('portal-work-change',relê);o.saiu?.()};
  let d=null,f=null,base='',meu=false,chave=crypto.randomUUID();
  // Sugere o fim do último horário vazio. Sem horário vazio, a pessoa informa.
  const inicial=()=>{const g=d.vazios.at(-1);return {id:'',revision:0,titulo:'',tipo:d.tipos.some(t=>t.id===o.tipo)?o.tipo:'',inicio:g?hm(Math.max(g[0],g[1]-60)):'',fim:g?hm(g[1]):'',loja:d.loja,inteira:true,ligado:'',ligadoId:''}};
  const lê=()=>{const F=j.co.querySelector('form.rd-fo');if(!F||!f)return;for(const k of ['titulo','inicio','fim','loja'])if(F.elements[k])f[k]=F.elements[k].value;const t=F.querySelector('[name=tipo]:checked');if(t)f.tipo=t.value};
  const marca=()=>JSON.stringify(f),limpa=x=>{f=x||inicial();base=marca();chave=crypto.randomUUID()};
  j.suja=()=>{lê();return !!f&&marca()!==base&&(!!f.id||!!f.titulo.trim())};
  async function traz(dia,manter){
   const n=await api('/registro-dia'+(dia?'?dia='+encodeURIComponent(dia):''));if(!j.d.open)return;lê();d=n;
   const antes=manter&&f;if(!antes)limpa();else if(f.id&&![...d.atividades,...d.virou].some(a=>a.id===f.id&&a.revision===f.revision))limpa();pinta();
  }
  // Algo mudou em outra tela: busca de novo sem mexer no que está sendo escrito.
  const relê=()=>{if(meu||j.ocupada||!d)return;traz(d.dia,true).catch(()=>{})};
  function aviso(){
   lê();if(!f.inicio||!f.fim)return ['er','Informe quando começou e quando terminou.'];const a=mh(f.inicio),b=mh(f.fim);if(b<=a)return ['er','O fim precisa ser depois do início.'];if(f.dia&&f.dia!==d.dia)return ['',''];
   if(d.dia===d.hoje&&b>d.agora)return ['er','Esse horário ainda não chegou. Agora são '+hm(d.agora)+'.'];
   const l=[],s=d.atividades.find(x=>x.id!==f.id&&x.ini<b&&x.fim>a);if(s)l.push('No mesmo horário de '+s.titulo+'. A hora conta uma vez no total.');
   if(d.almoco&&a<d.almoco[1]&&b>d.almoco[0])l.push('O almoço, das '+hm(d.almoco[0])+' às '+hm(d.almoco[1])+', não entra no total.');
   if(!d.janela||a<d.janela[0]||b>d.janela[1])l.push('Fora do expediente fica no registro, mas não soma no total.');
   if(f.tipo&&d.tipos.find(t=>t.id===f.tipo)?.conta===0)l.push('Este tipo fica no registro, mas não soma no total.');return l.length?['av',l.join(' ')]:['',''];
  }
  const cel=()=>matchMedia('(max-width:700px)').matches;
  function linha(){
   if(cel()){
    const t=[...d.atividades.map(a=>({m:a.ini,h:botao(a,'rd-l')})),...d.vazios.map(v=>({m:v[0],h:'<button type="button" class="rd-l rd-vz" data-vz="'+v.join(':')+'"><i class="rd-ti">'+ic('mais')+'</i><span><b>Sem registro</b><small>'+hm(v[0])+' às '+hm(v[1])+' · '+du(v[1]-v[0])+'</small></span></button>'}))].sort((a,b)=>a.m-b.m);
    return '<div class="rd-ls">'+(t.map(x=>x.h).join('')||'<p class="pt-esp">Nada registrado neste dia.</p>')+'</div>';
   }
   const J=d.janela||[480,1080],i=Math.min(J[0],...d.atividades.map(a=>Math.floor(a.ini/60)*60)),z=Math.max(J[1],...d.atividades.map(a=>Math.min(1440,Math.ceil(a.fim/60)*60))),y=m=>Math.round((m-i)*PX);
   const horas=[];for(let h=Math.ceil(i/60);h*60<=z;h++)horas.push('<u style="top:'+y(h*60)+'px"><b>'+h+'h</b></u>');
   return '<div class="rd-tl" style="height:'+(y(z)+12)+'px">'+horas.join('')+(d.almoco?'<div class="rd-al" style="top:'+y(d.almoco[0])+'px;height:'+(y(d.almoco[1])-y(d.almoco[0]))+'px"><b>Almoço</b></div>':'')+
    '<div class="rd-pista">'+d.vazios.map(v=>'<button type="button" class="rd-vz" data-vz="'+v.join(':')+'" style="top:'+y(v[0])+'px;height:'+Math.max(12,y(v[1])-y(v[0])-2)+'px"><span>'+ic('mais')+'Sem registro, '+hm(v[0])+' às '+hm(v[1])+'</span></button>').join('')+
    colunas(d.atividades.map(a=>({...a}))).map(a=>botao(a,'rd-ev',(y(a.fim)-y(a.ini)<46?' rd-cu':''),'top:'+y(a.ini)+'px;height:'+Math.max(28,y(a.fim)-y(a.ini)-2)+'px;left:'+(a.col/a.de*100)+'%;width:calc('+(100/a.de)+'% - 4px);--c:'+(CORES[a.base]||'#4f6079'))).join('')+'</div>'+
    (d.dia===d.hoje&&d.agora>=i&&d.agora<=z?'<s style="top:'+y(d.agora)+'px" title="Agora"></s>':'')+'</div>';
  }
  function botao(a,cl,extra='',st=''){
   const h=a.status==='em_andamento'?a.inicio+', em andamento':a.inicio+' às '+a.termino,dep=a.depois?'Registrado depois':'',nome=[a.titulo,h,dep].filter(Boolean).join('. ');
   const dentro=(cl==='rd-l'?tile(a.base):'')+'<span><b>'+esc(a.titulo)+'</b><small>'+h+(dep?' · '+dep:'')+'</small></span>',cls=cl+extra+(a.id===f.id?' rd-on':'');
   return a.ajusta?'<button type="button" class="'+cls+'" data-ed="'+esc(a.id)+'" style="'+st+'" title="'+esc(nome)+'" aria-label="Corrigir: '+esc(nome)+'">'+dentro+'</button>':'<div class="'+cls+' rd-fixo" style="'+st+'" title="'+esc(nome)+'">'+dentro+'</div>';
  }
  const depois=()=>d.atividades.find(a=>a.id===f.id)?.depois;
  function forma(){
   if(d.fechado&&!f.id)return '<div class="rd-fo"><h3 tabindex="-1">Dia fechado</h3><p class="pt-esp">Não aceita registro novo. Toque em uma atividade sua para corrigir.</p></div>';
   const c=!!f.id,t=d.tipos.map(x=>chip('radio','tipo',x.id,x.name,x.id===f.tipo)).join('');
   return '<form data-no-draft class="pt-fr rd-fo" novalidate><h3 tabindex="-1">'+(c?'Corrigir atividade':'O que você já fez')+'</h3>'+
    (f.inteira?campo('Atividade','<input name="titulo" maxlength="180" autocomplete="off" placeholder="Ex.: separei as artes de janeiro" value="'+esc(f.titulo)+'">')+grupo('Tipo','<div class="pt-cps rd-tp">'+t+'</div>'):'<p class="rd-ag"><b>'+esc(f.titulo)+'</b>'+(f.dia?'Dia '+curto(f.dia)+'. Informe quando terminou nesse mesmo dia.':'Veio da Agenda. Aqui muda só o horário; o resto continua por lá.')+'</p>')+
    '<div class="rd-hr">'+campo('Começou','<input name="inicio" type="time" value="'+f.inicio+'">')+campo('Terminou','<input name="fim" type="time" value="'+f.fim+'">')+(f.inteira?campo('Loja','<select name="loja">'+d.lojas.map(l=>'<option'+(l===f.loja?' selected':'')+'>'+esc(l)+'</option>').join('')+'</select>'):'')+'</div>'+
    '<p class="rd-av" role="status"></p>'+(c&&depois()?'<p class="rd-de">Registrado depois, em '+quando(depois())+'.</p>':'')+
    '<div class="pt-ac">'+(c?(f.inteira?bt('excluir','Excluir','pt-vm'):'')+bt('voltar','Voltar'):'')+bt('manda-form',c?'Salvar':'Incluir no dia','pt-az')+'</div></form>'+
    (!c&&d.sugestoes.length?'<section class="rd-sg"><h3>Entregas de hoje sem horário</h3>'+d.sugestoes.map((s,i)=>'<div>'+tile(s.ligado==='checklist'?'check':d.tipos.find(t=>t.id===s.tipo)?.base)+'<p><b>'+esc(s.titulo)+'</b><small>'+s.inicio+' às '+s.fim+'</small></p>'+bt('sugestao','Incluir','','','data-i="'+i+'" aria-label="Incluir '+esc(s.titulo)+'"')+'</div>').join('')+'</section>':'');
  }
  const curto=x=>x.split('-').reverse().slice(0,2).join('/');
  const virou=()=>d.virou.length?'<section class="rd-vi" aria-label="Falta o horário certo"><h3>Falta o horário certo</h3><p>'+(d.virou.length===1?'Ficou aberta':'Ficaram abertas')+' de um dia para o outro. Só '+(d.virou.length===1?'conta':'contam')+' depois que você disser quando terminou.</p>'+d.virou.map(v=>'<div><p><b>'+esc(v.titulo)+'</b><small>Começou em '+curto(v.dia)+' às '+v.inicio+' e foi encerrada em '+curto(v.ateDia)+' às '+v.ate+'</small></p>'+(v.ajusta?bt('virou','Informar horário','','','data-i="'+esc(v.id)+'" aria-label="Informar horário: '+esc(v.titulo)+'"'):'<small>Feita em grupo. Corrija pela Agenda.</small>')+'</div>').join('')+'</section>':'';
  const total=()=>'<b>'+du(d.total)+'</b> '+(d.esperado?'de '+du(d.esperado):d.total===1?'registrado':'registradas');
  function pinta(){
   const y=j.co.scrollTop,tem=d.dias.map(x=>'<button type="button" class="rd-d'+(x.dia===d.dia?' rd-on':'')+'" data-dia="'+x.dia+'" aria-pressed="'+(x.dia===d.dia)+'">'+nomeDia(x.dia,d.hoje,cel())+'</button>').join('');
   j.co.innerHTML='<div class="rd-cab"><div class="rd-ds" role="group" aria-label="Dia">'+tem+'</div>'+(d.lidera?bt('liberar','Liberar um dia'):'')+'</div>'+
    '<div class="rd-g"><section class="rd-pl"><h3>'+nomeDia(d.dia,d.hoje)+'<span>'+total()+'</span></h3>'+virou()+(d.feriado?'<p class="rd-nt">Feriado.</p>':d.folga?'<p class="rd-nt">Sua folga.</p>':'')+linha()+'</section><div class="rd-la">'+forma()+'</div></div>';
   j.co.scrollTop=y;recado();
  }
  function recado(frase){const p=j.co.querySelector('.rd-av');if(!p)return;lê();const [t,x]=frase?['er',frase]:(!f?.inicio||!f?.fim)&&marca()===base?['','']:aviso();p.className='rd-av'+(t?' rd-'+t:'');p.textContent=x}
  const mostra=()=>{pinta();const F=j.co.querySelector('.rd-la');if(cel())F.scrollIntoView({block:'start'});F.querySelector('h3')?.focus({preventScroll:true})};
  const larga=async()=>{if(!j.suja())return true;return !!await window.PortalAviso.perguntar({titulo:'Descartar o que você escreveu?',texto:'Ainda não foi salvo.',manter:'Continuar escrevendo',fazer:'Descartar'})};
  const edita=id=>{const a=d.atividades.find(x=>x.id===id);if(!a?.ajusta)return false;limpa({id:a.id,revision:a.revision,titulo:a.titulo,tipo:a.tipo,inicio:a.inicio,fim:a.termino,loja:a.loja,inteira:a.inteira,ligado:'',ligadoId:''});mostra();return true};
  const avisa=()=>{meu=true;try{mudou()}finally{meu=false}};
  async function manda(corpo,rota,botao,feito){
   ocupar(j,true,botao);if(botao)botao.querySelector('span').textContent='Salvando…';
   try{const r=await api('/registro-dia'+rota,corpo,chave);ocupar(j,false,botao);limpa();try{await traz(d.dia)}catch{}feito?.(r);avisa()}
   catch(e){ocupar(j,false,botao);if(e.status===409){const m=e.message;await traz(d.dia,true).catch(()=>{});recado(m)}else recado(e.message);j.co.querySelector('.rd-av')?.scrollIntoView({block:'nearest'})}
  }
  async function enviar(botao){
   if(j.ocupada)return;const [t,m]=aviso(),e=f.inteira&&!f.titulo.trim()?['Escreva o que você fez.','titulo']:f.inteira&&!f.tipo?['Escolha o tipo da atividade.','tipo']:t==='er'?[m,'fim']:null;
   if(e){j.co.querySelector('.rd-fo [name='+e[1]+']')?.focus();recado(e[0]);return}
   const c={dia:f.dia||d.dia,inicio:f.inicio,fim:f.fim,...(f.inteira?{titulo:f.titulo.trim(),tipo:f.tipo,loja:f.loja}:{}),...(f.id?{id:f.id,revision:f.revision}:{}),...(f.ligado?{ligado:f.ligado,ligadoId:f.ligadoId}:{})},novo=!f.id;
   await manda(c,'',botao,r=>pronto(r.id,novo?'Incluída no seu dia.':'Correção salva.'));
  }
  // O resultado aparece no próprio dia, em destaque.
  function pronto(id,frase){const e=[...j.co.querySelectorAll('[data-ed]')].find(x=>x.dataset.ed===id);e?.classList.add('rd-novo');if(!cel())e?.scrollIntoView({block:'nearest'});const p=j.co.querySelector('.rd-av');if(p){p.className='rd-av rd-ok';p.textContent=frase}j.co.querySelector('.rd-fo h3')?.focus({preventScroll:true})}
  j.d.addEventListener('submit',e=>{e.preventDefault();if(e.target.classList.contains('rd-fo'))enviar(j.co.querySelector('[data-pt=manda-form]'))});
  j.d.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.target.matches('.rd-fo input:not([type=radio])')){e.preventDefault();enviar(j.co.querySelector('[data-pt=manda-form]'))}});
  for(const t of ['input','change'])j.d.addEventListener(t,e=>{if(e.target.closest('.rd-fo'))recado()});
  j.d.addEventListener('click',async e=>{
   const b=e.target.closest('button');if(!b||j.ocupada||b.closest('dialog')!==j.d)return;const q=b.dataset.pt;
   if(b.dataset.dia){if(b.dataset.dia===d.dia||!await larga())return;ocupar(j,true);try{const n=b.dataset.dia;ocupar(j,false);await traz(n)}catch(x){ocupar(j,false);recado(x.message)}return}
   if(b.dataset.vz){const [a,z]=b.dataset.vz.split(':').map(Number);lê();if(f.id){if(!await larga())return;limpa()}f.inicio=hm(a);f.fim=hm(z);if(!f.titulo.trim())base=marca();mostra();j.co.querySelector('.rd-fo [name=titulo]')?.focus({preventScroll:true});return}
   if(b.dataset.ed){if(await larga())edita(b.dataset.ed);return}
   if(q==='virou'){const v=d.virou.find(x=>x.id===b.dataset.i);if(!v||!await larga())return;limpa({id:v.id,revision:v.revision,titulo:v.titulo,tipo:v.tipo,inicio:v.inicio,fim:'',loja:v.loja,inteira:false,ligado:'',ligadoId:'',dia:v.dia});mostra();j.co.querySelector('.rd-fo [name=fim]')?.focus({preventScroll:true});return}
   if(q==='voltar'){if(await larga()){limpa();mostra()}return}
   if(q==='manda-form')return enviar(b);
   if(q==='excluir'){const id=f.id,rev=f.revision;return manda({id,revision:rev},'/excluir',b,r=>dizer('Atividade excluída do dia.',{acao:['Desfazer',async()=>{try{await api('/registro-dia/desfazer',{id,revision:r.revision});if(j.d.open)await traz(d.dia,true);avisa()}catch(x){dizer(x.message,{erro:true})}}]}))}
   if(q==='sugestao'){const s=d.sugestoes[+b.dataset.i];if(!s)return;
    // Checklist não tem tipo: a pessoa escolhe antes de incluir.
    if(!s.tipo||!d.tipos.some(t=>t.id===s.tipo)){if(!await larga())return;limpa({...inicial(),titulo:s.titulo,tipo:'',inicio:s.inicio,fim:s.fim,loja:d.lojas.includes(s.loja)?s.loja:d.loja,ligado:s.ligado,ligadoId:s.id});mostra();recado();const p=j.co.querySelector('.rd-av');p.className='rd-av rd-av2';p.textContent='Escolha o tipo e confira o horário.';return}
    if(!await larga())return;chave=crypto.randomUUID();return manda({dia:d.dia,titulo:s.titulo.slice(0,180),tipo:s.tipo,inicio:s.inicio,fim:s.fim,loja:d.lojas.includes(s.loja)?s.loja:d.loja,ligado:s.ligado,ligadoId:s.id},'',b,r=>pronto(r.id,'Incluída no seu dia, com o horário da entrega.'))}
   if(q==='liberar')liberar(()=>traz(d.dia,true).catch(()=>{}));
  });
  let l=cel();const tam=()=>{if(d&&l!==cel()){l=cel();lê();pinta()}};addEventListener('resize',tam);j.d.addEventListener('close',()=>removeEventListener('resize',tam));
  try{await traz(o.dia)}catch(e){if(o.dia&&e.status===403)try{await traz()}catch(x){e=x}if(!d){j.co.innerHTML='<p class="pt-esp" role="alert">'+esc(e.message)+'</p>'+bt('de-novo','Tentar de novo');j.co.querySelector('[data-pt=de-novo]').onclick=()=>{j.d.close();abrir(o)};return}}
  addEventListener('portal-work-change',relê);if(o.id)edita(o.id);else if(o.vazio&&!d.fechado){f.inicio=hm(o.vazio[0]);f.fim=hm(o.vazio[1]);base=marca();mostra();j.co.querySelector('.rd-fo [name=titulo]')?.focus({preventScroll:true})}
 }
 /* Liderança libera um dia mais antigo para uma pessoa */
 async function liberar(feito){
  const j=janela('Liberar um dia','rd-lib');j.sub.textContent='A pessoa passa a poder registrar naquele dia.';j.co.innerHTML='<p class="pt-esp" role="status">Carregando…</p>';let c;
  const pinta=()=>{j.co.innerHTML='<form data-no-draft class="pt-fr" novalidate>'+grupo('Para quem','<div class="pt-cps">'+c.pessoas.map(p=>chip('radio','pessoa',p.id,p.name)).join('')+'</div>')+campo('Dia','<input type="date" name="dia" max="'+c.hoje+'">','rd-data')+'<p class="pt-er" role="alert"></p><div class="pt-ac">'+bt('manda-form','Liberar','pt-az')+'</div></form>'+(c.dias.length?'<section class="rd-sg"><h3>Dias liberados</h3>'+c.dias.map((x,i)=>'<div><p><b>'+esc(x.name)+'</b><small>'+x.dia.split('-').reverse().join('/')+'</small></p>'+bt('retirar','Retirar','','','data-i="'+i+'" aria-label="Retirar a liberação de '+esc(x.name)+'"')+'</div>').join('')+'</section>':'')};
  const erro=t=>{const p=j.co.querySelector('.pt-er');if(p)p.textContent=t};
  const faz=async(corpo,b)=>{ocupar(j,true,b);try{await api('/registro-dia/liberar',corpo);c=await api('/registro-dia/liberados');ocupar(j,false,b);pinta();feito?.()}catch(e){ocupar(j,false,b);erro(e.message)}};
  const manda=()=>{const F=j.co.querySelector('form'),p=F.querySelector('[name=pessoa]:checked')?.value,dia=F.elements.dia.value;if(!p||!dia)return erro(p?'Escolha o dia.':'Escolha a pessoa.');faz({pessoa:p,dia,liberar:true},j.co.querySelector('[data-pt=manda-form]'))};
  j.d.addEventListener('submit',e=>{e.preventDefault();if(!j.ocupada)manda()});
  j.d.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||j.ocupada)return;if(b.dataset.pt==='manda-form')manda();if(b.dataset.pt==='retirar'){const x=c.dias[+b.dataset.i];faz({pessoa:x.id,dia:x.dia,liberar:false},b)}});
  try{c=await api('/registro-dia/liberados');if(j.d.open)pinta()}catch(e){j.co.innerHTML='<p class="pt-esp" role="alert">'+esc(e.message)+'</p>'}
 }
 /* Seu dia, em Meu dia: a linha do dia, com um bloco por atividade e o que falta registrar */
 let ultimo=null,entrou=false;const eu=()=>window.PortalAccount?.user?.id||'',hr=m=>Math.floor(m/60)+'h'+(m%60?String(m%60).padStart(2,'0'):'');
 const nq=(n,u,v)=>n+' '+(n===1?u:v),junta=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' e '+l.at(-1);
 function quadro(el){
  const cx=el.closest('section')||el;let vez=0,d=null;const le=async()=>{const n=++vez;try{const x=await api('/registro-dia');ultimo={de:eu(),d:x};if(n===vez&&el.isConnected)pinta(x)}catch{if(n===vez&&!el.dataset.tem)cx.hidden=true}};
  const ficou=id=>{try{return sessionStorage.getItem('rd-segue')===d.dia+id}catch{return false}},horas=a=>hr(a.ini)+(a.status==='em_andamento'?' até agora':' às '+hr(a.fim));
  function pinta(x){
   d=x;const J=d.janela||[480,1080],i=Math.min(J[0],...d.atividades.map(a=>Math.floor(a.ini/60)*60)),z=Math.max(J[1],...d.atividades.map(a=>Math.min(1440,Math.ceil(a.fim/60)*60))),p=m=>(Math.max(i,Math.min(z,m))-i)/(z-i)*100;
   const larg=el.clientWidth||300,cabe=(a,b)=>(p(b)-p(a))/100*larg,st=(a,b)=>'left:'+p(a).toFixed(2)+'%;width:'+Math.max(0,p(b)-p(a)).toFixed(2)+'%;';
   const longa=d.atividades.find(a=>a.status==='em_andamento'&&d.agora-a.ini>=240&&!ficou(a.id)),at=colunas(d.atividades.map(a=>({...a}))),passo=larg<460?120:60,hs=[];
   for(let h=Math.ceil(i/passo)*passo;h<=z;h+=passo)hs.push('<u style="left:'+p(h).toFixed(2)+'%"'+(p(h)>94?' class="rd-ult"':p(h)<2?' class="rd-pri"':'')+'>'+h/60+'h</u>');
   const v=d.vazios.map(q=>'das '+hr(q[0])+' às '+hr(q[1])),feitas=d.atividades.filter(a=>a.status==='concluida').length,n=d.atividades.length,so=d.folga||d.feriado;
   cx.hidden=false;el.dataset.tem='1';
   el.innerHTML=(so&&!n?'':'<div class="rd-re'+(entrou?'':' rd-ani')+'" role="group" aria-label="Linha do dia">'+(d.almoco?'<div class="rd-alm" style="'+st(...d.almoco)+'"><b>'+(cabe(...d.almoco)>52&&!d.atividades.some(a=>a.ini<d.almoco[1]&&a.fim>d.almoco[0])?'Almoço':'')+'</b></div>':'')+
    d.vazios.map(q=>'<button type="button" class="rd-va" data-vz="'+q.join(':')+'" style="'+st(...q)+'" aria-label="Sem registro das '+hr(q[0])+' às '+hr(q[1])+'. Registrar">'+(cabe(...q)>22?ic('mais'):'')+'</button>').join('')+
    at.map((a,k)=>'<button type="button" class="rd-at'+(a===at.find(y=>longa&&y.id===longa.id)?' rd-longa':'')+'" data-k="'+k+'" style="'+st(a.ini,a.fim)+'top:'+(a.col/a.de*100)+'%;height:'+(100/a.de)+'%;--c:'+(CORES[a.base]||'#4f6079')+';--k:'+(TINTA[a.base]||'#fff')+';--n:'+k+'" aria-label="'+esc(a.titulo)+', '+horas(a)+'">'+(cabe(a.ini,a.fim)>64&&a.de<3?'<span>'+esc(a.titulo)+'</span>':'')+'</button>').join('')+
    (d.agora>=i&&d.agora<=z?'<s style="left:'+p(d.agora).toFixed(2)+'%" title="Agora, '+hr(d.agora)+'"></s>':'')+'</div><div class="rd-es" aria-hidden="true">'+hs.join('')+'</div><p class="rd-qm" role="status">'+(n?'Toque em um bloco para ver a atividade.':'Nenhuma atividade registrada até agora.')+'</p>')+
    (longa?'<div class="rd-per"><p><b>'+esc(longa.titulo)+'</b> está aberta desde as '+hr(longa.ini)+'. Já terminou?</p><div><button type="button" class="btn" data-rd="segue">Ainda estou fazendo</button><button type="button" class="btn" data-rd="agenda">Abrir a Agenda</button></div></div>':'')+
    '<p class="rd-co">'+(d.feriado?'Hoje é feriado.':d.folga?'Hoje é sua folga.':'')+(n?(so?' ':'')+(feitas===n?'<b>'+nq(n,'atividade concluída','atividades concluídas')+'</b>':'<b>'+nq(n,'atividade','atividades')+'</b>, '+nq(feitas,'concluída','concluídas')):'')+'</p>'+
    (so?'':'<p class="rd-ap">'+(v.length?'Falta registrar '+junta(v.slice(0,3))+(v.length>3?', e mais '+(v.length-3):'')+'.':n?'Nenhum horário vazio até agora.':'')+'</p>')+
    (d.virou?.length?'<p class="rd-ap">Falta o horário certo de '+nq(d.virou.length,'atividade','atividades')+' de outro dia.</p>':'')+(d.total?'<p class="rd-pq">'+du(d.total)+' de trabalho registrado</p>':'');
   entrou=true;el._at=at;
  }
  const mostra=a=>{const q=el.querySelector('.rd-qm');if(!q||!a)return;q.innerHTML='<i style="--c:'+(CORES[a.base]||'#4f6079')+'"></i><span><b>'+esc(a.titulo)+'</b> '+horas(a)+'</span><button type="button" class="rd-ab" data-rd="abre">Abrir</button>';q._a=a};
  const abre=a=>{if(a.ajusta)window.PortalRegistro.abrir({id:a.id});else location.hash='marketing/agenda'};
  if(!el.dataset.liga){el.dataset.liga='1';
   el.addEventListener('pointerover',e=>{const b=e.target.closest('.rd-at');if(b&&e.pointerType==='mouse')mostra(el._at[+b.dataset.k])});el.addEventListener('focusin',e=>{const b=e.target.closest('.rd-at');if(b)mostra(el._at[+b.dataset.k])});
   el.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.dataset.vz)return window.PortalRegistro.abrir({vazio:b.dataset.vz.split(':').map(Number)});
    if(b.dataset.k){const a=el._at[+b.dataset.k];return e.pointerType==='touch'?mostra(a):abre(a)}
    if(b.dataset.rd==='abre')return abre(el.querySelector('.rd-qm')._a);if(b.dataset.rd==='agenda'){location.hash='marketing/agenda';return}
    if(b.dataset.rd==='segue'){const a=d.atividades.find(y=>y.status==='em_andamento'&&d.agora-y.ini>=240);try{sessionStorage.setItem('rd-segue',d.dia+a.id)}catch{}el.querySelector('.rd-per').remove();el.querySelector('.rd-longa')?.classList.remove('rd-longa')}})}
  const pede=()=>{if(el.isConnected)le();else solta()},solta=()=>{removeEventListener('portal-work-change',pede);clearInterval(rel)},rel=setInterval(()=>{if(!el.isConnected)solta();else if(!doc.hidden&&!el.contains(doc.activeElement))le()},300000);addEventListener('portal-work-change',pede);if(ultimo&&ultimo.de===eu()&&ultimo.d.dia===window.PortalPassar.pecas.hoje())pinta(ultimo.d);le();
 }
 window.PortalRegistro=Object.freeze({abrir:mae?mae.abrir:abrir,quadro,pode});
})();
