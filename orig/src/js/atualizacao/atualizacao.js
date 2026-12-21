
(()=>{/* atualização automática: se o servidor tem versão maior, recarrega sozinho */
const mine=1e9;let busy=0,pend=0;
const safe=()=>!INCALL&&!R&&!($('#inp')&&$('#inp').value.trim());
async function check(){if(busy||location.protocol=='file:'||window.ResenhaApp)return;busy=1;try{const r=await fetch(location.origin+location.pathname+'?_='+Date.now(),{cache:'no-store',headers:{Range:'bytes=0-1023'}});if(!r.ok&&r.status!=206)return;const m=/name="app-version" content="(\d+)"/.exec(await r.text());
if(m&&+m[1]>mine){if(safe()){try{save()}catch(e){}location.reload()}else if(!pend){pend=1;toast('Nova versão disponível: atualiza quando você terminar a call ou a mensagem')}}}catch(e){}finally{busy=0}}
setTimeout(check,3000);setInterval(()=>{if(!document.hidden)check()},180000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});addEventListener('online',check)})();
