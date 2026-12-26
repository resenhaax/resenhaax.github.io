const K=()=>'?s='+localStorage.s;
document.head.append(h('style',{textContent:`#scr>.rola{overflow-y:auto;flex:1;display:block}.rola #jogos{height:52vh;flex:none}.cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;padding:10px}.card{aspect-ratio:2;border-radius:12px;background:#444 center/cover;display:flex;flex-direction:column;justify-content:flex-end;padding:8px;text-shadow:0 1px 4px #000;font-weight:600}.card button{align-self:flex-end;padding:2px 9px}.fundo{background-size:cover!important;filter:blur(18px) saturate(1.8);inset:-30px!important}.form{display:grid;gap:8px;padding:12px;max-width:420px;margin:auto;width:100%}.b{font-weight:700;font-size:calc(var(--u)*.3)}.mini{position:absolute;inset:auto 8px 8px;display:flex;flex-wrap:wrap;gap:6px;justify-content:center;background:#000d;padding:8px;border-radius:14px}.ov{position:fixed;inset:0;z-index:9;background:#14121c;overflow:auto;display:flex}`}));
const PERF={turbo:[960,60],equilibrado:[1280,70],nitido:[1920,80]};
const base=(titulo,id,cor,m,extra={})=>({id,titulo,logo:`capas/${id}.${id=='minecraft'?'png':'jpg'}`,banner:`capas/${id}_b.jpg`,cor,janela:titulo.toLowerCase(),sens:12,perf:'nitido',nomes:{},mapa:mapa(m),...extra});
const FPS='w s a d space ctrl r e q f mouse_right mouse_left tab esc shift mouse_middle 1 2 3 4';
const CAT=()=>[base('Minecraft','minecraft',['#3fbf4a','#ffb52e','#3b82f6'],'w s a d space shift  e wheel_up wheel_down mouse_right mouse_left  esc ctrl  f5 q f t',{sens:14}),
base('Roblox','roblox',['#3354ff','#17c9e8','#ff4fa3'],'w s a d space shift r e  f mouse_right mouse_left tab esc  mouse_middle 1 2 3 4'),
base('Euro Truck Simulator 2','ets2',['#e0262f','#ffb020','#1f8f5f'],'w s a d space enter f e [ ] mouse_right l m esc h k 1 2 3 4'),
base('Battlefield 4','bf4',['#ff7a18','#2f6bff','#6b7280'],FPS),
base('GTA San Andreas','gtasa',['#8bd17c','#f2b134','#e0487a'],'w s a d shift space f enter q e mouse_right mouse_left v esc c h up down left right',{janela:'gta'}),
base('Windows','windows',['#0a9bff','#1f6f9f','#2ee6a6'],'up down left right mouse_left esc mouse_right win pageup pagedown ctrl alt tab enter home end up down left right',{janela:''})];
let U={nome:'',foto:'',user:''},vw,aw,ac,prox=0;
const gravarConta=()=>send({t:'save',d:D,nome:U.nome,foto:U.foto});
garantir=()=>{D.presets=D.presets.filter(p=>!p.fabrica&&!['Windows','Minecraft Java'].includes(p.titulo)||p.id);for(const c of CAT()){const p=D.presets.find(p=>p.id==c.id);if(p)p.cor=c.cor;else D.presets.push(c)}if(!D.presets[sel]||D.presets[sel].fora)sel=D.presets.findIndex(p=>!p.fora);D.atalhos=D.atalhos||[['Navegador','https://www.google.com'],['Arquivos','explorer.exe'],['Steam','steam://open/main'],['Calculadora','calc.exe'],['Tarefas','taskmgr.exe']]};
const foto=(cb,w=256)=>h('input',{type:'file',accept:'image/*',onchange:e=>{const i=new Image;i.onload=()=>{const c=h('canvas',{width:w,height:w}),z=Math.min(i.width,i.height);c.getContext('2d').drawImage(i,(i.width-z)/2,(i.height-z)/2,z,z,0,0,w,w);cb(c.toDataURL('image/jpeg',.8))};i.src=URL.createObjectURL(e.target.files[0])}});
degrade=()=>{const f=scr.querySelector('.fundo'),p=P();if(!f||!p)return;const[a,b,c]=p.cor||['#6b7280','#ff4fa3','#17c9e8'];f.style.cssText=`opacity:.75;background:radial-gradient(at 0 100%,${a},#0000 65%),radial-gradient(at 100% 80%,${b},#0000 60%),radial-gradient(at 70% 0,${c}aa,#0000 55%),linear-gradient(#0003,#000a),url("${p.banner||url(p)}") center`};
const fechar=()=>{const v=vw,a=aw;vw=aw=null;v&&v.close();v&&v.ident&&fetch('/rtc'+K(),{method:'POST',body:JSON.stringify({parar:v.ident}),keepalive:true}).catch(()=>0);a&&a.close();prox=0;ac&&ac.suspend()};
const som=()=>{ac=ac||new AudioContext({latencyHint:'interactive'});ac.resume();const s=aw=new WebSocket(`ws://${location.host}/audio${K()}`);s.binaryType='arraybuffer';let f;
 s.onmessage=e=>{if(s!==aw)return;if(typeof e.data=='string')return f=JSON.parse(e.data);const t=ac.currentTime;
  if(prox>t+.12)return;/* atrasado: descarta em vez de sobrepor */if(prox<t)prox=t+.03;
  const d=new Int16Array(e.data),n=d.length/f.ch,b=ac.createBuffer(2,n,f.taxa);for(let c=0;c<2;c++){const o=b.getChannelData(c);for(let i=0;i<n;i++)o[i]=d[i*f.ch+Math.min(c,f.ch-1)]/32768}
  const o=ac.createBufferSource();o.buffer=b;o.connect(ac.destination);o.onended=()=>o.disconnect();o.start(prox);prox+=b.duration};
 s.onclose=()=>setTimeout(()=>{if(aw===s)som()},1000)};
let semRtc=!window.RTCPeerConnection;
const video=c=>c.tagName=='VIDEO'?videoRtc(c):videoJpeg(c);
const videoRtc=async c=>{const pc=vw=new RTCPeerConnection({iceServers:[]}),falhou=(m='sem conexão de vídeo (firewall?)')=>{if(vw!==pc||!c.isConnected)return;motivo=m;semRtc=true;desenhar()};let prazo=setTimeout(()=>falhou(),50000);pc.ident=Math.random().toString(36).slice(2);
 ultimo=0;
 pc.ontrack=e=>{const r=e.receiver;if('jitterBufferTarget'in r)r.jitterBufferTarget=60;else r.playoutDelayHint=.06;c.srcObject=new MediaStream([e.track]);c.play().catch(()=>{})};
 c.onplaying=()=>clearTimeout(prazo);
 pc.onconnectionstatechange=()=>{if(pc.connectionState=='failed')falhou();if(pc.connectionState=='disconnected')setTimeout(()=>{if(vw===pc&&c.isConnected&&pc.connectionState!='connected'){pc.close();videoRtc(c)}},2000)};
 try{pc.addTransceiver('video',{direction:'recvonly'});await pc.setLocalDescription(await pc.createOffer());
  await new Promise(ok=>{if(pc.iceGatheringState=='complete')return ok();pc.onicegatheringstatechange=()=>pc.iceGatheringState=='complete'&&ok();setTimeout(ok,1000)});
  const r=await fetch('/rtc'+K(),{method:'POST',body:JSON.stringify({sdp:pc.localDescription.sdp,type:pc.localDescription.type,id:pc.ident,perf:P()?.perf})});if(!r.ok)throw Error((await r.text()).slice(0,90));if(vw===pc)await pc.setRemoteDescription(await r.json())}catch(x){clearTimeout(prazo);falhou(x.message)}};
const videoJpeg=c=>{const[w,ql]=PERF[P().perf]||PERF.nitido,s=vw=new WebSocket(`ws://${location.host}/video${K()}&w=${w}&q=${ql}`),ctx=c.br=c.br||c.getContext('bitmaprenderer',{alpha:false});let ocupado,novo;
 const pintar=async()=>{if(ocupado)return;ocupado=1;try{while(novo&&s===vw){const x=novo;novo=0;const b=await createImageBitmap(x);if(c.width!=b.width||c.height!=b.height){c.width=b.width;c.height=b.height}ctx.transferFromImageBitmap(b);quadros++}}catch(e){console.warn(e)}finally{ocupado=0}};
 s.onmessage=e=>{s.send('1');novo=e.data;pintar()};
 s.onclose=()=>setTimeout(()=>{if(vw===s&&c.isConnected)video(c)},1000)};
