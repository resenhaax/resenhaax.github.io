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
let H=null;const track=()=>H?H.raw:VID.cam&&VID.cam.getVideoTracks()[0],label=()=>{const t=track();return t?t.label||'':''};
const refresh=s=>document.querySelectorAll('video').forEach(v=>{if(v.srcObject===s){v.srcObject=null;v.srcObject=s;try{v.play().catch(()=>{})}catch(e){}}});
async function trocar(extra){
 const s=VID.cam;if(!s)return;
 if(Object.keys(extra).join()=='h'){const[W,Y]=DIM[extra.h];hdOff();try{await track().applyConstraints({width:{ideal:W},height:{ideal:Y}});C.h=extra.h;C.set=true;save()}catch(e){toast('Qualidade indisponível nesta câmera')}if(C.hd)hdOn();return 1}hdOff();const old=track(),prev={...C};Object.assign(C,extra);
 const por=async()=>{const ns=await g0({video:vc()}),nt=ns.getVideoTracks()[0];
  Object.values(PC).forEach(pc=>pc.getSenders().forEach(se=>{if(se.track===old)se.replaceTrack(nt).catch(()=>{})}));
  if(old)s.removeTrack(old);s.addTrack(nt);try{nt.contentHint='motion'}catch(e){}nt.onended=()=>stopVid('cam');return nt};
 try{if(old)old.stop();await por();C.set=true;save();mirror();refresh(s);try{callUi()}catch(e){}if(C.hd)hdOn();return 1}
 catch(e){Object.assign(C,prev);try{await por();mirror();refresh(s)}catch(x){try{stopVid('cam')}catch(y){}}toast('Não consegui trocar a câmera');return 0}}
/* Melhorar imagem: processa no próprio aparelho (WebGL), nada sai dele além do vídeo já tratado */
const usar=(s,de,para)=>{Object.values(PC).forEach(pc=>pc.getSenders().forEach(se=>{if(se.track===de)se.replaceTrack(para).catch(()=>{})}));s.removeTrack(de);s.addTrack(para);refresh(s)};
const FS=`precision mediump float;varying vec2 v;uniform sampler2D a,b;uniform vec2 px;uniform vec3 wb;uniform float lo,hi,g,dn,sh,k;
vec3 t(vec2 o){return texture2D(a,v+o*px).rgb;}
void main(){vec3 c=t(vec2(0.));vec3 m=(t(vec2(1.,0.))+t(vec2(-1.,0.))+t(vec2(0.,1.))+t(vec2(0.,-1.)))*.25;
vec3 w=(t(vec2(6.,6.))+t(vec2(-6.,6.))+t(vec2(6.,-6.))+t(vec2(-6.,-6.)))*.25;
float e=length(c-m);vec3 r=mix(c,m,dn*(1.-smoothstep(.02,.09,e)));
r+=(c-m)*sh*smoothstep(.008,.05,e)+(c-w)*.22;
r=clamp((r*wb-lo)/(hi-lo),0.,1.);r=pow(r,vec3(g));
r=clamp(mix(vec3(dot(r,vec3(.299,.587,.114))),r,1.14),0.,1.);
vec3 p=texture2D(b,v).rgb;r=mix(r,p,k*dn*(1.-smoothstep(.03,.1,distance(r,p))));gl_FragColor=vec4(r,1.);}`;
async function hdOn(){const s=VID.cam;if(!s||H)return;const raw=s.getVideoTracks()[0],h=H={s,raw,on:1};
 try{const v=document.createElement('video');v.muted=true;v.playsInline=true;v.srcObject=new MediaStream([raw]);await v.play();if(H!==h)return;
  const cv=document.createElement('canvas'),W=cv.width=v.videoWidth,Y=cv.height=v.videoHeight,gl=cv.getContext('webgl',{alpha:false,antialias:false});if(!gl||!cv.captureStream)throw Error('sem WebGL');
  const P=gl.createProgram();[[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'],[gl.FRAGMENT_SHADER,FS]].forEach(([t,src])=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);gl.attachShader(P,o)});
  gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS))throw Error('shader');gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
  const U_=n=>gl.getUniformLocation(P,n),tex=i=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(q=>gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,null);return t};
  tex(0);tex(1);gl.uniform1i(U_('a'),0);gl.uniform1i(U_('b'),1);gl.uniform2f(U_('px'),1/W,1/Y);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  const sm=document.createElement('canvas');sm.width=64;sm.height=36;const x=sm.getContext('2d',{willReadFrequently:true});
  let n=0,lento=0,last=-1,cur={lo:0,hi:1,g:1,dn:.15,sh:.7,r:1,g2:1,b:1},alvo={...cur};
  const medir=()=>{x.drawImage(v,0,0,64,36);const d=x.getImageData(0,0,64,36).data,ys=[];let r=0,g=0,b=0;for(let i=0;i<d.length;i+=4){r+=d[i];g+=d[i+1];b+=d[i+2];ys.push((.299*d[i]+.587*d[i+1]+.114*d[i+2])/255)}
   ys.sort((p,q)=>p-q);const q=ys.length*255;r/=q;g/=q;b/=q;const lim=(a,i,f)=>Math.min(f,Math.max(i,a));
   const L=Math.max(.02,.299*r+.587*g+.114*b),lo=lim(ys[Math.floor(ys.length*.02)]*.92,0,.24),hi=lim(ys[Math.floor(ys.length*.98)]*1.02,.68,1),med=lim((L-lo)/(hi-lo),.05,.9),dn=lim((.45-L)*1.5,.12,.6),wb=c=>lim(1+(L/Math.max(c,.02)-1)*.55,.86,1.16);
   alvo={lo,hi,g:lim(Math.log(.5)/Math.log(med),.65,1.15),dn,sh:1.1-dn,r:wb(r),g2:wb(g),b:wb(b)};if(!n)Object.assign(cur,alvo)};
  const passo=()=>{if(v.currentTime===last)return;last=v.currentTime;const t0=performance.now();if(document.body.classList.contains('q-leve')){if(h.out&&s.getTracks().includes(h.out)){h.pausa=1;usar(s,h.out,raw)}return}if(h.pausa){h.pausa=0;usar(s,raw,h.out)}if(n%15==0)medir();for(const q in cur)cur[q]+=(alvo[q]-cur[q])*.08;
   gl.viewport(0,0,W,Y);gl.activeTexture(gl.TEXTURE0);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,v);
   gl.uniform1f(U_('lo'),cur.lo);gl.uniform1f(U_('hi'),cur.hi);gl.uniform1f(U_('g'),cur.g);gl.uniform1f(U_('dn'),cur.dn);gl.uniform1f(U_('sh'),cur.sh);gl.uniform3f(U_('wb'),cur.r,cur.g2,cur.b);gl.uniform1f(U_('k'),n?1:0);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.activeTexture(gl.TEXTURE1);gl.copyTexImage2D(gl.TEXTURE_2D,0,gl.RGB,0,0,W,Y,0);n++;
   lento=performance.now()-t0>28?lento+1:Math.max(0,lento-1);if(lento>45){C.hd=false;save();hdOff();toast('Melhoria desligada: este aparelho ficou lento');desenhar()}};
  passo();const out=cv.captureStream(30).getVideoTracks()[0];try{out.contentHint='motion'}catch(e){}
  Object.assign(h,{v,out,gl,t:setInterval(passo,33)});if(!document.hidden)usar(s,raw,out)}
 catch(e){if(H===h)H=null;C.hd=false;save();toast('Este aparelho não consegue melhorar a imagem')}}
