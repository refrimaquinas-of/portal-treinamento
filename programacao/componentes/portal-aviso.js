'use strict';
// Avisos e perguntas do Portal. Uma peça só: as telas internas chamam a janela principal e nunca desenham o próprio aviso.
// PortalAviso.dizer(frase,{erro,acao:[nome,função],ms}) · PortalAviso.mostrar({tipo,titulo,texto,acao}) · await PortalAviso.perguntar({...}) · PortalAviso.comprovante({...})
(()=>{
 if(window.PortalAviso)return;
 let mae=null;try{if(window.top!==window&&window.top.PortalAviso)mae=window.top.PortalAviso}catch{}
 if(mae){window.PortalAviso=mae;return}
 const doc=document,TIPO={certo:['check','status'],fora:['ban','status'],erro:['x','alert'],atencao:['alerta','alert'],andamento:['envio','status']};
 const DESENHO={check:'<path d="M20 6 9 17l-5-5"/>',ban:'<circle cx="12" cy="12" r="9"/><path d="m5.7 5.7 12.6 12.6"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',alerta:'<path d="M12 8v5M12 17h.01"/><path d="m21.7 18-8-14a2 2 0 0 0-3.4 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3"/>',envio:'<path d="M12 3v12M17 8l-5-5-5 5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>',sino:'<path d="M10.3 21a2 2 0 0 0 3.4 0M3.3 15.3A1 1 0 0 0 4 17h16a1 1 0 0 0 .7-1.7C19.4 14 18 12.5 18 8A6 6 0 0 0 6 8c0 4.500-1.400 6-2.700 7.300"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/>'};
 const icone=n=>{const s=doc.createElement('span');s.className='pa-ic';s.setAttribute('aria-hidden','true');s.innerHTML='<svg viewBox="0 0 24 24">'+DESENHO[n]+'</svg>';return s};
 const el=(t,c,x)=>{const n=doc.createElement(t);if(c)n.className=c;if(x!=null)n.textContent=x;return n};
 const botao=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
 /* Frases: a lista única. null = a tela já mostra, não avisa. */
 const FRASES={
  'Alterações salvas':null,'Alteração salva':null,'Informações salvas':null,'Salvo':null,'Registro salvo':null,'Registro salvo nesta demonstração':null,'Registro salvo nesta prévia local':null,'Etapa atualizada':null,'Situação da tarefa atualizada':null,'Lista atualizada':null,'Reação enviada':null,'Mensagem enviada':null,'Comentário enviado':null,'Comentário registrado':null,'Resposta salva':null,'Marcador criado':null,'Envio concluído':null,'Mensagem privada enviada':null,'Tarefa salva':null,'Andamento atualizado':null,'Visibilidade atualizada':null,'Imagens externas bloqueadas':['Imagens externas bloqueadas'],'Organização do Marketing atualizada':null,'Permissão atualizada':null,'Conversas marcadas como lidas':null,'Responsáveis atualizados':null,'Acesso à área atualizado':null,'Padrão salvo':null,'Modelo atualizado':null,'Informação registrada com histórico':null,'Seus atalhos foram zerados':['Atalhos zerados'],
  'Item excluído':['Excluído'],'Aprovação registrada':['Aprovado'],'Arquivos recebidos':['Arquivos enviados'],'Remoção de arquivos concluída':['Arquivos retirados da pasta'],'E-mail enviado e salvo em Enviados':['E-mail enviado','Está em Enviados.'],'Os códigos já estão atualizados':['Os códigos já estavam atualizados'],'Registrado com histórico e autoria':['Registrado','Ficou no histórico com o seu nome.'],'Mensagem com visibilidade enviada':null
 };
 const RUIM=/(^|\s)(não (foi|foram|pôde|puderam|conseguiu|permitiu|suportad|aceit|liberad|está|pode|tem)|indispon|inválid|falha|falhou|erro|bloquead|limitou|se perdeu|sem conexão|não disponível|passa do limite|maior que)/i;
 const PEDE=/^(nenhum|sem conexão|exporte até|cadastro de outro setor|seu perfil tem|o nome da conta|o preenchimento foi|texto muito extenso|selecione|escolha|escreva|preencha|use até|confira|revise|entre na conta|aguarde|conclua|envie os|salve os|feche e|atualize a|limite de|para imprimir|o formulário mudou|a (mensagem|conversa|solicitação) mudou|este processo recebeu|o aviso continua|mantenha|um envio)/i;
 const AZUL=/^(rascunho recuperado|enviando quando|foto guardada|respeite seu ritmo|download)/i;
 const FORA=/\b(cancelad|excluíd|removid|retirad|descartad|encerrad|desativad|desvinculad|recusad|apagad|ocultad|arquivad)[oa]s?\b/i;
 function ler(frase,erro){
  let s=String(frase??'').replace(/\s+/g,' ').trim().replace(/ com sucesso(?=[.!]|$)/i,'').replace(/!+/g,'.');if(!s)return null;
  const m=/^(.+?)(?:\.\s+(.+))?$/.exec(s.replace(/\.$/,'')),t=m[1],r=m[2]?m[2].replace(/([^.?])$/,'$1.'):'';
  if(!erro&&Object.hasOwn(FRASES,t)){if(!FRASES[t])return r&&(RUIM.test(r)||/^(atualize|reabra)/i.test(r))?{tipo:'atencao',titulo:t,texto:r}:null;return {tipo:FORA.test(t)?'fora':'certo',titulo:FRASES[t][0],texto:r||FRASES[t][1]||''}}
  if(!erro&&/^(Solicitação|Pedido|Tarefa) movid[ao] para /i.test(t))return null;
  if(!erro&&AZUL.test(t))return {tipo:'andamento',barra:false,some:true,titulo:t,texto:r};
  if(!erro&&/^sem conexão/i.test(t))return {tipo:'atencao',titulo:t,texto:r};
  const tipo=erro||RUIM.test(t)?(!erro&&PEDE.test(t)?'atencao':'erro'):PEDE.test(t)?'atencao':FORA.test(t)?'fora':'certo';
  return {tipo,titulo:t,texto:r};
 }
 /* Onde desenhar: por cima da janela aberta, também a de uma tela interna. */
 const topo=()=>[...doc.querySelectorAll('dialog[open]')].filter(d=>d.matches(':modal')).at(-1);
 let atual=null,relogio=0,guarda=0,ultimo={chave:'',em:0,n:0};
 // No celular a caixinha não cobre a barra de botões presa no pé do formulário, nem a de uma tela interna.
 function pe(d,y){
  const w=d.defaultView;for(const e of d.elementsFromPoint(w.innerWidth/2,y)){
   if(e.closest('.pa-aviso'))continue;
   if(e.localName==='iframe')try{const r=e.getBoundingClientRect(),t=pe(e.contentDocument,y-r.top);return t===null?null:t+r.top}catch{return null}
   for(let n=e;n&&n!==d.body;n=n.parentElement){const p=w.getComputedStyle(n).position;if(p!=='sticky'&&p!=='fixed'||n.localName==='dialog')continue;const r=n.getBoundingClientRect();if(r.height<w.innerHeight*.45&&r.top>w.innerHeight*.4&&n.querySelector('button,a'))return r.top}
  }return null;
 }
 function lugar(){
  if(!atual)return;const casa=topo()||doc.body;if(atual.parentNode!==casa)casa.append(atual);
  const v=window.visualViewport,cel=innerWidth<768;let baixo=12,cima=14;
  if(cel){const nav=doc.querySelector('.portal-tabbar,.p3-tabbar,#p3-tabbar,nav[data-p3-tabs]')||[...doc.querySelectorAll('nav')].find(n=>getComputedStyle(n).position==='fixed'&&n.getBoundingClientRect().bottom>innerHeight-4&&n.offsetHeight&&n.offsetHeight<110);const h=!casa.matches('dialog')&&nav?.getClientRects().length?innerHeight-nav.getBoundingClientRect().top:0,teclado=v?Math.max(0,innerHeight-v.height-v.offsetTop):0;baixo=Math.max(h,teclado)+12;const p=pe(doc,innerHeight-Math.max(h,teclado)-26);if(p!==null&&p>innerHeight*.3)baixo=Math.max(baixo,innerHeight-p+12)}
  else{const barra=casa.matches('dialog')?null:doc.querySelector('#app>.workspace>header,.topbar,#topbar'),r=barra?.getBoundingClientRect();if(r&&r.top<8&&r.height&&r.height<110)cima=Math.max(14,r.bottom+14)}
  atual.style.setProperty('--pa-baixo',baixo+'px');atual.style.setProperty('--pa-cima',cima+'px');
 }
 function sair(n=atual,ja){if(!n||n!==atual&&!n.isConnected)return;if(n===atual){atual=null;clearTimeout(relogio);clearInterval(guarda)}if(ja)return n.remove();n.dataset.saindo='';setTimeout(()=>n.remove(),170)}
 function mostrar(o){
  if(!doc.body){doc.addEventListener('DOMContentLoaded',()=>mostrar(o),{once:true});return null}
  const tipo=TIPO[o.tipo]?o.tipo:'certo',chave=tipo+'|'+(o.grupo||o.titulo),agora=Date.now();
  let titulo=o.titulo;
  if(o.vezes&&chave===ultimo.chave&&agora-ultimo.em<9000&&atual){ultimo.n++;titulo=o.vezes(ultimo.n)}else ultimo.n=1;
  ultimo.chave=chave;ultimo.em=agora;
  sair(atual,true);
  const n=el('div','pa-aviso');n.dataset.tipo=tipo;n.setAttribute('role',TIPO[tipo][1]);n.append(icone(TIPO[tipo][0]));
  const c=el('div','pa-texto');c.append(el('b','',titulo));if(o.texto)c.append(el('small','',o.texto));
  if(tipo==='andamento'&&o.barra!==false){const b=el('div','pa-barra'),i=el('i');b.append(i);c.append(b);n.andar=p=>{i.style.width=Math.max(4,Math.min(100,p))+'%'}}
  n.append(c);
  if(o.acao)n.append(botao('pa-acao',o.acao[0],()=>{sair(n);o.acao[1]()}));
  const x=botao('pa-fechar',null,()=>sair(n));x.setAttribute('aria-label','Fechar aviso');x.append(icone('x'));n.append(x);
  atual=n;lugar();guarda=setInterval(()=>{if(!n.isConnected||n.parentNode!==(topo()||doc.body))lugar()},140);
  const fica=tipo==='erro'||tipo==='atencao'||tipo==='andamento'&&!o.some,ms=o.ms??(o.acao?8000:4000);
  const conta=()=>{clearTimeout(relogio);if(!fica)relogio=setTimeout(()=>sair(n),ms)};
  n.onpointerenter=n.onfocusin=()=>clearTimeout(relogio);n.onpointerleave=n.onfocusout=conta;conta();
  n.fechar=()=>sair(n);return n;
 }
 function dizer(frase,o={}){const l=ler(frase,o.erro);if(!l)return null;return mostrar({...l,...(o.tipo?{tipo:o.tipo}:{}),...(o.calmo?{barra:false,some:true}:{}),acao:o.acao,ms:o.ms,vezes:o.acao?null:n=>l.titulo+' · '+n+' vezes'})}
 /* Perguntas */
 let aberta=Promise.resolve();
 function janela(o){
  return new Promise(pronto=>{
   const volta=doc.activeElement,d=el('dialog','pa-janela');let fim=false;const fecha=v=>{if(fim)return;fim=true;d.close();d.remove();pronto(v);try{if(volta?.isConnected&&!v)volta.focus({preventScroll:true})}catch{}};
   d.setAttribute('aria-labelledby','pa-titulo');
   d.addEventListener('cancel',e=>{e.preventDefault();fecha(false)});d.addEventListener('pointerdown',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)fecha(false)}});
   o(d,fecha);doc.body.append(d);d.showModal();const alvo=d.querySelector('[data-pa-foco]')||d.querySelector('button');alvo.focus({preventScroll:true});const rever=()=>{if(d.open&&!d.contains(doc.activeElement?.closest?.('button,textarea,input')??null))alvo.focus({preventScroll:true})};requestAnimationFrame(()=>requestAnimationFrame(rever));setTimeout(rever,120);
  });
 }
 // {titulo,item:{nome,detalhe,valor},texto,aviso,motivos:[...]|true,obrigatorio,manter,fazer,perigo}
 function perguntar(o){
  const vez=()=>janela((d,fecha)=>{
   const h=el('div','pa-titulo',o.titulo);h.setAttribute('role','heading');h.setAttribute('aria-level','2');h.id='pa-titulo';d.append(h);const c=el('div','pa-corpo');
   if(o.item?.nome){const i=el('div','pa-item');i.append(el('b','',o.item.nome));if(o.item.detalhe)i.append(el('small','',o.item.detalhe));if(o.item.valor)i.append(el('strong','',o.item.valor));c.append(i)}
   let motivo='',campo=null,erro=null;
   const falta=()=>{erro?.remove();erro=el('small','pa-falta');erro.setAttribute('role','alert');erro.append(icone('info'),el('span','',campo&&!campo.hidden?'Escreva o motivo':'Escolha um motivo'));(campo&&!campo.hidden?campo:c.querySelector('fieldset')||campo).after(erro);if(campo&&!campo.hidden)campo.focus()};
   if(o.motivos){
    campo=el('textarea','pa-campo');campo.rows=3;campo.maxLength=o.maximo||1000;campo.setAttribute('aria-label',o.rotulo||'Motivo');
    if(Array.isArray(o.motivos)){const f=el('fieldset');f.append(el('legend','',o.pergunta||'Por quê?'));for(const m of [...o.motivos,'Outro motivo']){const b=botao('pa-motivo',m,()=>{for(const x of f.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b));erro?.remove();campo.hidden=m!=='Outro motivo';motivo=campo.hidden?m:'';if(!campo.hidden)campo.focus()});b.setAttribute('aria-pressed','false');f.append(b)}campo.hidden=true;c.append(f,campo)}
    else{const l=el('label','pa-rotulo',o.pergunta||'Motivo');l.append(campo);c.append(l)}
   }
   if(o.texto){const p=el('p','pa-nota');p.append(icone(o.sino?'sino':'info'),el('span','',o.texto));c.append(p)}
   if(c.childNodes.length)d.append(c);
   const r=el('footer'),m=botao('pa-bt',o.manter||'Voltar',()=>fecha(false));m.dataset.paFoco='';
   const f=botao('pa-bt '+(o.perigo===false?'azul':'vermelho'),o.fazer||'Continuar',()=>{if(o.motivos){if(!campo.hidden)motivo=campo.value.trim();if(!motivo&&o.obrigatorio!==false)return falta()}fecha(o.motivos?{motivo}:true)});
   r.append(m,f);d.append(r);
  });
  const p=aberta.then(vez,vez);aberta=p.catch(()=>{});return p;
 }
 // O número comprido aparece como nas listas: letras do setor e os oito primeiros sinais.
 const curto=v=>String(v).replace(/^([A-Za-z]+-)?([0-9a-f]{8})-[0-9a-f]{4}-[0-9a-f-]+$/i,'$1$2');
 // Comprovante de pedido novo: {titulo,texto,linhas:[[nome,valor]],outro:[nome,fn],acompanhar:[nome,fn]}
 function comprovante(o){
  sair(atual,true);
  return janela((d,fecha)=>{
   d.classList.add('pa-comprovante');const t=el('div','pa-ok');t.append(icone('check'));const h=el('div','pa-titulo',o.titulo);h.setAttribute('role','heading');h.setAttribute('aria-level','2');h.id='pa-titulo';t.append(h);if(o.texto)t.append(el('p','',o.texto));d.append(t);
   if(o.linhas?.length){const l=el('dl');for(const [a,b] of o.linhas){const v=el('div');v.append(el('dt','',a),el('dd','',a==='Número'?curto(b):b));l.append(v)}d.append(l)}
   const r=el('footer');if(o.outro)r.append(botao('pa-bt',o.outro[0],()=>{fecha(false);o.outro[1]()}));
   const b=botao('pa-bt azul',o.acompanhar?.[0]||'Fechar',()=>{fecha(false);o.acompanhar?.[1]?.()});b.dataset.paFoco='';r.append(b);d.append(r);
  });
 }
 // Pedido criado no formulário geral. Quem chama só passa o que o servidor devolveu.
 function pedido(d){
  const ver=()=>{location.hash='real-pedido/'+encodeURIComponent(d.id)};if(d.modo==='conversa')return ver();
  if(/^#(pedir\/novo|nova-solicitacao)/.test(location.hash))location.hash='marketing/solicitacoes';
  return comprovante({titulo:'Pedido enviado',texto:'Está com '+(d.setor?'o setor '+d.setor:'o Marketing')+'.',linhas:[...(d.titulo?[['Pedido',d.titulo]]:[]),['Número',String(d.id)],...(/^\d{4}-\d{2}-\d{2}$/.test(d.entrega||'')?[['Entrega prevista',d.entrega.split('-').reverse().join('/')]]:[])],outro:window.PortalMarketingIntake?['Fazer outro',()=>window.PortalMarketingIntake.open(doc.querySelector('[data-action="new-request"]')||doc.body)]:null,acompanhar:['Acompanhar',ver]});
 }
 // Botão trabalhando: mesma largura, palavra do que está acontecendo. Devolve quem desfaz. Se a tela já trocou o texto, não mexe.
 const FAZ=[[/^salvar/i,'Salvando'],[/^(re)?enviar/i,'Enviando'],[/^cancelar/i,'Cancelando'],[/^excluir|^apagar/i,'Excluindo'],[/^publicar/i,'Publicando'],[/^aprovar/i,'Aprovando']];
 function ocupado(b,antes){
  const agora=(b?.textContent||'').trim(),nova=FAZ.find(x=>x[0].test(agora))?.[1];
  if(!nova||agora!==antes||b.hasAttribute('aria-label')||!b.getClientRects().length)return null;
  const nos=[...b.childNodes],e=b.style,w=e.width,m=e.minWidth;e.minWidth=e.width=b.getBoundingClientRect().width+'px';b.replaceChildren(nova);
  const volta=()=>{e.width=w;e.minWidth=m;if(b.textContent===nova)b.replaceChildren(...nos)};
  if(b.scrollWidth>b.clientWidth+1){volta();return null}
  return volta;
 }
 addEventListener('resize',lugar);addEventListener('scroll',()=>{if(atual)lugar()},{passive:true,capture:true});window.visualViewport?.addEventListener('resize',lugar);
 addEventListener('hashchange',()=>{if(atual&&/^(erro|atencao)$/.test(atual.dataset.tipo))sair()});
 window.PortalAviso=Object.freeze({mostrar,dizer,ler,perguntar,comprovante,pedido,ocupado,fechar:()=>sair()});
})();