document.addEventListener('visibilitychange',()=>{const c=$('#tv');if(tela!='play'||!c)return;fechar();if(!document.hidden){D.semTela||video(c);D.som!==false&&som()}});
transmitir=m=>{const c=semRtc?h('canvas',{id:'tv'}):h('video',{id:'tv',autoplay:true,muted:true,playsInline:true}),f=h('span',{id:'fps',textContent:'Aguardando o PC…'});c.style.objectFit=D.esticar?'fill':'contain';m.append(c,f);fechar();if(D.semTela){c.classList.add('desligada');f.textContent='Tela desligada. Arraste aqui para mover a câmera.'}else video(c);if(D.som!==false)som();
 let x,y,ando,t,longo,arrasta;const box=h('div',{className:'mini',hidden:true});m.append(box);
 const clique=k=>tap(k);let girando=0,resto=0;
 const soltarCamera=()=>{if(girando){girando=0;key('mouse_right',0)}};
 // leva o cursor do PC até o ponto tocado
 const apontar=v=>{const r=c.getBoundingClientRect(),vw_=c.videoWidth||c.width,vh=c.videoHeight||c.height;let w=r.width,al=r.height;
  if(c.style.objectFit=='contain'&&vw_){const k=Math.min(w/vw_,al/vh);w=vw_*k;al=vh*k}
  const a=(v.clientX-r.x-(r.width-w)/2)/w,b=(v.clientY-r.y-(r.height-al)/2)/al;if(!D.semTela&&a>=0&&a<=1&&b>=0&&b<=1){send({t:'a',x:a,y:b});return 1}};
 const toque=v=>{if(!(P()?.id=='windows'&&D.winModo=='mouse'))apontar(v);setTimeout(()=>clique('mouse_left'),40)};
 const direto=()=>P()?.id=='windows'&&D.winModo!='mouse';
 const op=(n,fn)=>btn(n,()=>{box.hidden=true;fn()});
 box.append(op('Clique esquerdo',()=>clique('mouse_left')),op('Clique direito',()=>clique('mouse_right')),op('Duplo clique',()=>{clique('mouse_left');setTimeout(()=>clique('mouse_left'),120)}),op('Segurar e arrastar',()=>{arrasta=1;key('mouse_left',1)}),op('Teclado',()=>{aba='Teclado';ir('play')}),op('Fechar',()=>{}));
 segura(c,e=>{x=e.clientX;y=e.clientY;ando=0;longo=0;box.hidden=true;resto=0;if(direto()||rolando)apontar(e);t=setTimeout(()=>{if(ando<10){longo=1;box.hidden=false;navigator.vibrate?.(25)}},450)},
  e=>{clearTimeout(t);soltarCamera();if(arrasta){arrasta=0;key('mouse_left',0)}else if(!longo&&ando<10&&e.type=='pointerup')toque(e)},
  e=>{const a=e.clientX-x,b=e.clientY-y;x=e.clientX;y=e.clientY;ando+=Math.abs(a)+Math.abs(b);if(rolando&&!arrasta){if(ando>=10){resto+=b;while(Math.abs(resto)>=24){tap(resto>0?'wheel_up':'wheel_down');resto-=Math.sign(resto)*24}}return}
  if(P()?.id=='roblox'&&!girando&&!arrasta&&!longo&&ando>=10){girando=1;key('mouse_right',1)}if(direto()){if(ando>=10&&!longo&&!arrasta){arrasta=1;key('mouse_left',1)}if(arrasta)apontar(e)}else if(!longo&&ando>=10||arrasta)olhar(a*(P().sens||12)/8,b*(P().sens||12)/8)})
 // dois dedos (Windows ou tela desligada): arrastar rola a página, tocar é clique direito
 const dedos=new Map(),baixa=c.onpointerdown,solta=c.onpointerup,mexe=c.onpointermove;let dois=0,rolou=0,soma=0;
 c.onpointerdown=e=>{dedos.set(e.pointerId,e.clientY);if(dedos.size==2){soltarCamera();apontar({clientX:x,clientY:y});e.preventDefault();c.setPointerCapture(e.pointerId);clearTimeout(t);box.hidden=true;if(arrasta){arrasta=0;key('mouse_left',0)}dois=1;rolou=soma=0;return}if(!dois)baixa(e)};
 c.onpointermove=e=>{if(!dois)return mexe(e);if(!dedos.has(e.pointerId))return;soma+=(e.clientY-dedos.get(e.pointerId))/2;dedos.set(e.pointerId,e.clientY);while(Math.abs(soma)>=30){clique(soma>0?'wheel_up':'wheel_down');soma-=Math.sign(soma)*30;rolou=1}};
 c.onpointerup=c.onpointercancel=e=>{dedos.delete(e.pointerId);if(!dois)return solta(e);if(!dedos.size){dois=0;if(!rolou&&e.type=='pointerup')clique('mouse_right')}};
};
const _controles=controles;controles=()=>{if(P())return _controles();esq.innerHTML=dir.innerHTML=''};
const _botao=botao;botao=n=>{const b=_botao(n);if(/^(A|B|X|Y|LB|RB|LT|RT|L3|R3)$/.test(n))b.textContent=n;return b};
jogar=()=>{send({t:'abrir',i:sel});document.documentElement.requestFullscreen?.().then(()=>screen.orientation.lock?.('landscape')).catch(()=>{});aba='Tela';ir('play')};
const duplicar=()=>{aba='Tela';document.documentElement.requestFullscreen?.().catch(()=>{});ir('play');app.classList.add('cheio')};
desenhar=()=>{fechar();scr.innerHTML=cima.innerHTML='';controles();({home,play,config,ajustes,novo,atalho})[tela]()};
const DESC={minecraft:'Construa, explore e sobreviva em um mundo de blocos.',roblox:'Milhares de mundos para jogar com os amigos.',ets2:'Dirija caminhões e entregue cargas pela Europa.',bf4:'Combate em larga escala com veículos e esquadrões.',gtasa:'Mundo aberto no estado de San Andreas nos anos 90.',windows:'Use o computador inteiro direto do celular.'};
const arrasta=e=>{let x,ini,andou=0;e.onpointerdown=v=>{andou=0;if(v.pointerType=='mouse'){x=v.clientX;ini=e.scrollLeft}};e.onpointermove=v=>{if(x==null)return;if(!v.buttons)return x=null;if(Math.abs(v.clientX-x)>5)andou=1;e.scrollLeft=ini-(v.clientX-x)};e.onpointerup=()=>x=null;e.addEventListener('click',v=>{if(andou){v.stopPropagation();andou=0}},true);e.ondragstart=()=>false;return e};
home=()=>{const av=h('button',{className:'ic avatar',title:U.nome,onclick:()=>ir('ajustes')});if(U.foto)av.style.backgroundImage=`url(${U.foto})`;else av.textContent=(U.nome[0]||'?').toUpperCase();
 const topo=h('div',{className:'destaque'}),pag=h('main',{className:'flix'},topo);
 const mostrar=i=>{sel=i;const p=D.presets[i];if(!p)return topo.replaceChildren(h('div',{className:'info'},h('h1',{textContent:'Sua biblioteca está vazia'})));controles();
  const capa=h('div',{className:'capa'});capa.style.backgroundImage=`url("${p.banner||url(p)}")`;
  topo.replaceChildren(capa,h('div',{className:'info'},h('h1',{},h('img',{src:url(p),alt:''}),p.titulo),h('p',{textContent:DESC[p.id]||'Jogo adicionado por você.'}),h('div',{},btn(p.fora?'Adicionar':'Jogar',()=>{if(p.fora){p.fora=0;salvar();desenhar()}else jogar()},{className:'primario'}),p.fora?'':btn('Remover',()=>{p.fora=1;garantir();salvar();desenhar()}))))};
 const fileira=(titulo,itens,extra)=>{if(!itens.length&&!extra)return;const f=h('div',{className:'fileira'},...itens.map(([p,i])=>{const c=h('button',{className:'poster',onclick:()=>{mostrar(i);pag.scrollTo({top:0,behavior:'smooth'})}},h('img',{src:url(p),alt:''}),h('span',{textContent:p.titulo}));c.style.backgroundImage=`linear-gradient(#0000 55%,#000c),url("${p.banner||url(p)}")`;return c}),...(extra?[extra]:[]));pag.append(h('h2',{textContent:titulo}),arrasta(f))};
 const todos=D.presets.map((p,i)=>[p,i]),meus=todos.filter(([p])=>!p.fora);
 fileira('Mais jogados',meus.filter(([p])=>p.usos).sort((a,b)=>(b[0].usos||0)-(a[0].usos||0)));
 fileira('Minha biblioteca',meus,h('button',{className:'poster mais',textContent:'+ Adicionar jogo',onclick:()=>ir('novo')}));
 fileira('Conheça',todos.filter(([p])=>p.fora));
 scr.append(h('header',{},av,h('b',{textContent:U.nome,style:'flex:1'}),btn('Duplicar tela',duplicar),ib('ajuste',()=>ir('ajustes'),'Ajustes')),pag);
 mostrar(D.presets[sel]&&!D.presets[sel].fora?sel:meus[0]?.[1]??-1)};
const _jogar=jogar;jogar=()=>{P().usos=(P().usos||0)+1;salvar();_jogar()};
degrade=()=>{};
const linha=(r,e)=>h('label',{},r+' ',e);
const escolha=(ops,v,fn)=>{if(ops.length<4){const g=h('span',{className:'seg'},...ops.map(o=>h('button',{type:'button',textContent:o,className:o==v?'ativo':'',onclick:e=>{e.preventDefault();[...g.children].forEach(b=>b.classList.toggle('ativo',b.textContent==o));fn(o)}})));return g}const s=h('select',{onchange:()=>fn(s.value)},...ops.map(o=>h('option',{textContent:o})));s.value=v;return s};
const tela_=(t,...c)=>scr.append(h('header',{},ib('voltar',()=>ir('home'),'Início'),h('b',{textContent:t})),h('div',{className:'painel full'},h('div',{className:'form'},...c)));
const campo=(o,k,fn)=>h('input',{value:o[k]||'',onchange:e=>{o[k]=e.target.value;fn&&fn()}});
const baixar=()=>h('a',{href:`/exportar${K()}&i=${sel}`,textContent:'Baixar arquivo .nexo',style:'color:#fff'});
const moldura=(src,cb)=>{const m=h('label',{className:'moldura',title:'Escolher foto'}),ver=v=>{m.style.backgroundImage=v?`url("${v}")`:'';m.dataset.vazio=v?'':'Foto'},e=foto(v=>{ver(v);cb(v)});e.hidden=true;m.append(e);ver(src);return m};
const secao=(t,...c)=>h('section',{className:'secao'},h('h3',{textContent:t}),...c);
function ajustes(){const p=P();tela_('Ajustes',
 secao('Perfil',h('div',{className:'perfil'},moldura(U.foto,v=>{U.foto=v;gravarConta()}),h('div',{},linha('Nome',campo(U,'nome',gravarConta)),h('small',{textContent:'@'+U.user})))),
 secao('Tela e som',linha('Som no celular',escolha(['ligado','desligado'],D.som===false?'desligado':'ligado',v=>{D.som=v=='ligado';salvar()})),linha('Imagem',escolha(['proporcional','preencher'],D.esticar?'preencher':'proporcional',v=>{D.esticar=v=='preencher';salvar()}))),
 ...(p?[secao(p.titulo,linha('Desempenho',escolha(Object.keys(PERF),p.perf||'equilibrado',v=>{p.perf=v;salvar()})),linha('Caminho do .exe',campo(p,'exe',salvar)),btn('Configurar controles',()=>ir('config')),baixar())]:[]),
 h('button',{className:'link',textContent:'Sair da conta',onclick:async()=>{await fetch('/sessao'+K()+'&sair=1').catch(()=>0);localStorage.removeItem('s');location.reload()}}))}
