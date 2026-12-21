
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
if(android){texto='Baixe o app no celular: a call continua em segundo plano e dá para abrir o Minecraft por ele.';
  botoes=bt('Baixar para Android',apk);dica='Se o Android pedir, permita instalar apps desta fonte. <a href="'+exe+'">Baixar para PC</a>'}
else if(ios){texto='No iPhone, instale o Resenha na tela de início.';botoes='';
  dica='Toque em Compartilhar e depois em “Adicionar à Tela de Início”.'}
else if(win){texto='Baixe o app para PC: abre como programa e fica na bandeja.';
  botoes=bt('Baixar para Windows',exe)+bt('Baixar para Android',apk,1);dica='Instalador não abriu? <a href="'+portatil+'">Use a versão sem instalação</a>.'}
else{texto='Baixe o app do Resenha.';botoes=bt('Baixar para Android',apk)+bt('Baixar para Windows',exe,1)}
c.innerHTML=`<img src="icone-192.png" alt=""><div><b>Resenha</b><p>${texto}</p><div class="cv-a">${botoes}<button type="button" class="cv-b sec cv-i" hidden>Instalar pelo navegador</button><button type="button" class="cv-x">Agora não</button></div>${dica?`<small>${dica}</small>`:''}</div>`;
const inst=c.querySelector('.cv-i');
const podeInstalar=()=>{inst.hidden=!window.__pwa};
addEventListener('beforeinstallprompt',podeInstalar);podeInstalar();
inst.onclick=async()=>{const e=window.__pwa;if(!e)return;window.__pwa=null;e.prompt();try{if((await e.userChoice).outcome=='accepted')sair()}catch(x){}podeInstalar()};
c.onclick=e=>e.stopPropagation();
/* o chat é redesenhado inteiro às vezes: recoloca o convite no fim */
const por=()=>{if(fechado||window.CHN=='mc'||c.parentNode==L)return;L.append(c);L.scrollTop=1e9};
const obs=new MutationObserver(por);obs.observe(L,{childList:true});
const sair=()=>{fechado=true;obs.disconnect();c.remove()};
c.querySelector('.cv-x').onclick=sair;
addEventListener('appinstalled',sair);
por();
})();
