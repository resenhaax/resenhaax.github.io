
/* Ao entrar pelo navegador, o chat mostra uma mensagem com os botões para baixar o app. */
(()=>{
if(window.ResenhaApp||window.ResenhaPC||navigator.standalone||matchMedia('(display-mode: standalone)').matches)return;
const base='https://github.com/resenhaax/resenhaax.github.io/releases/latest/download/';
const apk=base+'Resenha.apk',exe=base+'Resenha-Setup.exe',portatil=base+'Resenha-PC.exe';
const ua=navigator.userAgent,android=/Android/i.test(ua),ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),win=/Windows/i.test(ua);
const L=$('#list');let fechado=false;
const c=document.createElement('div');c.className='convite';
const bt=(txt,href,sec)=>`<a class="cv-b${sec?' sec':''}" href="${href}" rel="noopener">${txt}</a>`;
let texto,botoes,dica='';
if(android){texto='No app, a call continua em segundo plano e você abre o Minecraft por ele.';
  botoes=bt('Baixar para Android',apk);dica='Se o Android pedir, permita instalar apps desta fonte. <a href="'+exe+'">Baixar para PC</a>'}
else if(ios){texto='No iPhone, instale o Resenha na tela de início.';botoes='';
  dica='Toque em Compartilhar e depois em “Adicionar à Tela de Início”.'}
else if(win){texto='No PC, o Resenha abre como programa e fica na bandeja.';
  botoes=bt('Baixar para Windows',exe)+bt('Baixar para Android',apk,1);dica='Instalador não abriu? <a href="'+portatil+'">Use a versão sem instalação</a>.'}
else{texto='Instale no celular ou no PC e abra a conversa com um toque.';botoes=bt('Baixar para Android',apk)+bt('Baixar para Windows',exe,1)}
c.innerHTML=`<img src="icone-192.png" alt=""><div><span class="msis"><b>Resenha</b><i class="selo">app</i></span><div class="cv-card"><strong>Baixe o Resenha</strong><p>${texto}</p><div class="cv-a">${botoes}<button type="button" class="cv-b sec cv-i" hidden>Instalar pelo navegador</button></div>${dica?`<small>${dica}</small>`:''}<button type="button" class="cv-x">Agora não</button></div></div>`;
const inst=c.querySelector('.cv-i');
const podeInstalar=()=>{inst.hidden=!window.__pwa};
addEventListener('beforeinstallprompt',podeInstalar);podeInstalar();
inst.onclick=async()=>{const e=window.__pwa;if(!e)return;window.__pwa=null;e.prompt();try{if((await e.userChoice).outcome=='accepted')sair()}catch(x){}podeInstalar()};
c.onclick=e=>e.stopPropagation();
/* o chat é redesenhado inteiro às vezes: recoloca o convite no fim */
const por=()=>{if(fechado||window.CHN=='mc'||L.firstChild===c)return;L.prepend(c)};
const obs=new MutationObserver(por);obs.observe(L,{childList:true});
const sair=()=>{fechado=true;obs.disconnect();c.remove()};
c.querySelector('.cv-x').onclick=sair;
addEventListener('appinstalled',sair);
por();
/* campo "Baixar o Resenha" do menu: continua ali mesmo depois do "Agora não" */
window.baixarResenha=()=>{const w=document.createElement('div');w.className='baixar';
 const op=(t,d,href)=>`<a href="${href}" rel="noopener"><b>${t}</b><small>${d}</small></a>`;
 const iphone='<div><b>iPhone e iPad</b><small>No Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.</small></div>';
 const and=op('Android','Arquivo APK. A call continua em segundo plano.',apk);
 const pc=op('Windows','Instalador. Fica na bandeja do PC.',exe)+op('Windows sem instalação','Use se o instalador não abrir.',portatil);
 w.innerHTML=ios?iphone+and+pc:win?pc+and+iphone:and+pc+iphone;
 sheet('Baixar o Resenha',w)};
})();