function atalho(){const a={};tela_('Atalhos do PC',linha('Nome',campo(a,'n')),linha('Programa, pasta ou site',campo(a,'c')),btn('Adicionar',()=>{if(a.n&&a.c){D.atalhos.push([a.n,a.c]);salvar();desenhar()}else avisar('Preencha o nome e o caminho.')}),
 ...D.atalhos.map(([n],i)=>linha(n,btn('Remover',()=>{D.atalhos.splice(i,1);salvar();desenhar()}))))}
function novo(){const n={titulo:'',janela:'',exe:'',logo:'capas/windows.jpg',sens:12,perf:'equilibrado',nomes:{},mapa:mapa(FPS)};
 const add=p=>{D.presets.push(p);sel=D.presets.length-1;salvar();ir('config')};
 const arq=h('input',{type:'file',accept:'.nexo,.zip',hidden:true,onchange:async e=>{try{const p=await(await fetch('/importar'+K(),{method:'POST',body:e.target.files[0]})).json();if(!p.titulo||!p.mapa)throw 0;delete p.id;p.fora=0;add(p)}catch{avisar('Arquivo .nexo inválido.')}}});
 const t=campo(n,'titulo',()=>{n.janela=n.titulo});t.placeholder='Ex.: Forza Horizon';
 tela_('Adicionar jogo',secao('Jogo',h('div',{className:'perfil'},moldura('',v=>n.logo=v),h('div',{},linha('Título',t))),linha('Caminho do .exe',campo(n,'exe'))),
 h('button',{className:'primario',textContent:'Salvar e configurar controles',onclick:()=>{n.titulo?add(n):avisar('Escreva o título do jogo.')}}),h('label',{className:'link'},'Importar arquivo .nexo',arq))}
navegar=n=>{if(tela=='home'){const l=D.presets.map((p,i)=>i).filter(i=>!D.presets[i].fora),k=l.indexOf(sel);if(n=='esq'||n=='dir'){const c=scr.querySelector('.mais')?.parentNode?.children[k+(n=='dir'?1:-1)];c?.click();c?.scrollIntoView({inline:'nearest',block:'nearest'})}if(n=='A')jogar();if(n=='Y')ir('ajustes')}else if(n=='B')ir('home')};
conectar=()=>{ws=new WebSocket(`ws://${location.host}/ws${K()}`);let abriu;ws.onopen=()=>abriu=1;
 ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.t=='pong'){atraso=Math.round(performance.now()-m.i);return}U=m;D=m.d||{presets:[]};const antes=JSON.stringify(m.d);garantir();if(JSON.stringify(D)!=antes)salvar();if(tela=='home')desenhar();window.pronto?.()};
 ws.onclose=async()=>{soltar();if(!abriu){const r=await fetch('/sessao'+K()).catch(()=>0);if(r&&r.status==403){localStorage.removeItem('s');return location.reload()}}setTimeout(conectar,1000)}};
const arroba=n=>{const a=n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,'').slice(0,20);return a&&a.length<3?a+'_01':a};
function login(){let novoU=!localStorage.user,f='';const d={user:localStorage.user||''},ov=h('div',{className:'ov'});
 const ver=()=>{let manual=0;const inp=(k,ph,type='text')=>h('input',{placeholder:ph,type,value:d[k]||'',autocapitalize:k=='nome'?'words':'off',oninput:e=>d[k]=e.target.value});
  const u=inp('user','@usuario'),nome=inp('nome','Seu nome'),erro=h('p',{className:'erro'}),ok=h('button',{className:'primario',textContent:novoU?'Criar conta':'Entrar'});
  u.addEventListener('input',()=>manual=u.value);nome.addEventListener('input',()=>{if(!manual)u.value=d.user=arroba(nome.value)});
  ok.onclick=async()=>{erro.textContent=novoU?'Confirme no computador para continuar.':'';ok.disabled=true;try{const res=await fetch('/conta',{method:'POST',body:JSON.stringify({...d,foto:f,novo:novoU})});
    if(res.status==403)erro.textContent='Este link é antigo. Escaneie o QR code que está aberto no PC agora.';else{const r=await res.json();if(r.erro)erro.textContent=r.erro;else{localStorage.s=r.s;localStorage.user=d.user;ov.remove();return carregar()}}
   }catch{erro.textContent='Sem resposta do PC. Confira se o iniciar.bat está aberto.'}ok.disabled=false};
  const caixa=h('div',{className:'caixa',onkeydown:e=>{if(e.key=='Enter')ok.click()}},h('div',{className:'lado-a'},...(novoU?[moldura(f,v=>f=v)]:[]),h('h2',{textContent:novoU?'Criar conta':'Entrar'}),h('small',{textContent:'Nexo Pad'})),
   h('div',{className:'campos'},...(novoU?[nome]:[]),u,inp('senha','Senha','password'),erro,ok,h('button',{className:'link',textContent:novoU?'Já tenho conta':'Criar uma conta',onclick:()=>{novoU=!novoU;ver()}})));
  ov.replaceChildren(caixa)};
 ver();document.body.append(ov)}
const LOGO='<svg viewBox="0 0 100 100" width="96" height="96" fill="#fff" stroke="#262a33" stroke-width="1.8" stroke-linejoin="round"><path d="M8 4L40 30L19 48ZM92 4L60 30L81 48ZM40 30H60L50 62ZM19 48L40 30L50 62ZM81 48L60 30L50 62ZM19 48L50 62V95ZM81 48L50 62V95Z"/></svg>';
const marca=(...c)=>h('div',{className:'ov inicio'},h('div',{className:'logo',innerHTML:LOGO}),h('b',{className:'nome',textContent:'NEXO PAD'}),...c);
function carregar(){const txt=h('p',{textContent:'Iniciando o sistema'}),tela0=marca(txt,h('div',{className:'giro'}));document.body.append(tela0);const t0=Date.now();
 window.pronto=()=>{window.pronto=null;txt.textContent='Preparando';const capas=D.presets.map(p=>new Promise(ok=>{const i=new Image;i.onload=i.onerror=ok;i.src=p.banner||url(p)}));
  Promise.all(capas).then(()=>setTimeout(()=>tela0.remove(),Math.max(0,250-(Date.now()-t0))))};conectar()}
const entrar=()=>localStorage.s?carregar():login();
function escolher(){const lista=h('div',{className:'pcs'},h('div',{className:'giro'})),tela0=marca(h('h2',{textContent:'Escolha o computador'}),lista,h('button',{className:'link',textContent:'Procurar de novo',onclick:()=>{tela0.remove();escolher()}}));document.body.append(tela0);
 fetch('/pcs').then(r=>r.json()).then(l=>lista.replaceChildren(...l.map(p=>h('button',{className:'pc',onclick:()=>{if(p.url)location.href=p.url;else{tela0.remove();entrar()}}},h('span',{innerHTML:'<svg viewBox="0 0 24 24" width="44" height="44" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4h18v12H3zM8 21h8M12 16v5"/></svg>'}),h('b',{textContent:p.nome}))))).catch(()=>lista.textContent='Não achei o computador. Confira se o iniciar.bat está aberto.')}
document.head.append(h('style',{textContent:`.inicio{flex-direction:column;align-items:center;justify-content:safe center;gap:8px;z-index:10}.inicio>*{flex:none}.nome{letter-spacing:6px}.logo svg{width:72px;height:80px}.pcs{display:flex;gap:14px;overflow-x:auto;max-width:100%;padding:6px;justify-content:safe center}.pc svg{width:48px;height:48px;color:#7fb0ff}.pc{flex:0 0 160px;display:grid;justify-items:center;gap:8px;padding:18px;border-radius:16px;overflow:hidden}.giro{width:34px;height:34px;border-radius:50%;border:3px solid #2f333f;border-top-color:#5b8cff;animation:giro .8s linear infinite}@keyframes giro{to{transform:rotate(1turn)}}`}));
location.search.includes('auto')||localStorage.s?entrar():escolher();

document.head.append(h('style',{textContent:`:root{color-scheme:dark}html,body,.ov,#scr,#scr>header{background:#0f1014}button,input,select{background:#20232c;border:1px solid #2f333f;border-radius:10px;padding:10px 14px;color:#eef0f4}input:focus,select:focus,button:focus-visible{outline:2px solid #5b8cff;outline-offset:1px}
.primario{background:#5b8cff;border-color:#5b8cff;color:#08101f;font-weight:700}.link{background:none;border:0;color:#8b90a0;text-align:center;cursor:pointer}.erro{color:#ff8a8a;min-height:1.2em}
.ov{padding:16px}.caixa{margin:auto;display:grid;gap:24px;width:min(100%,340px);background:#181a21;border:1px solid #2a2d37;border-radius:20px;padding:24px}.lado-a{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px}.lado-a small,.perfil small,.secao h3{color:#8b90a0}.campos{display:flex;flex-direction:column;gap:10px}
@media(orientation:landscape){.caixa{width:min(100%,580px);grid-template-columns:1fr 1.4fr}}
.moldura{width:96px;height:96px;flex:none;border-radius:50%;border:2px solid #5b8cff;outline:1px solid #2f333f;outline-offset:5px;background:#20232c center/cover;display:grid;place-items:center;color:#8b90a0;cursor:pointer}.moldura:after{content:attr(data-vazio)}
.form{max-width:520px;gap:14px}.secao{background:#181a21;border:1px solid #2a2d37;border-radius:14px;padding:16px;display:grid;gap:12px}.secao h3{font-size:13px}.form label:not(.moldura):not(.link){display:grid;gap:5px;color:#8b90a0}.perfil{display:flex;gap:20px;align-items:center;padding:6px}.perfil>div{flex:1;display:grid;gap:6px}
.card button{width:28px;height:28px;padding:0;border-radius:50%;background:#000a;border:0}.rola .barra{justify-content:flex-start}`}));

