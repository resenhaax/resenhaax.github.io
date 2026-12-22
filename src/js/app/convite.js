
/* Ao entrar pelo navegador, o chat mostra uma mensagem com os botões para baixar o app. */
(()=>{
if(window.ResenhaApp||window.ResenhaPC||navigator.standalone||matchMedia('(display-mode: standalone)').matches)return;
const base='https://github.com/resenhaax/resenhaax.github.io/releases/latest/download/';
const apk=base+'Resenha.apk',exe=base+'Resenha-Setup.exe',portatil=base+'Resenha-PC.exe';
const ua=navigator.userAgent,android=/Android/i.test(ua),ios=/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),win=/Windows/i.test(ua);
const L=$('#list');let fechado=false;
const c=document.createElement('div');c.className='convite';
c.innerHTML=`<img src="icone-192.png" alt=""><div><span class="msis"><b>Resenha</b><i class="selo">app</i></span><div class="cv-card"><p>Tem app do Resenha para celular e PC.</p><div class="cv-a"><button type="button" class="cv-b">Dar uma olhada</button><button type="button" class="cv-x">Agora não</button></div></div></div>`;
c.onclick=e=>e.stopPropagation();
/* o chat é redesenhado inteiro às vezes: recoloca o convite no fim */
const por=()=>{if(fechado||window.CHN=='mc'||L.firstChild===c)return;L.prepend(c)};
const obs=new MutationObserver(por);obs.observe(L,{childList:true});
const sair=()=>{fechado=true;obs.disconnect();c.remove()};
c.querySelector('.cv-b').onclick=()=>baixarResenha();
c.querySelector('.cv-x').onclick=sair;
addEventListener('appinstalled',sair);
por();
/* campo "Baixar o Resenha" do menu: continua ali mesmo depois do "Agora não" */
window.baixarResenha=()=>{document.getElementById('pgbx')?.remove();const w=document.createElement('div');w.id='pgbx';
 const m=document.getElementById('pcs'),pc=innerWidth>=900&&m;w.style.left=(pc?m.getBoundingClientRect().right:0)+'px';
 const card=(t,d,href)=>`<a href="${href}" rel="noopener"><b>${t}</b><small>${d}</small><i>Baixar</i></a>`;
 w.innerHTML=`<header>Baixar o Resenha<button class="btn">Voltar</button></header><div class="pgl"><p>O Resenha é o chat da galera do Minecraft: canal Geral, calls e avisos de quando o servidor liga. Escolha o seu aparelho.</p>${card('Android','Arquivo APK. A call continua com a tela apagada. Se o celular pedir, permita instalar desta fonte.',apk)}${card('Windows','Instalador. O app fica na bandeja do PC.',exe)}${card('Windows sem instalação','Use se o instalador não abrir.',portatil)}<div><b>iPhone e iPad</b><small>No Safari, toque em Compartilhar e em “Adicionar à Tela de Início”.</small></div></div>`;
 w.querySelector('button').onclick=()=>w.remove();document.body.append(w)};
addEventListener('click',e=>{if(e.target.closest('#pcs [data-a]:not([data-a=baixar])'))document.getElementById('pgbx')?.remove()},true);
})();