function hdOff(){const h=H;if(!h)return;H=null;clearInterval(h.t);if(h.out){if(h.s.getTracks().includes(h.out))usar(h.s,h.out,h.raw);h.out.stop();h.gl.getExtension('WEBGL_lose_context')?.loseContext();h.v.srcObject=null}}
/* aba escondida: o navegador freia o processamento, então manda a câmera pura */
document.addEventListener('visibilitychange',()=>{const h=H;if(h&&h.out)document.hidden?usar(h.s,h.out,h.raw):usar(h.s,h.raw,h.out)});
/* barra de ícones */
const I={girar:'M4 8h3l2-3h6l2 3h3v11H4zM9 13a3 3 0 0 1 5-2m1 2a3 3 0 0 1-5 2M14 9v2h-2M10 17v-2h2',lista:'M3 7h12v10H3zM15 11l6-3v8l-6-3',mir:'M12 3v18M9 7l-6 10h6zM15 7l6 10h-6z',hd:'M11 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2zM19 16v5M16.5 18.5h5',luz:'M13 2L4 14h7l-1 8 9-12h-7z',zoom:'M10 4a6 6 0 1 0 0 12 6 6 0 0 0 0-12M15 15l5 5M7 10h6M10 7v6',off:'M3 3l18 18M3 7h9M15 11l6-3v8M15 14v3H3V7'};
const bar=document.createElement('div');bar.id='camb';bar.hidden=true;document.body.append(bar);let devs=[],luz=false,zoom=false;
const b=(nome,icone,fn,on)=>{const x=document.createElement('button');x.type='button';x.title=nome;x.setAttribute('aria-label',nome);if(on!=null)x.setAttribute('aria-pressed',!!on);
 x.innerHTML=(I[icone]?`<svg viewBox="0 0 24 24"><path d="${I[icone]}"/></svg>`:icone)+`<span>${({girar:'Girar',lista:'Trocar',mir:'Espelhar',hd:'Melhorar',luz:'Lanterna',zoom:'Zoom'})[icone]||'Qualidade'}</span>`;x.onclick=fn;bar.append(x)};