document.head.append(h('meta',{name:'theme-color',content:'#121212'}),h('style',{textContent:`:root{--fundo:#121212;--caixa:#1b1b1b;--botao:#282828;--linha:#383838;--texto:#ececec;--fraco:#949494}
html,body,.ov,#scr,#scr>header{background:var(--fundo);color:var(--texto)}button,input,select,textarea,.pc{background:var(--botao);border:1px solid var(--linha);color:var(--texto)}.caixa,.secao{background:var(--caixa);border-color:var(--linha)}button.ic,.link{background-color:transparent;border:0}
.primario{background:#333;border-color:#555;color:var(--texto)}button:active,.b.on,.quad .b.on{background:#444;border-color:#777;color:var(--texto)}input:focus,select:focus,button:focus-visible,.foco{outline:2px solid #808080}
.moldura{background-color:var(--botao);border-color:#6a6a6a;outline-color:var(--linha)}.pc svg{color:#bdbdbd}.giro{border-color:var(--linha);border-top-color:#c4c4c4}.quad{background-color:var(--caixa)}.quad .b{background:var(--fundo)}`}));

document.head.append(h('style',{textContent:`:root{--fundo:#1a1a1a;--caixa:#222;--botao:#2b2b2b}#scr{border:1px solid #333}#scr>header{padding:6px 10px;gap:8px}header button{padding:6px 12px}button.avatar{background-color:var(--botao);font-weight:700}
#scr>.flix{display:block;overflow-y:auto;overflow-x:hidden;flex:1}.destaque{position:relative;height:min(52vh,260px);overflow:hidden}.capa{position:absolute;inset:0 0 0 25%;background:center/cover;-webkit-mask:linear-gradient(90deg,#0000,#000 45%);mask:linear-gradient(90deg,#0000,#000 45%)}.destaque:after{content:"";position:absolute;inset:60% 0 0;background:linear-gradient(#1a1a1a00,#1a1a1a);backdrop-filter:blur(3px);-webkit-mask:linear-gradient(#0000,#000);mask:linear-gradient(#0000,#000)}
.info{position:absolute;left:14px;bottom:8px;z-index:1;max-width:60%;text-shadow:0 1px 6px #000}.info h1{font-size:22px;line-height:1.15}.info p{color:#ccc;margin:4px 0 8px}.info div{display:flex;gap:8px}
.flix h2{font-size:14px;margin:12px 14px 6px;text-align:left}.fileira{display:flex;gap:10px;overflow-x:auto;padding:0 14px 4px;scroll-snap-type:x proximity;scroll-padding:14px;scrollbar-width:none;touch-action:pan-x pan-y}
button.poster{flex:0 0 calc(50% - 8px);aspect-ratio:2;border-radius:10px;background-size:cover;background-position:center;display:flex;align-items:flex-end;padding:8px;font-weight:700;text-align:left;scroll-snap-align:start;border:1px solid var(--linha)}button.poster.mais{align-items:center;justify-content:center;text-align:center;color:var(--fraco)}.flix{padding-bottom:14px}`}));

const DES={pular:'M12 15V4M7 9l5-5 5 5M5 20h14',agachar:'M12 4v11M7 10l5 5 5-5M5 20h14',correr:'M5 5l7 7-7 7M12 5l7 7-7 7',espada:'M14 3h7v7L9 18l-3-3zM4 14l6 6M3 21l3-3',bloco:'M12 3l8 5v8l-8 5-8-5V8zM4 8l8 4 8-4M12 12v9',mochila:'M5 8h14v13H5zM9 8V4h6v4M9 14h6',anterior:'M15 5l-7 7 7 7',proximo:'M9 5l7 7-7 7',menu:'M4 6h16M4 12h16M4 18h16',camera:'M3 7h4l2-3h6l2 3h4v13H3zM12 10a3.5 3.5 0 100 7 3.5 3.5 0 000-7z',soltar:'M7 3h10v7H7zM12 13v8M8 17l4 4 4-4',trocar:'M4 8h14l-4-4M20 16H6l4 4',chat:'M4 4h16v12H10l-5 4v-4H4z',mira:'M12 3v5M12 16v5M3 12h5M16 12h5M12 11v2',mao:'M8 12V5M12 11V3M16 12V5M8 12l-3-2v5l4 6h8l2-5V9',estrela:'M12 3l3 6 6 1-4 4 1 7-6-3-6 3 1-7-4-4 6-1z'};
const desenho=k=>`<svg viewBox="0 0 24 24"><path d="${DES[k]}"/></svg>`;
const MCI={A:'pular',B:'agachar',L3:'correr',Y:'mochila',RT:'espada',LT:'bloco',LB:'anterior',RB:'proximo',START:'menu',cima:'camera',baixo:'soltar',esq:'trocar',dir:'chat'};
const _gar=garantir;garantir=()=>{_gar();const m=D.presets.find(p=>p.id=='minecraft');if(m&&!m.icones){m.icones={...MCI};m.nomes={...MC};Object.assign(m.mapa,{L3:'ctrl',A:'space',B:'shift',Y:'e',RT:'mouse_left',LT:'mouse_right',LB:'wheel_up',RB:'wheel_down',START:'esc'})}if(!D.v3q){D.v3q=1;D.presets.forEach(p=>p.perf='nitido')}};
const _bt=botao;botao=n=>{const b=_bt(n),k=P().icones?.[n];if(DES[k])b.innerHTML=desenho(k);return b};
const _cfg=config;let avancado=0;
config=()=>{if(avancado){avancado=0;return _cfg()}const p=P();p.icones=p.icones||{};
 const linhas=NOMES.filter(n=>!n.startsWith('LS_')).map(n=>{const ic=h('button',{className:'icone',title:'Trocar ícone'}),ver=()=>{if(DES[p.icones[n]])ic.innerHTML=desenho(p.icones[n]);else ic.textContent=n};ver();
  ic.onclick=()=>{const g=h('div',{className:'escolha'},...Object.keys(DES).map(k=>h('button',{className:'icone',innerHTML:desenho(k),title:k,onclick:()=>{p.icones[n]=k;salvar();ver();g.remove()}})),btn('Usar letra',()=>{delete p.icones[n];salvar();ver();g.remove()}));scr.append(g)};
  const s=escolha(TECLAS,p.mapa[n]||'',v=>{p.mapa[n]=v;salvar()});return h('div',{className:'botao-linha'},ic,h('span',{textContent:p.nomes?.[n]||n}),s)});
 tela_('Controles de '+p.titulo,secao('Toque no ícone para trocar',...linhas),h('button',{className:'link',textContent:'Avançado: analógico, arquivo e prompts de IA',onclick:()=>{avancado=1;desenhar()}}))};
const _des=desenhar;desenhar=()=>{scr.classList.toggle('emjogo',tela=='play');_des()};
document.head.append(h('style',{textContent:`.destaque:after{backdrop-filter:none}.capa{-webkit-mask:none;mask:none}.capa:after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#1a1a1a,#1a1a1a00 45%)}
#scr.emjogo{flex-direction:row}#scr.emjogo>header{flex-direction:column;justify-content:flex-start;padding:6px 2px;gap:8px}#scr.emjogo>main{min-width:0}#scr.emjogo .mini{inset:0 auto 0 0;flex-direction:column;justify-content:center;border-radius:0}
.botao-linha{display:grid;grid-template-columns:44px 1fr 120px;gap:10px;align-items:center}button.icone{width:44px;height:44px;padding:0;border-radius:50%;display:grid;place-items:center}button.icone svg{width:24px;height:24px}.escolha{position:absolute;inset:0;z-index:6;background:#1a1a1a;display:flex;flex-wrap:wrap;gap:10px;align-content:center;justify-content:center;padding:14px;overflow:auto}`}));

const _anim=desenhar;desenhar=()=>{app.classList.toggle('menu',tela!='play');_anim();if(tela!='play')[...scr.children].pop()?.classList.add('entra')};
document.head.append(h('style',{textContent:`.lado{transition:opacity .3s}.menu>.lado{opacity:.32}.menu>.lado:active{opacity:1}
.destaque{height:min(46vh,240px);margin:0 10px;border-radius:14px}.capa{inset:0 0 0 30%;animation:surge .5s ease both}.capa:after{background:linear-gradient(90deg,#1a1a1a,#1a1a1ab0 25%,#1a1a1a00 65%)}.info{max-width:48%;animation:sobe .4s ease both}.info h1{font-size:26px;letter-spacing:-.5px}.info p{font-size:12px}.info .primario{background:#404040;border-color:#666;padding:7px 24px}
button{transition:transform .14s ease,background-color .2s,border-color .2s}button:active{transform:scale(.96)}button.poster{position:relative;transition:transform .2s,border-color .2s}button.poster:hover,button.poster:focus-visible{border-color:#aaa;transform:translateY(-2px)}
.entra{animation:sobe .32s cubic-bezier(.2,.8,.2,1) both}.fileira{animation:sobe .45s ease both}.pc,.caixa{animation:sobe .45s ease both}.logo{animation:surge .7s ease both}
.seg{display:flex;background:#141414;border:1px solid var(--linha);border-radius:12px;padding:3px;gap:3px}.seg button{flex:1;background:none;border-color:transparent;text-transform:capitalize;color:var(--fraco)}.seg button.ativo{background:#3a3a3a;color:#fff}.secao{border-radius:16px}.secao h3{color:var(--texto)}
@keyframes sobe{from{opacity:0;transform:translateY(12px)}}@keyframes surge{from{opacity:0;transform:scale(1.04)}}`}));

