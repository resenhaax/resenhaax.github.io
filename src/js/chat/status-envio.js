/* @@JS_STATUS — mostra se a minha mensagem saiu: enviando, enviada ou falhou (toque para reenviar). */
(()=>{
const K='mc_env',ST=new Map(Object.entries(Guarda.ler(K,{})));
/* ficou "enviando" quando o app fechou: não há confirmação, então aparece como falhou */
ST.forEach((v,id)=>{if(v=='indo')ST.set(id,'erro')});
const gravar=()=>Guarda.gravar(K,JSON.stringify(Object.fromEntries([...ST].slice(-100))));
function pinta(d,id){const v=ST.get(id),ft=d&&d.querySelector('.ft');if(!ft||!v)return;let b=ft.querySelector('.st');
 if(!b){b=document.createElement('button');b.type='button';b.className='st';b.style.cssText='border:0;background:none;padding:0;font:inherit;font-size:11px;margin-left:6px';ft.append(b)}
 b.textContent=v=='ok'?'✓ enviada':v=='indo'?'🕓 enviando':'⚠ não enviada · tocar para reenviar';b.style.color=v=='erro'?'#ff6b6b':'inherit';b.style.opacity=v=='erro'?1:.6;
 b.onclick=e=>{e.stopPropagation();const m=S.m.find(x=>x.id==id);if(v=='erro'&&m){RM&&RM.emit('m',m);entrega(m)}}}
function marca(id,v){if(ST.get(id)=='ok')return;ST.set(id,v);gravar();const d=document.querySelector(`#list .row[data-id="${id}"]`);d&&pinta(d,id)}
window.entrega=m=>{if(!DB)return;const dado={...m,v:(window.V10&&V10.ver)||0};marca(m.id,'indo');
 /* sem internet o banco não responde nem recusa: depois de 12 s avisa; se confirmar mais tarde, vira "enviada" */
 const t=setTimeout(()=>marca(m.id,'erro'),12000);
 DB.collection('chat').doc(m.id).set(dado).then(()=>{clearTimeout(t);marca(m.id,'ok')},()=>{clearTimeout(t);marca(m.id,'erro')})};
const antes=el;el=(m,p)=>{const d=antes(m,p);pinta(d,m.id);return d};
try{S.p&&draw()}catch(e){}
})();