const achar=()=>md.enumerateDevices().then(l=>{devs=l.filter(d=>d.kind=='videoinput')}).catch(()=>{});md.addEventListener&&md.addEventListener('devicechange',()=>achar().then(desenhar));
function desenhar(){
 const tr=track();if(!tr)return;const st=tr.getSettings?tr.getSettings():{},cap=tr.getCapabilities?tr.getCapabilities():{},cel=/Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);bar.textContent='';
 const depois=async p=>{await p;luz=false;desenhar()},prox=()=>devs[(devs.findIndex(d=>d.deviceId==st.deviceId)+1)%devs.length];
 if(cel)b('Girar câmera','girar',()=>depois(trocar({facing:st.facingMode=='environment'||/back|rear|traseira|environment/i.test(label())?'user':'environment',id:null})));
 else if(devs.length>1)b('Trocar de câmera','lista',()=>depois(trocar({id:prox().deviceId})));
 b('Qualidade: '+C.h+'p (toque para mudar)',`<b>${C.h}p</b>`,()=>depois(trocar({h:C.h==360?720:C.h==720?1080:360})));
 b('Espelhar minha imagem','mir',()=>{C.mir=!C.mir;save();mirror();desenhar()},C.mir);
 b('Melhorar imagem','hd',async()=>{C.hd=!C.hd;save();if(C.hd){await hdOn();if(C.hd)toast('Imagem melhorada neste aparelho')}else hdOff();desenhar()},!!C.hd);
 if(cap.torch)b('Lanterna','luz',async()=>{try{await tr.applyConstraints({advanced:[{torch:!luz}]});luz=!luz;desenhar()}catch(e){toast('Lanterna indisponível')}},luz);
 if(cap.zoom&&cap.zoom.max>cap.zoom.min){b('Zoom','zoom',()=>{zoom=!zoom;desenhar()},zoom);if(zoom){const r=document.createElement('input');r.type='range';r.setAttribute('aria-label','Nível de zoom');r.min=cap.zoom.min;r.max=cap.zoom.max;r.step=cap.zoom.step||.1;r.value=st.zoom||cap.zoom.min;r.oninput=()=>tr.applyConstraints({advanced:[{zoom:+r.value}]}).catch(()=>{});bar.append(r)}}
}

const P_={cam:'M3 7h12v10H3zM15 11l6-3v8l-6-3',scr:'M3 5h18v12H3zM8 21h8M12 17v4'};
function estado(){for(const[id,k]of[['cam','cam'],['scr','screen']]){const x=document.getElementById(id);if(!x)continue;const on=!!(VID[k]||(id=='scr'&&VID.scr));if(x._on===on)continue;x._on=on;x.setAttribute('aria-pressed',on);
 x.innerHTML=`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${P_[id]}${!on&&id=='cam'?'M3 3l18 18':''}"/></svg>`;x.title=id=='cam'?(on?'Desligar câmera':'Ligar câmera'):(on?'Parar de compartilhar':'Compartilhar tela');x.setAttribute('aria-label',x.title)}}
setInterval(()=>{try{if(H&&(VID.cam!==H.s||(H.out&&H.out.readyState=='ended'))){H.raw.stop();hdOff()}
 const ver=!!(INCALL&&VID.cam);if(ver&&bar.hidden){bar.hidden=false;desenhar();achar().then(desenhar);if(C.hd)hdOn()}else if(!ver)bar.hidden=true;mirror();estado()}catch(e){}},250);
document.head.insertAdjacentHTML('beforeend','<style>#camb{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(120px + env(safe-area-inset-bottom,0px));z-index:64;display:flex;flex-wrap:wrap;justify-content:center;gap:6px;width:max-content;max-width:calc(100vw - 16px);padding:6px;border-radius:18px;background:#2a2a2e;border:1px solid #47474e;box-shadow:0 12px 32px #000a}#camb[hidden]{display:none}#camb button{width:66px;height:56px;gap:3px;align-content:center;border:0;border-radius:12px;background:#fff1;color:#fff;display:grid;place-items:center;cursor:pointer;font:600 12px inherit}#camb button[aria-pressed=true]{background:#1f6bff}#camb svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}#camb span{font-size:10px;font-weight:600;line-height:1}#camb input{width:100%}</style>');
})();