const _ctl=controles;controles=()=>{if(tela=='play')return _ctl();esq.innerHTML=dir.innerHTML='';
 const m=(n,rotulo)=>{const b=h('div',{className:'b',title:rotulo});if(I[n]&&!['A','B','Y'].includes(n))b.innerHTML=ico(n);else b.textContent=n;segura(b,()=>{b.classList.add('on');navigator.vibrate?.(10);navegar(n)},()=>b.classList.remove('on'));return h('div',{className:'acao'},b,h('small',{textContent:rotulo}))};
 if(tela=='home'){esq.append(m('esq','Anterior'),m('dir','Próximo'));dir.append(m('Y','Ajustes'),m('A','Jogar'))}else esq.append(m('B','Voltar'))};
document.head.append(h('style',{textContent:`#app.menu{grid-template-columns:72px minmax(0,1fr) 72px;gap:8px}.menu>.lado{opacity:1;justify-content:center;gap:22px}.acao{display:grid;justify-items:center;gap:4px}.acao small{color:var(--fraco);font-size:11px}.menu .acao .b{width:50px;height:50px;font-size:17px}
.info h1{display:flex;align-items:center;gap:10px}.info h1 img{width:40px;height:40px;border-radius:9px;object-fit:cover;flex:none}button.poster{gap:8px;align-items:flex-end}button.poster img{width:32px;height:32px;border-radius:7px;object-fit:cover;flex:none;box-shadow:0 2px 8px #0009}button.poster span{align-self:flex-end;line-height:32px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}`}));

// ===== Interface v3 =====
const RAPOSA=(t=34)=>`<svg viewBox="0 0 100 100" width="${t}" height="${t}" style="fill:#fff;stroke:#262a33;stroke-width:1.8;stroke-linejoin:round"><path d="M8 4L40 30L19 48ZM92 4L60 30L81 48ZM40 30H60L50 62ZM19 48L40 30L50 62ZM81 48L60 30L50 62ZM19 48L50 62V95ZM81 48L50 62V95Z"/><path fill="#262a33" d="M45 88h10l-5 8zM30 49l10 4-7 3zM70 49l-10 4 7 3z"/></svg>`;
Object.assign(DES,{tiro:'M12 2v5M12 17v5M2 12h5M17 12h5M12 7a5 5 0 100 10 5 5 0 000-10zM12 11.5v1',recarga:'M20 11a8 8 0 10-2 6M20 4v7h-7',granada:'M10 8h4l1 2a6 6 0 11-6 0zM11 8V4h5l2 4',faca:'M4 20l5-5M7 13l4 4M9 15L20 4c0 6-3 10-7 13',carro:'M3 16v-4l3-6h12l3 6v4zM6 16v3M18 16v3M7 13h1M16 13h1',placar:'M5 20V10M12 20V4M19 20v-7',volante_e:'M17 4L7 12l10 8z',volante_d:'M7 4l10 8-10 8z',acelera:'M8 3h8l2 18H6zM9 8h6M9 12h6M9 16h6',freio:'M6 6h12l2 12H4zM8 12h8',buzina:'M3 10v4h4l7 5V5l-7 5zM18 8l3-2M18 12h4M18 16l3 2',farol:'M13 5c-8 0-8 14 0 14zM16 8h5M16 12h5M16 16h5',motor:'M12 3v8M7 6a8 8 0 1010 0',alerta:'M12 3l10 18H2zM12 10v5M12 18h.01',mapa:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15M15 6v15'});
// botão: [ícone, nome]
const KIT={
bf4:{A:['pular','Pular'],B:['agachar','Agachar'],X:['recarga','Recarregar'],Y:['carro','Veículo'],LB:['estrela','Marcar'],RB:['faca','Faca'],R3:['granada','Granada'],LT:['mira','Mirar'],RT:['tiro','Atirar'],L3:['correr','Correr'],SELECT:['placar','Placar'],START:['menu','Menu']},
roblox:{A:['pular','Pular'],B:['correr','Correr'],X:['recarga','R'],Y:['mao','Usar'],RB:['estrela','F'],LT:['mira','Câmera'],RT:['tiro','Clicar'],SELECT:['placar','Jogadores'],START:['menu','Menu']},
ets2:{LS_esq:['volante_e','Esquerda'],LS_dir:['volante_d','Direita'],LS_cima:['acelera','Acelerar'],LS_baixo:['freio','Frear'],A:['freio','Freio de mão'],B:['mao','Engatar'],X:['alerta','Alerta'],Y:['motor','Motor'],LB:['anterior','Seta'],RB:['proximo','Seta'],LT:['camera','Olhar'],RT:['farol','Farol'],L3:['buzina','Buzina'],R3:['farol','Farol alto'],SELECT:['mapa','Mapa'],START:['menu','Menu']},
gtasa:{A:['correr','Correr'],B:['pular','Pular'],X:['carro','Entrar'],Y:['mao','Ação'],LB:['anterior','Q'],RB:['proximo','E'],LT:['mira','Mirar'],RT:['tiro','Atirar'],L3:['agachar','Agachar'],R3:['buzina','Buzina'],SELECT:['camera','Câmera'],START:['menu','Menu']}};
const _g3=garantir;garantir=()=>{_g3();for(const p of D.presets){const k=KIT[p.id];if(k&&!p.v3){p.v3=1;p.icones=Object.fromEntries(Object.entries(k).map(([n,v])=>[n,v[0]]));p.nomes=Object.fromEntries(Object.entries(k).map(([n,v])=>[n,v[1]]));if(p.id=='bf4')p.mapa.R3='g'}}};
// posições em % da tela: x, y, escala
const POS={stick:[13,70,1],RT:[87,58,1.35],A:[92,83,1.1],B:[80,88,1],X:[70,80,1],LT:[76,62,1.1],LB:[72,43,.85],RB:[82,37,.85],Y:[92,34,.9],R3:[64,62,.85],L3:[29,62,.9],SELECT:[7,22,.7],START:[93,11,.7],cima:[7,40,.7],baixo:[14,40,.7],esq:[21,40,.7],dir:[28,40,.7]};
const POSX={ets2:{stick:0,LS_esq:[9,76,1.6],LS_dir:[23,76,1.6],LS_cima:[91,72,1.8],LS_baixo:[77,80,1.45],L3:[76,52,1.1],A:[64,84,1],LB:[8,48,1],RB:[20,48,1],LT:[62,62,.9],RT:[90,40,.9],R3:[80,36,.8],B:[54,84,.9],Y:[68,24,.75],X:[58,24,.75],SELECT:[78,24,.75],cima:[7,28,.7],baixo:[14,28,.7],esq:[21,28,.7],dir:[28,28,.7],START:[93,11,.7]}};
let editando=0;
function hud(){$('#hud')?.remove();const p=P();if(tela!='play'||!p)return;
 const tudo={...POS,...POSX[p.id]},box=h('div',{id:'hud'});box.style.setProperty('--op',D.op||.8);p.hud=p.hud||{};let alvo;
 for(const n in tudo){if(!tudo[n]||(n!='stick'&&!p.mapa[n]))continue;
  let pos=p.hud[n]||tudo[n];const e=h('div',{className:n=='stick'?'h stick':'h hb'});
  const por=()=>{e.style.left=pos[0]+'%';e.style.top=pos[1]+'%';e.style.setProperty('--e',pos[2])};por();
  if(n!='stick'){const k=p.icones?.[n];e.innerHTML=(DES[k]?desenho(k):I[n]?ico(n):`<b>${n}</b>`)+`<small>${p.nomes?.[n]||''}</small>`}else e.append(h('i'));
  let x,y,at={};
  const mover=(a,b)=>{e.firstChild.style.transform=`translate(${a*45}%,${b*45}%)`;const d={LS_cima:b<-.35,LS_baixo:b>.35,LS_esq:a<-.35,LS_dir:a>.35};for(const i in d)if(d[i]!=!!at[i])key(p.mapa[i],d[i]);at=d};
  const mv=v=>{const r=e.getBoundingClientRect(),R=r.width/2;let a=(v.clientX-r.x-R)/R,b=(v.clientY-r.y-R)/R,l=Math.max(1,Math.hypot(a,b));mover(a/l,b/l)};
  segura(e,v=>{x=v.clientX;y=v.clientY;if(editando){alvo?.e.classList.remove('alvo');alvo={e,n,get pos(){return pos},set pos(z){pos=z;p.hud[n]=z;por()}};e.classList.add('alvo');return}
    if(D.vib!==false)navigator.vibrate?.(12);if(n=='stick')return mv(v);if(n=='L3')return key(p.mapa[n],e.classList.toggle('on'));e.classList.add('on');key(p.mapa[n],1)},
   ()=>{if(editando)return salvar();if(n=='stick')return mover(0,0);if(n!='L3'&&e.classList.contains('on')){e.classList.remove('on');key(p.mapa[n],0)}},
   v=>{if(editando){pos=p.hud[n]=[Math.max(4,Math.min(96,v.clientX/innerWidth*100)),Math.max(8,Math.min(93,v.clientY/innerHeight*100)),pos[2]];return por()}
    if(n=='stick')return mv(v);if(n=='RT'||n=='LT'){const f=(p.sens||12)/8;olhar((v.clientX-x)*f,(v.clientY-y)*f);x=v.clientX;y=v.clientY}});
  box.append(e)}
 const tam=d=>{if(alvo){const[a,b,s]=alvo.pos;alvo.pos=[a,b,Math.max(.5,Math.min(2.4,s+d))];salvar()}};
 const topo=h('div',{className:'barra-jogo'});
 if(editando)topo.append(h('span',{textContent:'Arraste os botões'}),btn('Menor',()=>tam(-.1)),btn('Maior',()=>tam(.1)),btn('Restaurar',()=>{p.hud={};salvar();hud()}),btn('Pronto',()=>{editando=0;hud()},{className:'primario'}));
 else{topo.append(ib('voltar',()=>ir('home'),'Início'),ib('teclado',tecladoNativo,'Teclado'),btn('Editar',()=>{soltar();editando=1;hud()}),btn('Ocultar botões',()=>box.classList.toggle('oculto')),btn(D.esticar?'Proporcional':'Esticar',()=>{D.esticar=!D.esticar;salvar();desenhar()}),btn(D.semTela?'Ligar tela':'Desligar tela',()=>{D.semTela=!D.semTela;salvar();desenhar()}));
  if(p.id=='minecraft'){const hot=h('div',{className:'hot'},...'123456789'.split('').map(n=>btn(n,()=>tap(n))));box.append(hot)}}
 box.append(topo);document.body.append(box);recolher(topo)}
// o topo vira um botão só depois de 4 s; um toque abre de novo
let tempoTopo;
function recolher(topo){const abrir=()=>{topo.classList.remove('min');clearTimeout(tempoTopo);if(!editando)tempoTopo=setTimeout(()=>topo.classList.add('min'),4000)};
 const m=btn('☰',abrir,{className:'abre',title:'Opções'});topo.prepend(m);topo.addEventListener('pointerdown',abrir);abrir();if(!editando)topo.classList.add('min')}
// teclado do próprio celular
function tecladoNativo(){if($('.tec'))return $('.tec').remove();let ant='';
 const i=h('input',{placeholder:'Digite aqui',autocomplete:'off',autocapitalize:'off',spellcheck:false,enterKeyHint:'send'});
 i.oninput=()=>{const v=i.value;let c=0;while(c<ant.length&&ant[c]==v[c])c++;for(let k=c;k<ant.length;k++)tap('backspace');if(v.length>c)send({t:'txt',s:v.slice(c)});ant=v};
 i.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();tap('enter');i.value=ant=''}else if(e.key=='Backspace'&&!i.value)tap('backspace')};
 const bar=h('div',{className:'tec'},i,...[['Esc','esc'],['Tab','tab'],['⌫','backspace'],['↑','up'],['↓','down'],['←','left'],['→','right'],['Enter','enter']].map(([r,k])=>btn(r,()=>tap(k),{onpointerdown:e=>e.preventDefault()})),btn('Fechar',()=>bar.remove()));
 document.body.append(bar);i.focus()}
