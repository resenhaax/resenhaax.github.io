/* @@JS_EXTRAS — me ouvir, borda animada em quem fala, aviso de chamada privada. */
(()=>{
const CAD='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
window.CADEADO=CAD;
document.head.insertAdjacentHTML('beforeend',`<style>@property --giro{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes falaGira{to{--giro:360deg}}
#cg .ct.falando::after{content:'';position:absolute;inset:0;border-radius:inherit;padding:4px;pointer-events:none;z-index:5;background:conic-gradient(from var(--giro),#00e58a,#7a4dff,#21c8ff,#00e58a);animation:falaGira 1.2s linear infinite;
-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.cx-call{position:fixed;left:10px;z-index:64;display:none;gap:6px;align-items:center;border:0;border-radius:20px;padding:9px 13px;font:700 13px inherit;font-family:inherit;color:#fff;background:#000a}
@media(prefers-reduced-motion:reduce){#cg .ct.falando::after{animation:none}}</style>`);
const cria=(tag,topo)=>{const e=document.createElement(tag);e.className='cx-call';e.style.top=`calc(${topo}px + env(safe-area-inset-top,0px))`;document.body.append(e);return e};
const ouvir=cria('button',64),selo=cria('div',108);ouvir.type='button';selo.innerHTML=CAD+'<span>Chamada privada</span>';selo.style.background='#7a4dff';
let no=null,de=null,ligado=false;const fala={};
function desliga(){try{no&&no.disconnect()}catch(e){}no=de=null}
function liga(){if(de===LS&&no)return;desliga();if(!LS||!LS.getAudioTracks().length||!AC)return;try{no=AC.createMediaStreamSource(LS);no.connect(AC.destination);de=LS}catch(e){toast('Não consegui tocar o seu microfone')}}
const texto=()=>{ouvir.textContent=ligado?'🎧 Me ouvindo · tocar para parar':'🎧 Me ouvir'};
ouvir.onclick=()=>{ligado=!ligado;if(ligado){toast('Use fone de ouvido para não dar microfonia');liga()}else desliga();texto()};texto();
setInterval(()=>{try{const c=document.getElementById('call'),na=INCALL&&c&&!c.hidden&&!c.classList.contains('out');
 ouvir.style.display=na?'flex':'none';selo.style.display=na&&window.PRIV?'flex':'none';
 if(!INCALL){if(ligado){ligado=false;desliga();texto()}return}if(ligado)liga();
 document.querySelectorAll('#cg .ct[data-k]').forEach(t=>{const k=t.dataset.k,n=LV[k]?LV[k]():0;if(n>.12)fala[k]=Date.now();t.classList.toggle('falando',Date.now()-(fala[k]||0)<400)})}catch(e){}},120);
})();
