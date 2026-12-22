/* @@JS_NITIDO — quem assiste tira o véu cinza do vídeo recebido, no próprio aparelho.
   v98: em vez de redesenhar cada quadro num canvas WebGL (25 vezes por segundo), usa o filtro CSS do próprio vídeo,
   que a placa de vídeo aplica de graça. Só mede a imagem a cada 2 s para ajustar a força. */
(()=>{
let on=false;try{on=localStorage.getItem('rs_nitido')=='1'}catch(e){}
document.head.insertAdjacentHTML('beforeend',`<style>.stage25{position:relative}
#nit-bt{position:absolute;right:10px;top:10px;z-index:5;border:1px solid #fff3;border-radius:99px;padding:8px 14px;background:#111d;color:#fff;font:700 13px inherit;cursor:pointer}#nit-bt[aria-pressed=true]{background:#1f6bff}</style>`);
const bt=document.createElement('button');bt.id='nit-bt';bt.type='button';bt.textContent='Imagem nítida';
const am=document.createElement('canvas');am.width=96;am.height=54;const x=am.getContext('2d',{willReadFrequently:true});
let alvo=null,medido=0;
const limpa=()=>{if(alvo){alvo.style.filter='';alvo=null}medido=0};
function passo(){const st=document.querySelector('#call .stage25'),v=st&&st.querySelector('video');
 if(!v||!st.classList.contains('vid')||st.dataset.k=='me'){bt.remove();limpa();return}
 if(bt.parentNode!==st)st.append(bt);bt.setAttribute('aria-pressed',on);
 if(v!==alvo)limpa();
 if(!on||document.hidden||!v.videoWidth||Date.now()-medido<2000)return;
 x.drawImage(v,0,0,96,54);const a=ADAPTA(x.getImageData(0,0,96,54).data,.6),c=1+2*a.lo/(a.hi-a.lo),b=1/((a.hi-a.lo)*c)*(1+(1-a.g)*.5);
 v.style.filter=`brightness(${b.toFixed(3)}) contrast(${c.toFixed(3)}) saturate(${a.sat.toFixed(3)})`;alvo=v;medido=Date.now()}
bt.onclick=e=>{e.stopPropagation();on=!on;try{localStorage.setItem('rs_nitido',on?'1':'0')}catch(x){}limpa();passo();toast(on?'Imagem nítida ligada só para você':'Imagem nítida desligada')};
setInterval(()=>{try{passo()}catch(e){on=false;limpa()}},1000);
})();