play=()=>{const m=h('main');scr.append(m);transmitir(m);hud()};
let aba2='destaque';
home=()=>{const jogos=D.presets.map((p,i)=>[p,i]),meus=jogos.filter(([p])=>!p.fora).sort((a,b)=>(b[0].usos||0)-(a[0].usos||0));
 if(!meus.some(([,i])=>i==sel))sel=meus[0]?.[1]??-1;
 const av=h('button',{className:'av',title:'Perfil',textContent:U.foto?'':(U.nome[0]||'?').toUpperCase(),onclick:()=>ir('ajustes')});if(U.foto)av.style.backgroundImage=`url(${U.foto})`;
 const abas=h('nav',{},...[['destaque','Início'],['todos','Todos os jogos']].map(([k,r])=>btn(r,()=>{aba2=k;desenhar()},{className:k==aba2?'ativo':''})));
 scr.append(h('header',{},h('span',{className:'marca',innerHTML:RAPOSA(34)}),av,h('b',{className:'quem',textContent:U.nome}),abas,btn('Duplicar tela',duplicar)));
 const redondo=(icone,rotulo,fn,cls='')=>h('button',{className:'lat '+cls,onclick:fn},h('i',{innerHTML:ico(icone)}),h('small',{textContent:rotulo}));
 esq.append(redondo('esq','Anterior',()=>passo(-1)),redondo('dir','Próximo',()=>passo(1)));
 dir.append(redondo('ajuste','Ajustes',()=>ir('ajustes')),redondo('play','Jogar',()=>P()&&!P().fora&&jogar(),'jogar'));
 const add=h('button',{className:'poster mais',textContent:'+ Adicionar jogo',onclick:()=>ir('novo')});
 let passo=()=>{};
 if(aba2=='todos'){const grade=h('main',{className:'logos vista'},...jogos.map(([p,i])=>h('button',{className:p.fora?'fora':'',onclick:()=>{sel=i;if(p.fora){p.fora=0;salvar()}aba2='destaque';desenhar()}},h('img',{src:url(p),alt:''}),h('span',{textContent:p.titulo}))));
  const busca=h('input',{placeholder:'Buscar jogo',style:'margin:8px 14px 0',oninput:()=>{for(const b of grade.children)b.hidden=!b.textContent.toLowerCase().includes(busca.value.toLowerCase())}});return scr.append(busca,grade)}
 const topo=h('div',{className:'destaque'}),fila=h('div',{className:'fileira'});
 const mostrar=(i,lado=1)=>{sel=i;const p=P();if(!p)return topo.replaceChildren();
  const capa=h('div',{className:'capa'});capa.style.backgroundImage=`url("${p.banner||url(p)}")`;
  const im=new Image;im.src=p.banner||url(p);im.decode().catch(()=>{}).then(()=>requestAnimationFrame(()=>capa.classList.add('ok')));
  topo.style.setProperty('--de',lado*40+'px');
  topo.replaceChildren(capa,h('div',{className:'info'},h('h1',{},h('img',{src:url(p),alt:''}),p.titulo),h('p',{textContent:DESC[p.id]||'Jogo adicionado por você.'}),h('div',{},btn('Editar controles',()=>ir('config')))));
  for(const c of fila.children)c.classList.toggle('sel',c.dataset.i==i);
  const c=fila.querySelector('.sel');if(c)fila.scrollTo({left:c.offsetLeft-(fila.clientWidth-c.offsetWidth)/2,behavior:'smooth'})};
 meus.forEach(([p,i])=>{const c=h('button',{className:'poster',onclick:()=>mostrar(i,i>sel?1:-1)},h('img',{src:url(p),alt:''}),h('span',{textContent:p.titulo}));c.dataset.i=i;c.style.backgroundImage=`linear-gradient(90deg,#2d313af2 30%,#2d313a66),url("${p.banner||url(p)}")`;c.style.animationDelay=fila.children.length*60+'ms';fila.append(c)});
 fila.append(add);
 passo=d=>{if(!meus.length)return;const k=meus.findIndex(([,i])=>i==sel);mostrar(meus[(k+d+meus.length)%meus.length][1],d)};
 scr.append(h('main',{className:'inicio-home vista'},topo,arrasta(fila)));mostrar(sel);
 // deslizar o destaque troca de jogo
 let x0;topo.onpointerdown=e=>x0=e.clientX;topo.onpointerup=e=>{const d=e.clientX-x0;if(Math.abs(d)>50)passo(d<0?1:-1)}};
desenhar=()=>{fechar();soltar();editando=0;if(tela=='home'){semRtc=!window.RTCPeerConnection;motivo=''}$('.tec')?.remove();$('#hud')?.remove();scr.innerHTML='';esq.innerHTML=dir.innerHTML='';app.className=tela=='home'?'menu':'cheio'+(tela=='play'?' jogando':'');
 ({home,play,config,ajustes,novo,atalho})[tela]();
 if(tela=='ajustes'){const p=P(),f=scr.querySelector('.form');
  f.prepend(secao('Controles na tela',linha('Tela do jogo',escolha(['ligada','desligada'],D.semTela?'desligada':'ligada',v=>{D.semTela=v=='desligada';salvar()})),linha('Vibração',escolha(['ligada','desligada'],D.vib===false?'desligada':'ligada',v=>{D.vib=v=='ligada';salvar()})),linha('Opacidade',h('input',{type:'range',min:.3,max:1,step:.05,value:D.op||.8,onchange:e=>{D.op=+e.target.value;salvar()}}))));
  if(p)f.prepend(secao('Editar '+p.titulo,linha('Nome do jogo',campo(p,'titulo',salvar)),linha('Sensibilidade da câmera',h('input',{type:'range',min:4,max:30,value:p.sens||12,onchange:e=>{p.sens=+e.target.value;salvar()}})),h('label',{className:'arquivo'},'Trocar capa',h('input',{hidden:true,type:'file',accept:'image/*',onchange:e=>{const i=new Image;i.onload=()=>{const c=h('canvas',{width:640,height:360}),z=Math.max(640/i.width,360/i.height);c.getContext('2d').drawImage(i,(640-i.width*z)/2,(360-i.height*z)/2,i.width*z,i.height*z);p.banner=c.toDataURL('image/jpeg',.8);salvar()};i.src=URL.createObjectURL(e.target.files[0])}})),btn('Remover da biblioteca',()=>{p.fora=1;garantir();salvar();ir('home')})))}};
