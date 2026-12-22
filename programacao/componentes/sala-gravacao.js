'use strict';
(()=>{
// Combina somente pistas publicadas na sala. Não captura a área de trabalho do organizador.
const dark='#0b1d35', blue='#143252', ink='#f4f8ff', gold='#ffe319';
const events=['participantConnected','participantDisconnected','trackSubscribed','trackUnsubscribed','trackMuted',
  'trackUnmuted','localTrackPublished','localTrackUnpublished','reconnected','localTrackSubscribed'];
const live=(p,t)=>Boolean(p&&!p.isMuted&&t?.readyState==='live'&&t.enabled&&!t.muted);
function drawVideo(ctx,v,x,y,w,h){
  if(!v.videoWidth||!v.videoHeight||v.readyState<2)return;
  const ratio=Math.min(w/v.videoWidth,h/v.videoHeight);
  const W=Math.round(v.videoWidth*ratio),H=Math.round(v.videoHeight*ratio);
  ctx.drawImage(v,Math.round(x+(w-W)/2),Math.round(y+(h-H)/2),W,H);
}
class Composition{
  constructor(channel,title){
    this.channel=channel;this.title=String(title||'Sala do Portal').slice(0,100);
    this.sources=new Map();this.closed=false;
    this.canvas=document.createElement('canvas');this.canvas.width=1280;this.canvas.height=720;
    this.ctx=this.canvas.getContext('2d',{alpha:false});
    this.sync=this.sync.bind(this);
  }
  async init(){
    const audio=this.audio=new AudioContext({sampleRate:48000});
    const sink=this.sink=audio.createMediaStreamDestination();
    const limiter=this.limiter=audio.createDynamicsCompressor();
    limiter.threshold.value=-12;limiter.ratio.value=6;limiter.connect(sink);
    const quiet=this.quiet=audio.createConstantSource();
    quiet.offset.value=0;quiet.connect(limiter);quiet.start();
    await audio.resume();
    if(this.closed||audio.state!=='running')throw new Error('Ative o áudio desta sala e volte a gravar.');
    this.layer=document.createElement('div');this.layer.className='rm-record-media';
    this.layer.setAttribute('aria-hidden','true');this.layer.inert=true;
    document.body.append(this.layer);
    for(const key of events)this.channel.on(key,this.sync);
    this.sync();this.draw();
    this.stream=new MediaStream([...this.canvas.captureStream(15).getVideoTracks(),...sink.stream.getAudioTracks()]);
    this.frame=setInterval(()=>this.draw(),1000/15);
    this.recheck=setInterval(this.sync,1000);
    return this.stream;
  }
  sync(){
    if(this.closed||!this.layer)return;
    const ch=this.channel;
    const all=[ch.localParticipant,...ch.remoteParticipants.values()];
    const keep=new Set();
    for(const person of all){
      for(const kind of ['camera','screen_share','microphone','screen_share_audio']){
        const pub=person.getTrackPublication(kind);
        const track=pub?.track?.mediaStreamTrack;
        if(!track||pub.isMuted||track.readyState!=='live'||!track.enabled)continue;
        const id=person.identity+'-'+kind;keep.add(id);
        if(this.sources.get(id)?.track===track)continue;
        this.remove(id);
        const entry={person,kind,track,pub,owner:pub.track};
        this.sources.set(id,entry);
        if(track.kind==='video'){
          const v=entry.video=document.createElement('video');
          v.width=kind==='screen_share'?1280:480;v.height=kind==='screen_share'?720:270;
          v.muted=true;v.playsInline=true;v.autoplay=true;v.tabIndex=-1;
          this.layer.append(v);
          if(entry.owner.attach)entry.owner.attach(v);
          else v.srcObject=new MediaStream([track]);
          v.muted=true;v.play().catch(()=>{});
        }else{
          const node=entry.node=this.audio.createMediaStreamSource(new MediaStream([track]));
          node.connect(this.limiter);
        }
      }
    }
    for(const id of this.sources.keys())if(!keep.has(id))this.remove(id);
    if(this.audio.state==='suspended')this.audio.resume().catch(()=>{});
  }
  remove(id){
    const e=this.sources.get(id);if(!e)return;
    this.sources.delete(id);
    e.node?.disconnect();
    if(e.video){try{e.owner.detach?.(e.video)}catch{}e.video.pause();e.video.srcObject=null;e.video.remove()}
  }
  draw(){
    if(this.closed)return;
    const ctx=this.ctx;
    ctx.fillStyle=dark;ctx.fillRect(0,0,1280,720);
    const views=[...this.sources.values()].filter(e=>e.video&&live(e.pub,e.track));
    const screen=views.find(e=>e.kind==='screen_share');
    const cams=views.filter(e=>e!==screen);
    const side=screen&&cams.length?(cams.length<=4?248:354):0;
    if(screen)drawVideo(ctx,screen.video,0,0,1280-side,720);
    if(cams.length){
      const width=side||1280;
      const cols=side?(cams.length<5?1:Math.ceil(Math.sqrt(cams.length*side/720))):Math.ceil(Math.sqrt(cams.length));
      const rows=Math.ceil(cams.length/cols);
      const dw=width/cols,dh=720/rows;
      cams.forEach((cam,i)=>{
        const y=Math.round(Math.floor(i/cols)*dh),x=Math.round(1280-width+(i%cols)*dw);
        ctx.fillStyle=blue;ctx.fillRect(x+2,y+2,dw-4,dh-4);
        drawVideo(ctx,cam.video,x+2,y+2,dw-4,dh-4);
        if(dw>140&&dh>=95){
          ctx.font='500 15px "Segoe UI",sans-serif';
          const label=(cam.person.name||'Participante').trim().slice(0,66);
          const w=Math.min(dw-22,ctx.measureText(label).width+22);
          ctx.fillStyle='rgba(5,21,44,.86)';ctx.fillRect(x+10,y+dh-37,w,26);
          ctx.fillStyle=ink;ctx.textAlign='left';ctx.fillText(label,x+20,y+dh-18,w-19);
        }
      });
    }else if(!screen){
      ctx.textAlign='center';ctx.fillStyle=gold;ctx.fillRect(598,260,84,6);
      ctx.fillStyle=ink;ctx.font='600 36px "Segoe UI",sans-serif';ctx.fillText(this.title,640,342,1180);
      ctx.fillStyle='#bcd5fa';ctx.font='23px "Segoe UI",sans-serif';
      ctx.fillText(this.channel.state==='connected'?'Sala do Portal  ·  Sem câmera ou apresentação ativa':'Reconectando à sala',640,401);
    }
  }
  dispose(){
    if(this.closed)return;this.closed=true;
    clearInterval(this.frame);clearInterval(this.recheck);
    for(const key of events)this.channel.off(key,this.sync);
    for(const id of this.sources.keys())this.remove(id);
    this.layer?.remove();for(const track of this.stream?.getTracks()||[])track.stop();
    try{this.quiet?.stop()}catch{}this.audio?.close().catch(()=>{});
  }
}

'use strict';
// Sala do Portal. Nada deste arquivo envia mídias ou caminhos locais ao servidor.
(()=>{
 const create=(tag,cls,txt)=>{
  const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;
 };
 const action=(txt,cls,fn)=>{
  const b=create('button',cls,txt);b.type='button';b.onclick=fn;return b;
 };
 const mark=(name='record')=>{
  const paths={
   record:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4" fill="currentColor" stroke="none"/>',
   folder:'<path d="M3 19V5h6l3 3h9v11H3z"/><path d="M3 11h18"/>',
   stop:'<rect x="4" y="4" width="16" height="16" rx="3" fill="currentColor"/>',
   finish:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
   save:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
   close:'<path d="m6 6 12 12m0-12L6 18"/>'
  };
  const node=create('span','rm-rec-icon');
  node.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
  return node;
 };
 const hostFrame=()=>{try{return window.frameElement?.hasAttribute('data-call-room')?parent.PortalMeetingDock:null}catch{return null}};
 const timer=ms=>[Math.floor(ms/3600000),Math.floor(ms/60000)%60,Math.floor(ms/1000)%60].map(n=>String(Math.max(n,0)).padStart(2,'0')).join(':');
 const bytes=n=>n>=1073741824?(n/1073741824).toLocaleString('pt-BR',{maximumFractionDigits:2})+' GB':Math.max(.01,n/1048576).toLocaleString('pt-BR',{maximumFractionDigits:2})+' MB';
 const friendly=e=>{
  if(['NotAllowedError','SecurityError'].includes(e?.name))return 'Autorize a gravação em uma pasta local onde você pode salvar arquivos.';
  if(['QuotaExceededError','UnknownError','NoModificationAllowedError'].includes(e?.name))return 'Confira o espaço em disco e a permissão de escrita na pasta.';
  if(e?.name==='NotFoundError')return 'Não localizei os arquivos. Escolha a pasta da reunião que contém Gravacao.json e a subpasta Partes.';
  if(['TimeoutError','TypeError','NetworkError'].includes(e?.name))return 'Não foi possível confirmar o acesso. Verifique a conexão com o Portal.';
  if(e?.name==='AbortError')return 'Operação cancelada.';
  return e?.message||'Não foi possível concluir a operação. Confira a pasta selecionada.';
 };
 const locker=()=>{
  let mark,closed=false;
  const release=()=>{mark?.release().catch(()=>{});mark=null};
  const renew=async()=>{
   if(closed||!navigator.wakeLock||document.hidden||mark&&!mark.released)return;
   const fresh=await navigator.wakeLock.request('screen').catch(()=>null);
   if(!fresh)return;
   if(closed||document.hidden||mark&&!mark.released)fresh.release().catch(()=>{});
   else mark=fresh;
  };
  document.addEventListener('visibilitychange',renew);
  renew();
  return ()=>{closed=true;release();document.removeEventListener('visibilitychange',renew)};
 };
 let kitLoading;
 function library(){
  if(window.PortalRecordingFiles)return Promise.resolve(window.PortalRecordingFiles);
  if(!kitLoading){
   kitLoading=new Promise((ok,no)=>{
    const js=create('script');
    js.src='/sala-arquivos.js?v=2d22b9957c07bca9';
    js.onload=()=>window.PortalRecordingFiles?ok(window.PortalRecordingFiles):no(Error('Não foi possível abrir o gravador.'));
    js.onerror=()=>{js.remove();no(Error('O gravador não carregou. Confira a conexão e tente novamente.'))};
    document.head.append(js);
   }).catch(e=>{kitLoading=null;throw e});
  }
  return kitLoading;
 }
 const supported=()=>window.isSecureContext&&typeof showDirectoryPicker==='function'&&typeof MediaRecorder==='function'&&typeof AudioContext==='function'&&typeof HTMLCanvasElement.prototype.captureStream==='function';
 const unsupported='Para gravar ou reunir os arquivos, use o Chrome ou o Edge atualizado em um computador. Você pode participar da chamada neste aparelho.';
 let binding=null,session=null,modal=null,doneAction=null,promptId=0;
 function closeDialog(){
  if(!modal)return;
  const old=modal;modal=null;promptId++;
  old.dlg.close();old.dlg.remove();
  if(old.origin?.isConnected&&!old.origin.closest('[hidden]'))old.origin.focus({preventScroll:true});
  else binding?.node?.querySelector('.meet-more-btn')?.focus({preventScroll:true});
 }
 function page(title,icon='record',locked=false){
  const prior=modal?.origin||document.activeElement;
  closeDialog();
  const dlg=create('dialog','rm-local-rec');
  dlg.setAttribute('aria-labelledby','rm-local-title');
  const head=create('header'),label=create('h2',null,title),body=create('div','rm-rec-body'),foot=create('footer');
  label.id='rm-local-title';
  const close=action('','rm-rec-close',closeDialog);close.setAttribute('aria-label','Fechar');close.append(mark('close'));
  head.append(mark(icon),label);if(!locked)head.append(close);
  dlg.append(head,body,foot);document.body.append(dlg);
  const ui={id:++promptId,dlg,origin:prior,head,body,foot,
    text(txt,cls=''){const p=create('p',cls,txt);body.append(p);return p},
    info(txt){const box=create('div','rm-rec-note',txt);body.append(box);return box},
    button(txt,cls,fn){const b=action(txt,cls,fn);foot.append(b);return b},
    live:()=>modal===ui&&dlg.open
  };
  modal=ui;
  dlg.oncancel=event=>{event.preventDefault();if(!locked)closeDialog()};
  dlg.showModal();
  return ui;
 }
 function finishView(){
  closeDialog();const leave=doneAction;doneAction=null;
  if(leave)queueMicrotask(leave);
 }
 function result(title,summary,info,ok=false){
  const view=page(title,ok?'finish':'folder',true);
  view.text(summary);
  if(info)view.info(info);
  const b=view.button(doneAction?'Voltar ao Portal':'Concluir','rm-rec-primary',finishView);
  view.dlg.oncancel=e=>{e.preventDefault();finishView()};b.focus({preventScroll:true});
 }
 function waiting(title,txt){
  const ui=page(title,'save',true);
  ui.text(txt);const info=ui.text('Aguarde um momento.','rm-rec-step');info.setAttribute('role','status');
  return ui;
 }
 const parse=room=>{
  try{const meta=JSON.parse(room?.metadata||'{}')?.portalRecording;
   return Number.isSafeInteger(meta?.started)&&Number.isSafeInteger(meta.until)&&meta.until>meta.started?meta:null;
  }catch{return null}
 };
 function display(rec){
  if(rec!==binding)return;
  const {node,channel,badge,button}=rec;
  const mine=session?.holder===rec&&session.phase==='recording';
  const active=mine||rec.notice&&Date.now()<rec.deadline;
  const short=Boolean(mine&&session.untilLocal-Date.now()<35000);
  const text=mine?'Gravando · '+timer(Date.now()-session.start):'Gravação em andamento';
  if(!badge.isConnected&&node.isConnected)(node.querySelector('.video-content')||node).append(badge);
  badge.hidden=!active;
  if(active){
   const hint=short?'Conferindo conexão…':text;
   if(badge.firstElementChild.textContent!==hint)badge.firstElementChild.textContent=hint;
   badge.lastElementChild.hidden=!mine;
  }
  const full=document.documentElement;
  full.toggleAttribute('data-room-recording',!!active);
  if(hostFrame())window.frameElement.toggleAttribute('data-room-recording',!!active);
  const menu=node.querySelector('.meet-more-menu');
  if(menu&&rec.host&&!button.isConnected)menu.prepend(button);
  if(!rec.host&&button.isConnected)button.remove();
  if(rec.host){
   const label=mine?'Parar e exportar':active?'Gravação em andamento':'Gravar reunião';
   if(button.getAttribute('aria-label')!==label){
    button.setAttribute('aria-label',label);button.replaceChildren(mark(mine?'stop':'record'),document.createTextNode(label));
   }
   button.disabled=!!(session&&!mine||active&&!mine||channel.state!=='connected'&&!mine);
   button.classList.toggle('rm-now',mine);
  }
 }
 function received(rec){
  const notice=parse(rec.channel);
  if(notice){
   // Keep a visible notice throughout the lease, including when a participant arrives late.
   rec.deadline=Math.max(Date.now()+1000,Math.min(Date.now()+136000,notice.until+3000));
   if(Math.abs(notice.until-Date.now())>150000)rec.deadline=Date.now()+136000;
  }else rec.deadline=0;
  rec.notice=notice;
  display(rec);
  if(session?.phase==='recording'&&session.holder===rec&&(!notice||notice.started!==session.serverStart))stop('O aviso de gravação foi encerrado na sala.');
 }
 function unbind(rec){
  if(!rec)return;
  rec.channel.off('roomMetadataChanged',rec.refresh);rec.channel.off('reconnected',rec.refresh);
  rec.channel.off('disconnected',rec.disconnected);
  clearInterval(rec.timer);rec.button.remove();rec.badge.remove();
  if(binding===rec){
   binding=null;document.documentElement.removeAttribute('data-room-recording');
   if(hostFrame())window.frameElement.removeAttribute('data-room-recording');
  }
 }
 function attach(node,channel,model,send,host){
  if(!node||!channel)return;
  if(binding?.node===node&&binding.channel===channel){
   binding.model=model;binding.send=send;binding.host=!!host;
   if(binding.host!==binding.prevHost){binding.prevHost=binding.host;display(binding)}
   return;
  }
  if(binding){if(session?.holder===binding)stop('A sala foi alterada.');unbind(binding)}
  const badge=create('div','rm-live-note');
  badge.hidden=true;
  const text=create('span');text.setAttribute('aria-label','A reunião está sendo gravada');
  const end=action('Parar','rm-rec-end',()=>askStop());
  end.setAttribute('aria-label','Parar e exportar gravação');
  badge.append(text,end);
  const button=action('','rm-rec-toggle',()=>{
   const more=node.querySelector('.meet-more-btn');
   if(node.querySelector('.meet-more-menu:not([hidden])'))more?.click();
   if(session?.holder===rec)askStop();else open(rec);
  });
  button.setAttribute('aria-haspopup','dialog');
  const rec=binding={node,channel,model,send,host:!!host,prevHost:!!host,button,badge};
  rec.refresh=()=>received(rec);
  rec.disconnected=()=>{
   if(session?.holder===rec)stop('A sala foi encerrada ou a conexão terminou.');
   else if(modal?.startView)closeDialog();
   unbind(rec);
  };
  rec.timer=setInterval(()=>{if(!rec.node.isConnected)return rec.disconnected();display(rec)},1000);
  channel.on('roomMetadataChanged',rec.refresh);
  channel.on('reconnected',rec.refresh);channel.on('disconnected',rec.disconnected);
  received(rec);
 }

 function call(holder,action,control){
  return holder.send('recording',holder.model.id,{action,...(control?{control}:{})});
 }
 function messageOf(root){return root?.name?'Pasta '+root.name+'. ':''}
 function track(r){
  session=r;
  r.unlock=locker();
  const prevent=e=>{e.preventDefault();e.returnValue=''};
  addEventListener('beforeunload',prevent);
  r.release=()=>{
   if(session!==r)return;
   removeEventListener('beforeunload',prevent);
   clearInterval(r.tick);clearTimeout(r.heartbeat);
   r.unlock();session=null;
   if(binding)display(binding);
  };
 }
 async function open(holder,again=false){
  if(session||holder!==binding||!holder.host)return;
  const ui=page(again?'Verificar pasta':'Gravar reunião');
  ui.startView=true;
  if(!supported()){ui.text(unsupported);ui.button('Entendi','rm-rec-primary',closeDialog);return}
  ui.text('A sala receberá um aviso assim que você começar. Confirme com os participantes antes de gravar.');
  const list=create('div','rm-rec-items');
  for(const [ico,label,desc] of [
   ['record','Vídeo com som','Câmeras e apresentação, sem a tela do Portal.'],
   ['save','Áudio separado','Microfones e áudio compartilhado na sala.'],
   ['folder','Pasta deste computador','Mantenha as partes salvas até conferir os dois arquivos.']
  ]){
   const item=create('div'),copy=create('div');
   copy.append(create('strong',null,label),create('small',null,desc));item.append(mark(ico),copy);list.append(item);
  }
  ui.body.append(list);
  const hours=Math.max(8,Math.ceil((holder.model.length||0)/60));
  ui.info('Para '+hours+' horas, reserve cerca de '+Math.ceil(hours*1.8)+' GB livres. Mantenha o Portal aberto e o computador ligado, sem suspensão.');
  const validity=ui.text('Conferindo acesso…','rm-rec-step');
  validity.setAttribute('role','status');
  ui.button('Cancelar','',closeDialog);
  const go=ui.button('Escolher pasta e gravar','rm-rec-primary',()=>begin(holder,ui));
  go.disabled=true;
  try{
   const [kit,access]=await Promise.all([library(),call(holder,'access')]);
   if(!ui.live())return;
   const format=kit.support();if(!format)throw Error(unsupported);
   if(!access.available)throw Error('Aguarde a sala iniciar e tente novamente.');
   if(access.expires-Date.now()<60000)throw Error('Sua sessão está terminando. Entre novamente no Portal antes de gravar.');
   validity.textContent='Saída em '+format.video.toUpperCase()+' e '+format.audio.toUpperCase()+'.';
   if(access.expires-Date.now()<13*3600000){
    const hm=new Date(access.expires).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
    const warning=ui.text('Sua sessão termina às '+hm+'. Para gravar além desse horário, ative a opção de manter o acesso em Minha conta antes de começar. Use apenas em computador individual.','rm-rec-warning');
    if(access.expires-Date.now()<(holder.model.length||30)*60000)warning.prepend('A sessão é mais curta que a reunião. ');
   }
   go.disabled=false;go.focus({preventScroll:true});
  }catch(err){
   validity.classList.add('rm-rec-warning');validity.textContent=friendly(err);
   go.disabled=false;go.textContent='Verificar novamente';go.onclick=()=>open(holder,true);
  }
 }
 function arm(r,response){
  if(!response?.allowed||response.remaining<5000)throw Error('A autorização de gravação não pôde ser renovada.');
  r.untilLocal=Date.now()+response.remaining-3000;
  r.serverStart=response.started;
  if(response.expires-Date.now()<120000&&!r.warning){
   r.warning=true;
   if(!modal){
    const ui=page('A sessão está terminando','save');
    ui.text('A gravação será finalizada antes de o acesso expirar. Aguarde o salvamento antes de fechar esta janela.');
    ui.button('Continuar','',closeDialog);
    ui.button('Parar e exportar','rm-rec-primary',()=>stop('A sessão está terminando.'));
   }
  }
  clearTimeout(r.heartbeat);
  const delay=Math.max(2500,Math.min(35000,Math.floor((r.untilLocal-Date.now())/3)));
  r.heartbeat=setTimeout(()=>renew(r),delay);
 }
 async function renew(r){
  if(r!==session||r.phase!=='recording')return;
  if(r.untilLocal-Date.now()<8500){stop('A autorização de gravação está terminando.');return}
  try{
   const response=await call(r.holder,'keep',r.control);
   if(r!==session||r.phase!=='recording')return;
   arm(r,response);
  }catch(err){
   if(r!==session||r.phase!=='recording')return;
   if([401,403,404,409,423].includes(err?.status)){stop('O Portal encerrou a autorização de gravação.');return}
   r.heartbeat=setTimeout(()=>renew(r),6000);
  }
 }
 async function releaseLease(r){
  if(!r.granted)return;
  r.granted=false;
  for(let n=0;n<3;n++){
   try{await call(r.holder,'stop',r.control);return}catch(err){
    if(n===2||[401,403,404].includes(err.status))return;
    await new Promise(ok=>setTimeout(ok,350*(n+1)));
   }
  }
 }
 async function begin(holder,ui){
  if(session||holder!==binding||!holder.host||!ui.live())return;
  ui.foot.lastChild.disabled=true;
  let target;
  try{target=await showDirectoryPicker({id:'reuniao-local',mode:'readwrite'})}
  catch(err){
   if(!ui.live())return;
   if(err?.name!=='AbortError')ui.text(friendly(err),'rm-rec-warning');
   ui.foot.lastChild.disabled=false;return;
  }
  if(!ui.live()||holder!==binding||!holder.host||session)return;
  const r={holder,control:crypto.randomUUID(),phase:'preparing',warning:false,parts:0,bytes:0};
  track(r);
  const stage=waiting('Preparando a gravação','Conferindo a pasta e avisando quem está na sala.');
  const ensure=()=>{
   if(r.cancel||holder!==binding||holder.channel.state!=='connected'||!holder.host)throw Error('A sala não está disponível para gravar.');
  };
  try{
   ensure();
   const kit=r.kit=await library();
   r.mixer=new Composition(holder.channel,holder.model.title);
   const stream=await r.mixer.init();
   ensure();
   r.files=new kit.SessionFiles(stream,holder.model.id,(n,b)=>{r.parts=n;r.bytes=b},err=>{
    r.fault=err;
    if(r===session&&r.phase==='recording')stop('A captura foi interrompida. '+friendly(err));
   });
   await r.files.prepare(target);ensure();
   r.granted=true;
   const server=await call(holder,'start',r.control);
   ensure();
   for(let n=0;n<40&&parse(holder.channel)?.started!==server.started;n++)await new Promise(ok=>setTimeout(ok,100));
   ensure();
   if(parse(holder.channel)?.started!==server.started)throw Error('Não recebi a confirmação do aviso na sala. Tente iniciar novamente.');
   arm(r,server);
   // Começar só depois do aviso confirmado no próprio transporte da sala.
   received(holder);
   r.files.start();r.start=Date.now();r.phase='recording';
   r.tick=setInterval(()=>{
    if(r!==session||r.phase!=='recording')return;
    if(Date.now()>=r.untilLocal-5500)stop('Não foi possível renovar a autorização da sala.');
    else if(r.mixer.audio?.state==='closed')stop('A captura de áudio foi interrompida.');
   },1000);
   if(stage.live())closeDialog();
   display(holder);
  }catch(err){
   r.phase='stopping';
   await Promise.allSettled([releaseLease(r),r.files?.stop()]);
   r.mixer?.dispose();r.release();
   result('Gravação não iniciada',friendly(err),r.files?.root?'A pasta preparada não contém gravação confirmada.':null);
  }
 }
 function askStop(){
  const r=session;
  if(!r||r.phase!=='recording')return;
  const ui=page('Parar e exportar?','stop');
  ui.text('A reunião continuará normalmente. O vídeo e o áudio serão salvos na pasta selecionada.');
  ui.info('Tempo de gravação '+timer(Date.now()-r.start)+(r.parts?' · '+r.parts+(r.parts===1?' parte salva':' partes salvas')+' · '+bytes(r.bytes):' · Primeiro trecho em gravação'));
  ui.button('Continuar gravando','',closeDialog);
  ui.button('Parar e exportar','rm-rec-primary',()=>stop());
 }
 async function assemble(r,root,why,kit,room){
  const ui=waiting('Exportando a reunião','Salvando o vídeo e o áudio separados em '+root.name+'. Pode levar alguns minutos.');
  const bar=create('progress');bar.setAttribute('aria-label','Progresso de exportação');ui.body.append(bar);
  const info=ui.body.querySelector('[role="status"]');
  const abort=new AbortController();
  const cancel=ui.button('Exportar depois','',()=>{
   if(!ui.live())return;
   cancel.disabled=true;abort.abort();info.textContent='Preservando os arquivos em Partes…';
  });
  try{
   const data=await kit.assemble(root,room,(n,total)=>{
    bar.max=total;bar.value=n;
    info.textContent=n+' de '+total+(total===1?' parte processada':' partes processadas');
   },abort.signal);
   r.release();
   result('Arquivos salvos',(why?why+' ':'')+'Vídeo e áudio prontos na pasta '+root.name+'. Confira os arquivos antes de remover qualquer parte.',
    data.video+' · '+bytes(data.videoBytes)+'\n'+data.audio+' · '+bytes(data.audioBytes)+'\nDuração '+timer(data.seconds*1000),true);
  }catch(err){
   r.release();
   result(abort.signal.aborted?'Exportação adiada':'Exportação interrompida',
    (why?why+' ':'')+(abort.signal.aborted?'Os trechos foram mantidos.':friendly(err)),
    messageOf(root)+'Em Reuniões, escolha Exportar gravação e selecione novamente essa pasta.');
  }
 }
 async function stop(why=''){
  const r=session;if(!r)return;
  if(r.phase==='preparing'){r.cancel=true;return}
  if(r.phase!=='recording')return;
  r.phase='stopping';
  clearInterval(r.tick);clearTimeout(r.heartbeat);
  const commit=r.files.stop();
  const release=releaseLease(r);
  if(binding)display(binding);
  waiting('Salvando partes','Finalizando o trecho mais recente. Mantenha a janela aberta.');
  let resultData;
  try{resultData=await commit}catch(err){r.fault=err}
  finally{r.mixer.dispose()}
  await release;
  if(!resultData?.count||resultData.damaged||r.fault){
   r.release();
   result('Confira as partes salvas',why||friendly(r.fault),
    messageOf(r.files.root)+'Os trechos já concluídos foram preservados. Confira o espaço livre antes de exportar outra vez.');
   return;
  }
  r.phase='exporting';
  await assemble(r,resultData.root,why,r.kit,r.holder.model.id);
 }
 async function recover(meeting,send){
  if(session)return;
  const ui=page('Exportar gravação','save');
  if(!supported()){ui.text(unsupported);ui.button('Entendi','rm-rec-primary',closeDialog);return}
  ui.text(meeting.title,'rm-rec-subtitle');
  ui.text('No computador que gravou, escolha a pasta da reunião. Ela deve conter Gravacao.json e a subpasta Partes.');
  ui.info('O Portal gera dois novos arquivos na pasta e preserva os anteriores. A mídia permanece neste computador.');
  ui.button('Cancelar','',closeDialog);
  const pick=ui.button('Escolher pasta','rm-rec-primary',async()=>{
   if(session||!ui.live())return;pick.disabled=true;
   let r;
   try{
    const root=await showDirectoryPicker({id:'reuniao-local',mode:'readwrite'});
    if(!ui.live()||session)return;
    const [auth,kit]=await Promise.all([send('recording',meeting.id,{action:'export'}),library()]);
    if(!ui.live()||session)return;
    if(!auth?.allowed)throw Error('A sua conta não tem permissão para exportar esta gravação.');
    await kit.inspect(root,meeting.id);
    if(!ui.live()||session)return;
    r={phase:'exporting'};track(r);await assemble(r,root,'',kit,meeting.id);
   }catch(err){
    r?.release();
    if(ui.live()){
     if(err.name!=='AbortError'){
      ui.body.querySelector('.rm-rec-warning')?.remove();ui.text(friendly(err),'rm-rec-warning');
     }
     pick.disabled=false;
    }
   }
  });
 }
 function onLeave(callback){
  // O aviso da sala e o fim da conexão podem chegar separados enquanto o resumo está aberto.
  if(doneAction)return true;
  if(!session)return false;
  doneAction??=callback;
  stop('A chamada terminou para você.');
  return true;
 }
 addEventListener('pagehide',()=>{
  const r=session;
  if(r?.files&&r.phase==='recording'){
   r.phase='stopping';r.files.stop().catch(()=>{});r.mixer?.dispose();
   releaseLease(r).catch(()=>{});
  }
 });
 window.PortalRoomRecording={attach,recover,onLeave,stop,get busy(){return !!session}};
})();

})();
