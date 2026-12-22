/* @@JS_NITIDO — quem assiste tira o véu cinza do vídeo recebido, no próprio aparelho (quem transmite não gasta nada) */
(()=>{
let on=false;try{on=localStorage.getItem('rs_nitido')=='1'}catch(e){}
document.head.insertAdjacentHTML('beforeend',`<style>.stage25{position:relative}#nit-cv{position:absolute;pointer-events:none}
#nit-bt{position:absolute;right:10px;top:10px;z-index:5;border:1px solid #fff3;border-radius:99px;padding:8px 14px;background:#111d;color:#fff;font:700 13px inherit;cursor:pointer}#nit-bt[aria-pressed=true]{background:#1f6bff}</style>`);
const cv=document.createElement('canvas');cv.id='nit-cv';
const bt=document.createElement('button');bt.id='nit-bt';bt.type='button';bt.textContent='Imagem nítida';
let gl,U,perdido=false,cur,lento=0,n=0,ultimo=-1;
const am=document.createElement('canvas');am.width=96;am.height=54;const x=am.getContext('2d',{willReadFrequently:true});
function iniciar(){if(gl)return true;if(perdido)return false;gl=cv.getContext('webgl',{alpha:false,antialias:false});if(!gl)return false;
 const P=gl.createProgram();[[gl.VERTEX_SHADER,'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}'],
 [gl.FRAGMENT_SHADER,`precision mediump float;varying vec2 v;uniform sampler2D a;uniform vec2 px;uniform float lo,hi,sat,f;
 vec3 t(float i,float j){return texture2D(a,v+vec2(i,j)*px).rgb;}
 void main(){vec3 c=t(0.,0.),m=(t(1.,0.)+t(-1.,0.)+t(0.,1.)+t(0.,-1.))*.25,w=(t(8.,8.)+t(-8.,8.)+t(8.,-8.)+t(-8.,-8.))*.25;
 vec3 r=c+(c-m)*.8*smoothstep(.01,.06,length(c-m))+(c-w)*.35*f;
 r=clamp((r-lo)/(hi-lo),0.,1.);r=mix(vec3(dot(r,vec3(.299,.587,.114))),r,sat);gl_FragColor=vec4(r,1.);}`]].forEach(([tp,src])=>{const o=gl.createShader(tp);gl.shaderSource(o,src);gl.compileShader(o);gl.attachShader(P,o)});
 gl.linkProgram(P);if(!gl.getProgramParameter(P,gl.LINK_STATUS)){gl=null;return false}gl.useProgram(P);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
 gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(q=>gl.texParameteri(gl.TEXTURE_2D,q,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
 U=k=>gl.getUniformLocation(P,k);return true}
/* mede o quanto a imagem está lavada: imagem boa quase não muda, imagem cinzenta recebe mais correção */
function medir(v){x.drawImage(v,0,0,96,54);const d=x.getImageData(0,0,96,54).data,ys=[];let s=0;for(let i=0;i<d.length;i+=4){ys.push((.299*d[i]+.587*d[i+1]+.114*d[i+2])/255);s+=(Math.max(d[i],d[i+1],d[i+2])-Math.min(d[i],d[i+1],d[i+2]))/255}
 ys.sort((a,b)=>a-b);const lo=Math.min(.28,ys[Math.floor(ys.length*.02)]*.92),hi=Math.max(.68,Math.min(1,ys[Math.floor(ys.length*.98)]*1.02)),sm=s/ys.length,f=Math.min(1,(lo+1-hi)*3);
 const alvo={lo,hi,f,sat:sm<.04?1:1+Math.max(0,.25-sm)*.6+f*.08};if(!cur)cur=alvo;else for(const k in cur)cur[k]+=(alvo[k]-cur[k])*.3}
function parar(){cv.remove();cur=null;ultimo=-1}
function quadro(){const st=document.querySelector('#call .stage25'),v=st&&st.querySelector('video');
 const pode=!!(v&&st.classList.contains('vid')&&st.dataset.k!='me');
 if(!pode){bt.remove();parar();return}
 if(bt.parentNode!==st)st.append(bt);bt.setAttribute('aria-pressed',on);
 if(!on||document.hidden||!v.videoWidth){parar();return}
 if(v.currentTime===ultimo)return;ultimo=v.currentTime;
 if(!iniciar()){desligar('Este aparelho não consegue melhorar a imagem');return}
 const t0=performance.now(),k=Math.min(1,1280/v.videoWidth),W=Math.round(v.videoWidth*k),H=Math.round(v.videoHeight*k);
 if(cv.width!=W||cv.height!=H){cv.width=W;cv.height=H}
 if(n++%20==0||!cur)medir(v);
 gl.viewport(0,0,W,H);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,v);
 gl.uniform2f(U('px'),1/v.videoWidth,1/v.videoHeight);for(const q in cur)gl.uniform1f(U(q),cur[q]);gl.drawArrays(gl.TRIANGLES,0,3);
 const cs=getComputedStyle(v);Object.assign(cv.style,{left:v.offsetLeft+'px',top:v.offsetTop+'px',width:v.offsetWidth+'px',height:v.offsetHeight+'px',objectFit:cs.objectFit,objectPosition:cs.objectPosition,transform:cs.transform,borderRadius:cs.borderRadius});
 if(cv.previousSibling!==v)v.after(cv);
 lento=performance.now()-t0>30?lento+1:Math.max(0,lento-1);if(lento>40){lento=0;desligar('Imagem nítida desligada: este aparelho ficou lento')}}
function desligar(msg){on=false;parar();toast(msg)}
cv.addEventListener('webglcontextlost',()=>{perdido=true;gl=null;parar()});
bt.onclick=e=>{e.stopPropagation();on=!on;lento=0;try{localStorage.setItem('rs_nitido',on?'1':'0')}catch(x){}quadro();toast(on?'Imagem nítida ligada só para você':'Imagem nítida desligada')};
setInterval(()=>{try{quadro()}catch(e){on=false;parar()}},40);
})();