document.head.append(h('style',{textContent:`
html,body,.ov,#scr,#scr>header{background:#101116}#app.cheio{padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)}#app.cheio #scr{border:0;border-radius:0}
#scr>header{padding:8px 12px;gap:10px}header nav{flex:1;display:flex;gap:4px}header nav button{background:none;border:0;color:#8d919e;font-weight:600;border-bottom:2px solid transparent;border-radius:0}header nav .ativo{color:#fff;border-color:#fff}.marca{display:flex}
.av{width:42px;height:42px;padding:2px;border:0;border-radius:50%;position:relative;overflow:hidden;background:#555;flex:none}.av:before{content:"";position:absolute;inset:-50%;background:conic-gradient(#0000 55%,#fff,#0000 85%);animation:giro 2.6s linear infinite}.av span{position:relative;display:grid;place-items:center;width:100%;height:100%;border-radius:50%;background:#23252e center/cover;font-weight:700}.av:after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,#0000 40%,#fff9 50%,#0000 60%);animation:brilho 3.2s infinite}
.vista{animation:lado .4s cubic-bezier(.2,.8,.2,1) both}@keyframes lado{from{opacity:0;transform:translateX(48px)}}
#scr>.trilho{flex-direction:row;align-items:stretch;gap:14px;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;padding:8px 19%;position:relative;scrollbar-width:none;touch-action:pan-x}
.trilho article{flex:0 0 100%;scroll-snap-align:center;border-radius:20px;background:#222 center/cover;display:flex;align-items:flex-end;padding:16px;border:1px solid #ffffff1a;opacity:.45;transform:scale(.9);transition:.35s cubic-bezier(.2,.8,.2,1)}.trilho article.sel{opacity:1;transform:none;border-color:var(--cor);box-shadow:0 6px 24px -10px var(--cor)}.trilho .info{position:static;max-width:100%;display:flex;gap:12px;align-items:center;animation:none}.trilho .info img{width:52px;height:52px;border-radius:12px;object-fit:cover}.trilho .info div{display:block}.trilho h2{font-size:22px}.trilho p{color:#cfd2da;margin:0}
footer{display:flex;gap:10px;padding:8px 14px calc(8px + env(safe-area-inset-bottom))}footer button{min-height:46px}.seta{width:52px;font-size:24px}button.primario,#app button.primario{background:#fff;border-color:#fff;color:#101116;font-weight:800;min-width:130px}
#scr>.logos{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:12px;padding:14px;overflow:auto;align-content:start}.logos button{display:grid;justify-items:center;gap:8px;background:none;border:0;padding:8px}.logos img{width:76px;height:76px;border-radius:20px;object-fit:cover}.logos .fora{opacity:.4}
.jogando #scr>main{height:100%}
#hud{position:fixed;inset:0;pointer-events:none;z-index:4}#hud>*{pointer-events:auto}.h{position:absolute;transform:translate(-50%,-50%);touch-action:none;width:calc(min(13vh,7vw) * var(--e));aspect-ratio:1;border-radius:50%;background:#10111699;border:1.5px solid #ffffff66;display:grid;place-content:center;justify-items:center;opacity:var(--op);transition:background .1s,scale .1s}.h.on{background:#ffffffd0;color:#101116;scale:.92}.hb svg{width:calc(min(6vh,3.4vw) * var(--e));height:auto;aspect-ratio:1;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.hb small{font-size:9px;white-space:nowrap}
.h.stick{width:calc(min(38vh,22vw) * var(--e));height:auto}.h.stick i{inset:28%}.alvo{outline:2px dashed #fff;outline-offset:3px}.oculto .h,.oculto .hot{display:none}
.barra-jogo{position:absolute;top:6px;left:50%;transform:translateX(-50%);display:flex;gap:6px;align-items:center;background:#101116cc;padding:4px 8px;border-radius:14px;white-space:nowrap}.hot{position:absolute;bottom:4px;left:50%;transform:translateX(-50%);display:flex;gap:2px}.hot button{width:min(5.4vw,36px);height:34px;padding:0;border-radius:6px;background:#101116aa}
.tec{position:fixed;left:0;right:0;bottom:0;z-index:8;display:flex;gap:4px;padding:6px;background:#181a21;overflow-x:auto}.tec input{flex:1 0 140px}
@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important}}`}));
document.head.append(h('style',{textContent:`
@font-face{font-family:Manrope;src:url(/fontes/m.woff2) format('woff2');font-weight:200 800;font-display:swap}
:root{--fundo:#262a33;--caixa:#2e333d;--botao:#3a404c;--linha:#4a5160;--texto:#f4f5f7;--fraco:#b4bac6}
html,body,button,input,select,textarea{font-family:Manrope,system-ui,sans-serif}
html,body,.ov,#scr,#scr>header{background:var(--fundo);color:var(--texto)}
button,input,select,textarea{background:var(--botao);border:1px solid var(--linha);color:var(--texto);border-radius:12px;font-weight:600}
.caixa,.secao,.tec{background:var(--caixa);border-color:var(--linha)}
#app button.primario{background:#f4f5f7;border-color:#f4f5f7;color:#20232b;font-weight:800}
#app.menu{grid-template-columns:84px minmax(0,1fr) 84px;gap:0;padding:0 env(safe-area-inset-right) 0 env(safe-area-inset-left)}#app.menu #scr{border:0;border-radius:0}
.menu>.lado{justify-content:flex-end;gap:14px;padding-bottom:16px;opacity:1}
button.lat{display:grid;justify-items:center;gap:5px;background:none;border:0;padding:0}.lat i{width:56px;height:56px;border-radius:50%;background:var(--botao);border:1px solid var(--linha);display:grid;place-items:center}.lat svg{width:24px;height:24px}.lat small{font-size:11px;color:var(--fraco)}.lat.jogar i{background:#f4f5f7;color:#20232b;width:64px;height:64px}
#scr>header{padding:10px 4px;gap:10px}header .quem{font-size:14px}header nav{justify-content:center}header nav .ativo{border-color:var(--texto);color:var(--texto)}header nav button{color:var(--fraco)}
button.av{width:40px;height:40px;flex:none;border-radius:50%;padding:0;border:2px solid var(--texto);background:var(--botao) center/cover}.av:before,.av:after{content:none}
#scr>.inicio-home{display:flex;flex-direction:column;gap:12px;overflow:hidden;padding:0 4px 12px}
.inicio-home .destaque{flex:1;height:auto;min-height:0;margin:0;border-radius:18px;background:var(--caixa);border:1px solid var(--linha);touch-action:none}
.destaque:after{content:none}.destaque .capa{inset:0 0 0 34%;animation:entraLado .35s ease both}.destaque .capa:after{background:linear-gradient(90deg,var(--caixa),#2e333d00 55%)}
.destaque .info{left:20px;bottom:18px;max-width:46%;text-shadow:none;animation:entraLado .35s ease both}.info h1{font-weight:800}.info p{color:var(--fraco);font-size:13px}.info div button{padding:9px 20px}
@keyframes entraLado{from{opacity:0;transform:translateX(var(--de,40px))}}
.inicio-home .fileira{flex:none;height:64px;padding:0;gap:10px;position:relative;animation:none}
.inicio-home button.poster{flex:0 0 190px;aspect-ratio:auto;height:64px;align-items:center;padding:10px;border-radius:14px;background-color:var(--caixa)}.inicio-home .poster img{width:42px;height:42px;border-radius:10px}.inicio-home .poster span{align-self:center;font-size:13px}
.inicio-home button.poster.sel{border:2px solid var(--texto)}.inicio-home .poster.mais{justify-content:center;background:none;border-style:dashed}
#scr>.logos{padding:4px 4px 14px}.logos button{background:var(--caixa);border:1px solid var(--linha);border-radius:16px;padding:14px 8px;align-content:center}.logos img{width:68px;height:68px;border-radius:16px}
.barra-jogo{background:#262a33e6;padding:5px}.barra-jogo button{height:38px;background:var(--botao);border:1px solid var(--linha);border-radius:10px}.barra-jogo button.ic{width:38px}
.h{background:#3a404ca8;border-color:#ffffff59}.hot button{background:#3a404ccc}`}));

document.head.append(h('style',{textContent:`input[type=range]{accent-color:#f4f5f7;padding:0;background:none;border:0}.form label.arquivo{display:block;text-align:center;padding:11px;background:var(--botao);border:1px solid var(--linha);border-radius:12px;color:var(--texto)!important;font-weight:600;cursor:pointer}`}));

document.head.append(h('style',{textContent:`
:root{--destaque:#5b667e;--borda:#7c89a6;--claro:#aab6d0}
#app button.primario,.ov button.primario,.lat.jogar i{background:var(--destaque);border-color:var(--borda);color:var(--texto)}
button.av,.inicio-home button.poster.sel,header nav .ativo,.moldura{border-color:var(--borda)}
.h{border-color:#7c89a6aa}.h.on,.hot button:active{background:var(--destaque);border-color:var(--claro);color:var(--texto)}.stick i,.alvo{border-color:var(--borda);outline-color:var(--claro)}
button:active,.seg button.ativo{background:var(--destaque);border-color:var(--borda);color:var(--texto)}.seg{background:var(--fundo)}
input:focus,select:focus,button:focus-visible,.foco{outline:2px solid var(--borda)}input[type=range]{accent-color:var(--borda)}.giro{border-top-color:var(--borda)}
#tv.desligada{background:var(--fundo)}#tv.desligada+#fps{left:0;right:0;bottom:45%;text-align:center;font-size:13px;color:var(--fraco);pointer-events:none}`}));

document.head.append(h('style',{textContent:`#app.cheio.jogando{padding:0}.jogando #scr,.jogando #scr>main,.jogando #tv{width:100%;height:100%;border:0;border-radius:0}.jogando #tv.desligada+#fps{display:block}`}));

document.head.append(h('style',{textContent:`
.barra-jogo .abre{display:none}.barra-jogo>*{animation:surge .18s ease both}
.barra-jogo.min{background:none;padding:0}.barra-jogo.min>:not(.abre){display:none}
.barra-jogo.min .abre{display:block;width:44px;padding:0;opacity:.7}
.jogando #tv:not(.desligada)+#fps{position:fixed;left:22%;top:8px;right:auto;bottom:auto;z-index:5;pointer-events:none;background:#0009;padding:2px 6px;border-radius:6px;max-width:24vw}
.destaque .capa{animation:none;opacity:0;transform:scale(1.08);transition:opacity .4s,transform .7s cubic-bezier(.2,.8,.2,1)}.destaque .capa.ok{opacity:1;transform:none}
.inicio-home button.poster{animation:sobe .35s ease backwards}`}));

// medições do celular no console do PC, a cada 5 s
let dAnt={};
setInterval(async()=>{if(!(vw instanceof RTCPeerConnection)||vw.connectionState!='connected')return;(await vw.getStats()).forEach(r=>{if(r.type!='inbound-rtp'||r.kind!='video')return;
 const d=k=>(r[k]||0)-(dAnt[k]||0),q=d('framesDecoded')||1,txt=`${(d('framesDecoded')/5).toFixed(0)} fps | decodificar ${(d('totalDecodeTime')*1000/q).toFixed(1)} ms | buffer ${(d('jitterBufferDelay')*1000/(d('jitterBufferEmittedCount')||1)).toFixed(0)} ms | perdidos ${d('packetsLost')} | descartados ${d('framesDropped')} | congelou ${d('freezeCount')}x`;
 dAnt=r;fetch('/diag'+K(),{method:'POST',body:txt}).catch(()=>0)})},5000);

// o botão Voltar do celular volta ao início em vez de sair do app
const _volta=desenhar;desenhar=()=>{if(tela!='home'&&history.state!='nexo')history.pushState('nexo','');_volta()};
addEventListener('popstate',()=>{if(tela!='home')ir('home')});

