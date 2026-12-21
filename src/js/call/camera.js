/* @@JS_CAM — câmera na call: trocar frontal/traseira, escolher câmera, qualidade, espelho, lanterna e zoom. Troca sem derrubar a call (replaceTrack). */
(()=>{
const md=navigator.mediaDevices;if(!md||!md.getUserMedia)return;
const g0=md.getUserMedia.bind(md);
const LG=(k,d)=>{try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},LS_=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const C=Object.assign({facing:'user',id:null,h:720,mir:true,set:false},LG('rs_cam',{})),save=()=>LS_('rs_cam',C);
const DIM={360:[640,360],720:[1280,720],1080:[1920,1080]};
const vc=()=>{const[w,h]=DIM[C.h]||DIM[720];return{width:{ideal:w},height:{ideal:h},frameRate:{ideal:30},...(C.id?{deviceId:{exact:C.id}}:{facingMode:{ideal:C.facing}})}};
/* a câmera que o usuário escolheu da última vez já abre certa na próxima call */
md.getUserMedia=c=>{let c2=c;try{if(C.set&&c&&c.video&&!c.audio&&typeof c.video=='object'&&!c.video.deviceId&&!c.video.facingMode)c2={...c,video:{...c.video,...vc()}}}catch(e){}
 return g0(c2).catch(e=>{if(c2!==c&&/Overconstrained|NotFound/.test(e.name)){C.id=null;save();return g0(c)}throw e})};
document.head.insertAdjacentHTML('beforeend','<style>body.cam-mir #cg .ct[data-k="me"] video,body.cam-mir .stage25.me video{transform:scaleX(-1)}#camo{position:fixed;right:12px;bottom:calc(120px + env(safe-area-inset-bottom,0px));z-index:64;padding:9px 13px;display:flex;gap:6px;align-items:center}#pxr{left:auto!important;right:12px;top:auto!important;bottom:calc(172px + env(safe-area-inset-bottom,0px))}</style>');
const mirror=()=>{const on=!!(VID.cam&&C.mir&&!C.id&&C.facing=='user'||VID.cam&&C.mir&&C.id&&!/back|rear|traseira|environment/i.test(label()));document.body.classList.toggle('cam-mir',on)};
const track=()=>VID.cam&&VID.cam.getVideoTracks()[0],label=()=>{const t=track();return t?t.label||'':''};
const refresh=s=>document.querySelectorAll('video').forEach(v=>{if(v.srcObject===s){v.srcObject=null;v.srcObject=s;try{v.play().catch(()=>{})}catch(e){}}});
async function trocar(extra){
 const s=VID.cam;if(!s)return;const old=track(),prev={...C};Object.assign(C,extra);
 const por=async()=>{const ns=await g0({video:vc()}),nt=ns.getVideoTracks()[0];
  Object.values(PC).forEach(pc=>pc.getSenders().forEach(se=>{if(se.track===old)se.replaceTrack(nt).catch(()=>{})}));
  if(old)s.removeTrack(old);s.addTrack(nt);try{nt.contentHint='motion'}catch(e){}nt.onended=()=>stopVid('cam');return nt};
 try{if(old)old.stop();await por();C.set=true;save();mirror();refresh(s);try{callUi()}catch(e){}return 1}
 catch(e){Object.assign(C,prev);try{await por();mirror();refresh(s)}catch(x){try{stopVid('cam')}catch(y){}}toast('Não consegui trocar a câmera');return 0}}
const btn=document.createElement('button');btn.id='camo';btn.className='btn';btn.type='button';btn.hidden=true;btn.innerHTML=ic('video',18)+'<span>Câmera</span>';document.body.append(btn);
setInterval(()=>{try{btn.hidden=!(INCALL&&VID.cam);mirror()}catch(e){}},700);
btn.onclick=async()=>{
 const w=document.createElement('div');w.id='camp';w.style.cssText='display:flex;flex-direction:column;gap:10px';
 const row=(t)=>{const h=document.createElement('small');h.className='mu';h.textContent=t;w.append(h);const d=document.createElement('div');d.className='opts';d.style.cssText='display:flex;flex-wrap:wrap;gap:8px';w.append(d);return d};
 const b=(d,t,fn,on)=>{const x=document.createElement('button');x.className='btn'+(on?' pr':'');x.type='button';x.textContent=t;x.onclick=fn;d.append(x);return x};
 let devs=[];try{devs=(await md.enumerateDevices()).filter(d=>d.kind=='videoinput')}catch(e){}
 const tr=track(),st=tr&&tr.getSettings?tr.getSettings():{},cap=tr&&tr.getCapabilities?tr.getCapabilities():{};
 const fechar=()=>{const s=document.getElementById('sheet');if(s)s.hidden=true};
 const a=row('Câmera');
 if(devs.length>1||/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent))b(a,'🔄 Virar câmera (frontal/traseira)',async()=>{const f=(st.facingMode=='environment'||/back|rear|traseira|environment/i.test(label()))?'user':'environment';await trocar({facing:f,id:null});fechar()});
 devs.forEach((d,i)=>b(a,d.label||('Câmera '+(i+1)),async()=>{await trocar({id:d.deviceId});fechar()},st.deviceId&&st.deviceId==d.deviceId));
 const q=row('Qualidade');[360,720,1080].forEach(h=>b(q,h+'p',async()=>{await trocar({h});fechar()},C.h==h));
 const o=row('Imagem');
 const mi=b(o,C.mir?'Espelhar minha imagem: ligado':'Espelhar minha imagem: desligado',()=>{C.mir=!C.mir;save();mirror();mi.textContent=C.mir?'Espelhar minha imagem: ligado':'Espelhar minha imagem: desligado';mi.classList.toggle('pr',C.mir)},C.mir);
 if(cap.torch){let on=0;const t=b(o,'🔦 Lanterna',async()=>{on=!on;try{await tr.applyConstraints({advanced:[{torch:on}]});t.classList.toggle('pr',on)}catch(e){on=!on;toast('Esta câmera não tem lanterna')}})}
 if(cap.zoom&&cap.zoom.max>cap.zoom.min){const z=document.createElement('label');z.className='fl';z.innerHTML='<small class="mu">Zoom</small>';const r=document.createElement('input');r.type='range';r.min=cap.zoom.min;r.max=cap.zoom.max;r.step=cap.zoom.step||.1;r.value=st.zoom||cap.zoom.min;r.oninput=()=>{try{tr.applyConstraints({advanced:[{zoom:+r.value}]})}catch(e){}};z.append(r);w.append(z)}
 const x=row('');b(x,'Desligar câmera',()=>{try{stopVid('cam')}catch(e){}fechar()});
 sheet('Câmera',w)};
})();