// ===== Painel exclusivo do Windows =====
const combo=t=>{const k=t.split('+');k.forEach(x=>key(x,1));setTimeout(()=>k.reverse().forEach(x=>key(x,0)),60)};
const ZOOMS=[1,1.6,2.4];let zoom=0,foco='50% 50%';
addEventListener('pointerdown',e=>{if(e.target.id=='tv'&&!zoom){const r=e.target.getBoundingClientRect();foco=`${(e.clientX-r.x)/r.width*100}% ${(e.clientY-r.y)/r.height*100}%`}},true);
const zerar=()=>{zoom=0;const c=$('#tv');if(c)c.style.transform=''};
function painelWin(){$('#hud')?.remove();zerar();let preso=0;
 const b=(icone,nome,fn,cls='')=>h('button',{className:cls,onclick:e=>{navigator.vibrate?.(10);fn(e.currentTarget)}},h('i',{textContent:icone}),h('small',{textContent:nome}));
 const c=(icone,nome,teclas,cls)=>b(icone,nome,()=>combo(teclas),cls);
 const rolar=h('div',{className:'rolar'},h('i',{textContent:'⇕'}),h('small',{textContent:'Rolar'}));let y;
 segura(rolar,e=>y=e.clientY,()=>{},e=>{const d=e.clientY-y;if(Math.abs(d)>=18){tap(d>0?'wheel_up':'wheel_down');y=e.clientY}});
 const esquerda=h('aside',{className:'we'},c('⊞','Iniciar','win','azul'),c('⌕','Buscar','win+s'),c('❐','Janelas','win+tab'),c('▭','Área de trab.','win+d'),c('🗀','Arquivos','win+e'),b('⌨','Teclado',tecladoNativo));
 const direita=h('aside',{className:'wd'},b('◧','Clique',()=>tap('mouse_left'),'azul'),b('◨','Direito',()=>tap('mouse_right')),
  b('✊','Arrastar',el=>{preso=!preso;key('mouse_left',preso);el.classList.toggle('on',!!preso)}),rolar,c('↵','Enter','enter'),c('⎋','Esc','esc'));
 const paginas={
  'Navegar':[['←','Voltar','alt+left'],['→','Avançar','alt+right'],['↻','Atualizar','f5'],['＋','Nova aba','ctrl+t'],['✕','Fechar aba','ctrl+w'],['⇥','Trocar aba','ctrl+tab']],
  'Janela':[['◀','Esquerda','win+left'],['▶','Direita','win+right'],['▲','Maximizar','win+up'],['▼','Minimizar','win+down'],['⇆','Alternar','alt+tab'],['✖','Fechar','alt+f4']],
  'Editar':[['⧉','Copiar','ctrl+c'],['📋','Colar','ctrl+v'],['✂','Recortar','ctrl+x'],['↶','Desfazer','ctrl+z'],['▣','Selecionar','ctrl+a'],['💾','Salvar','ctrl+s']],
  'Mídia':[['⏯','Play/Pausa','play'],['🔉','Volume −','vol-'],['🔊','Volume +','vol+'],['🔇','Mudo','mudo'],['⛶','Tela cheia','f'],['✀','Captura','win+shift+s']]};
 const acoes=h('div',{className:'acoes'}),abas=h('nav');
 const abrir=n=>{D.winAba=n;acoes.replaceChildren(...paginas[n].map(([i,r,k])=>c(i,r,k)));for(const a of abas.children)a.classList.toggle('on',a.textContent==n)};
 abas.append(...Object.keys(paginas).map(n=>btn(n,()=>abrir(n))));
 const modo=b(D.winModo=='mouse'?'🖱':'☝',D.winModo=='mouse'?'Mouse':'Toque',()=>{D.winModo=D.winModo=='mouse'?'toque':'mouse';salvar();soltar();painelWin()});
 const lupa=b('🔍','Lupa 1×',el=>{zoom=(zoom+1)%ZOOMS.length;const t=$('#tv');if(t){t.style.transformOrigin=foco;t.style.transform=`scale(${ZOOMS[zoom]})`}el.lastChild.textContent=`Lupa ${ZOOMS[zoom]}×`});
 const baixo=h('footer',{},b('⌂','Sair',()=>ir('home')),modo,lupa,abas,acoes,b('⤢','Imagem',()=>{D.esticar=!D.esticar;salvar();desenhar()}));
 app.classList.add('win');document.body.append(h('div',{id:'hud',className:'winhud'},esquerda,direita,baixo));
 abrir(paginas[D.winAba]?D.winAba:'Navegar')}
const _hudJogo=hud;hud=()=>{app.classList.remove('win');if(tela=='play'&&P()?.id=='windows')return painelWin();_hudJogo()};
const _limpa=desenhar;desenhar=()=>{app.classList.remove('win');_limpa()};
document.head.append(h('style',{textContent:`
#app.win{padding:0 calc(68px + env(safe-area-inset-right)) 54px calc(68px + env(safe-area-inset-left))}#app.win main{overflow:hidden}
.winhud aside,.winhud footer{position:absolute;display:flex;gap:4px;background:#0b1220f2;padding:4px}
.winhud aside{top:0;bottom:54px;width:68px;flex-direction:column}.we{left:env(safe-area-inset-left)}.wd{right:env(safe-area-inset-right)}
.winhud footer{left:0;right:0;bottom:0;height:54px;padding:4px max(6px,env(safe-area-inset-right)) 4px max(6px,env(safe-area-inset-left))}
.winhud button,.rolar{flex:1;min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;border-radius:10px;background:#16233b;border:1px solid #27406b;color:#eaf2ff;overflow:hidden;touch-action:none}
.winhud i{font-style:normal;font-size:17px;line-height:1.2}.winhud small{font-size:8px;white-space:nowrap}
.winhud button:active,.winhud button.on,.winhud .azul{background:#0a78d4;border-color:#5bb8ff}
.winhud footer>button{flex:0 0 48px}.winhud nav{display:flex;flex-direction:column;flex-wrap:wrap;gap:2px;width:112px}.winhud nav button{flex:0 0 22px;width:55px;font-size:9px;border-radius:6px}
.acoes{flex:1;display:flex;gap:4px;min-width:0}.rolar{flex:1.6;border-style:dashed}`}));

// ===== Modo menu: arrastar rola e tocar clica (menus e listas dos jogos) =====
let rolando=false;
const _hudMenu=hud;hud=()=>{_hudMenu();const box=$('#hud');if(tela!='play'){rolando=false;return}
 if(!box||box.classList.contains('winhud')||editando)return;
 const b=h('button',{className:'modo-menu'}),ver=()=>{b.textContent=rolando?'🎮 Voltar ao jogo':'⇕ Menu / Rolar';b.classList.toggle('on',rolando);box.classList.toggle('navegando',rolando)};
 b.onclick=()=>{soltar();for(const e of box.querySelectorAll('.h.on'))e.classList.remove('on');rolando=!rolando;ver()};ver();box.append(b)};
const _saiMenu=desenhar;desenhar=()=>{if(tela!='play')rolando=false;_saiMenu()};
document.head.append(h('style',{textContent:`.modo-menu{position:absolute;left:max(8px,env(safe-area-inset-left));top:6px;padding:6px 12px;font-size:12px;opacity:.85}
#app .modo-menu.on,.modo-menu.on{background:#0a78d4;border-color:#5bb8ff}.navegando .h,.navegando .hot{display:none}`}));

// ===== Qualidade do vídeo na tela do jogo e teclas extras do Battlefield =====
const QUAL={turbo:'Liso',equilibrado:'Médio',nitido:'Nítido'};
const _hudExtra=hud;hud=()=>{_hudExtra();const box=$('#hud'),p=P();if(tela!='play'||!box||editando)return;
 const topo=box.querySelector('.barra-jogo');
 if(topo)topo.append(btn('Vídeo: '+(QUAL[p.perf]||'Médio'),()=>{const k=Object.keys(QUAL);p.perf=k[(k.indexOf(p.perf||'equilibrado')+1)%3];salvar();desenhar()}));
 if(p.id=='bf4')box.append(h('div',{className:'hot larga'},...[['Granada','g'],['Deitar','z'],['Agachar','c'],['Mapa','m'],['Enter','enter']].map(([r,k])=>btn(r,()=>tap(k)))))};
document.head.append(h('style',{textContent:`#hud .hot.larga button{width:auto;padding:0 10px;font-size:11px}`}));

// ===== Aviso de conexão, atraso até o PC e ajuste rápido da mira =====
let atraso=null,caiu=0;
const faixa=h('div',{id:'conexao',textContent:'Sem conexão com o PC. Reconectando…',hidden:true});document.body.append(faixa);
setInterval(()=>{if(typeof ws=='undefined'||!ws)return;const ok=ws.readyState==1;caiu=ok?0:caiu+1;faixa.hidden=caiu<2;
 if(!ok)atraso=null;else ws.send(JSON.stringify({t:'ping',i:performance.now()}));
 const e=$('#atraso');if(e)e.textContent=atraso==null?'— ms':atraso+' ms'},1500);
const _hudMira=hud;hud=()=>{_hudMira();const topo=$('#hud .barra-jogo'),p=P();if(tela!='play'||!topo||editando)return;
 const valor=h('span',{textContent:'Mira '+(p.sens||12)});
 const mudar=d=>{p.sens=Math.max(4,Math.min(30,(p.sens||12)+d));valor.textContent='Mira '+p.sens;salvar()};
 topo.append(btn('−',()=>mudar(-1)),valor,btn('+',()=>mudar(1)),h('span',{id:'atraso',textContent:atraso==null?'— ms':atraso+' ms'}))};
document.head.append(h('style',{textContent:`#conexao{position:fixed;left:50%;bottom:64px;transform:translateX(-50%);z-index:20;background:#b3261e;color:#fff;padding:8px 14px;border-radius:10px;pointer-events:none;white-space:nowrap}
.barra-jogo{max-width:80vw;overflow-x:auto;font-size:11px}.barra-jogo:not(.min){top:44px}.barra-jogo>*{flex:none}.barra-jogo button{padding:6px 9px}`}));
