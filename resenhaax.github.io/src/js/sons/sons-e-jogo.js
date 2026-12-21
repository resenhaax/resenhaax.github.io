
(()=>{
/* ---- sons (myinstants) ---- */
const RE=/^🔊 (.{1,80}) (https:\/\/www\.myinstants\.com\/media\/sounds\/[^\s"'<>]+)$/;
let au;const play=u=>{au&&au.pause();au=new Audio(u);au.play().catch(()=>{})};
window.somMsg=x=>{const m=RE.exec(x||'');return m&&`<button class="snd" data-snd="${esc(m[2])}">🔊 ${esc(m[1])}</button>`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-snd]');b&&play(b.dataset.snd)});
/* sons do app: gerados no aparelho, funcionam sem internet. [nome, onda, notas(Hz), duração] */
const FX=[['Moeda','square',[988,1319],.09],['Vitória','triangle',[523,659,784,1047],.13],['Derrota','sawtooth',[392,330,262,196],.2],['Buzina','sawtooth',[233,233,233],.22],['Laser','square',[1600,900,500,200],.05],['Susto','square',[200,900,200,900],.08],['Ding','sine',[1568],.5],['Boom','sine',[140,90,55,35],.14]];
let ac;window.fxPlay=i=>{const f=FX[i];if(!f)return;ac=ac||new AudioContext();ac.resume();f[2].forEach((hz,k)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+k*f[3];o.type=f[1];o.frequency.value=hz;g.gain.setValueAtTime(f[1]=='sine'?.5:.12,t);g.gain.exponentialRampToValueAtTime(.001,t+f[3]);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+f[3])})};
let envio=0;
function sala(dados,tocar){if(!RM||!RM.emit)return toast('Sem conexão com a sala');if(Date.now()-envio<3000)return toast('Espera um pouco');envio=Date.now();tocar();RM.emit('meme',dados);toast('Som enviado para a sala')}
const off=()=>{try{return localStorage.getItem('mc_memeoff')=='1'}catch(e){return false}};
/* myinstants: API própria/pública e, se falhar, o catálogo do repositório */
let cat;const catalogo=()=>cat||(cat=fetch('sons.json').then(r=>r.json()).then(j=>j.s.map(x=>({title:x[0],mp3:'https://www.myinstants.com'+x[1]}))).catch(()=>{cat=0;return[]}));
const limpa=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function painel(g){
 g.classList.add('sons');g.innerHTML='<input type="search" placeholder="Buscar som"><div class="l"></div><small></small><button class="rx"></button>';
 const i=g.querySelector('input'),l=g.querySelector('.l'),st=g.querySelector('small'),rx=g.querySelector('.rx');let n=0;
 const rotulo=()=>rx.textContent='Ouvir sons da sala: '+(off()?'não':'sim');rotulo();
 rx.onclick=()=>{try{localStorage.setItem('mc_memeoff',off()?'0':'1')}catch(e){}rotulo()};
 const item=(nome,tocar,enviar)=>{const d=document.createElement('div'),a=document.createElement('button'),b=document.createElement('button');a.textContent='▶ '+nome;a.onclick=tocar;b.textContent='📢';b.title='Tocar para a sala';b.onclick=enviar;d.append(a,b);l.append(d)};
 async function lista(){
  const v=++n,q=limpa(i.value.trim());l.textContent='';st.textContent='Carregando sons online…';
  FX.forEach((f,k)=>{if(limpa(f[0]).includes(q))item(f[0],()=>fxPlay(k),()=>sala({t:f[0],b:k},()=>fxPlay(k)))});
  let r=[];try{r=(await window.memeApi(q?'/search?q='+encodeURIComponent(q):'/trending?q=br')).data}catch(e){}
  if(!r.length)r=(await catalogo()).filter(s=>limpa(s.title).includes(q));
  if(v!=n)return;r=r.filter(s=>/^https:\/\/(www\.)?myinstants\.com\/media\/sounds\//.test(s.mp3)).slice(0,60);
  r.forEach(s=>{const t=String(s.title||'Som').slice(0,60);item(t,()=>play(s.mp3),()=>sala({t,u:s.mp3},()=>play(s.mp3)))});
  st.textContent=r.length?'':'Sons online indisponíveis agora. Os do app funcionam sempre.'}
 let t;i.oninput=()=>{clearTimeout(t);t=setTimeout(lista,350)};i.onkeydown=e=>e.stopPropagation();lista()}
window.somTab=(tb,g)=>{const sw=document.createElement('div'),s=document.createElement('div');sw.className='esw';s.hidden=true;
 ['😀 Emojis','🔊 Sons'].forEach((n,k)=>{const b=document.createElement('button');b.textContent=n;if(!k)b.className='on';b.onclick=()=>{[...sw.children].forEach((x,j)=>x.classList.toggle('on',j==k));tb.hidden=g.hidden=k==1;s.hidden=k==0;if(k&&!s.firstChild)painel(s)};sw.append(b)});
 tb.before(sw);g.after(s)};
/* toca na call o som que alguém acabou de mandar */
const add0=add;add=m=>{const novo=!S.m.some(x=>x.id==m.id);add0(m);const r=RE.exec(m.x||'');if(novo&&r&&INCALL&&m.u!=S.p.user&&Date.now()-m.t<8000)play(r[2])};

/* ---- pong: o menor id simula, o outro só manda a raquete ---- */
const DC={},W=160,H=100,PH=22;
window.pongDC=(pc,pid)=>{try{const c=pc.createDataChannel('pong',{negotiated:true,id:77,ordered:false,maxRetransmits:0});DC[pid]=c;
 c.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch(x){return}if(d.s){if(pid==ids[0]){G=d.s;visto=performance.now()}}else if(pid==ids[1])rem=+d.p||0}}catch(e){console.warn('pong',e)}};
const novo=()=>({x:W/2,y:H/2,vx:Math.random()<.5?-60:60,vy:Math.random()*60-30,a:H/2,b:H/2,p:[0,0]});
let G=novo(),ids=[],nomes=['',''],meu=H/2,rem=H/2,visto=0,ult=0,env=0,tecla=0,cv,st;
const lim=y=>Math.max(PH/2,Math.min(H-PH/2,y));
function quem(){const eu=myPeer()||'eu',ps=parts(),on=ps.filter(p=>p.pid&&DC[p.pid]?.readyState=='open');
 const n=[eu,...on.map(p=>p.pid)].sort().slice(0,2);if(n.join()!=ids.join()){ids=n;G=novo();visto=performance.now()}
 nomes=ids.map(i=>i==eu?'Você':'@'+(on.find(p=>p.pid==i)?.u||'?'));if(!ids[1])nomes[1]='Bot'}
function passo(t){
 const dt=Math.min(.04,(t-ult)/1000);ult=t;const eu=myPeer()||'eu',lado=ids.indexOf(eu);
 meu=lim(meu+tecla*90*dt);
 const caiu=lado==1&&t-visto>2500,host=lado==0||caiu,bot=!ids[1]||caiu;
 if(host){G.a=caiu?lim(G.a+Math.max(-55*dt,Math.min(55*dt,G.y-G.a))):meu;
  G.b=caiu?meu:bot?lim(G.b+Math.max(-55*dt,Math.min(55*dt,G.y-G.b))):lim(rem);
  G.x+=G.vx*dt;G.y+=G.vy*dt;if(G.y<2||G.y>H-2){G.vy*=-1;G.y=Math.max(2,Math.min(H-2,G.y))}
  for(const [x,py,dir] of [[7,G.a,1],[W-7,G.b,-1]])if(G.vx*dir<0&&Math.abs(G.x-x)<3&&Math.abs(G.y-py)<PH/2+2){G.vx=dir*Math.min(140,Math.abs(G.vx)*1.06);G.vy=(G.y-py)*5}
  if(G.x<0||G.x>W){const p=G.p;p[G.x<0?1:0]++;G=novo();G.p=p}}
 if(t-env>33){env=t;if(lado==0){const m=JSON.stringify({s:G});Object.values(DC).forEach(c=>c.readyState=='open'&&c.send(m))}else if(lado==1){const c=DC[ids[0]];c?.readyState=='open'&&c.send(JSON.stringify({p:meu}))}}
 return lado}
function desenha(lado){
 const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),w=r.width*d|0,h=r.height*d|0;if(!w||!h)return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}
 const c=cv.getContext('2d'),k=Math.min(w/W,h/(H+14));c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h);c.setTransform(k,0,0,k,(w-W*k)/2,(h-(H+14)*k)/2);
 c.fillStyle='#ececec';c.textAlign='center';c.font='6px system-ui';c.fillText(`${nomes[0]}  ${G.p[0]} × ${G.p[1]}  ${nomes[1]}`,W/2,8,W);
 c.translate(0,14);c.strokeStyle='#333338';c.strokeRect(0,0,W,H);c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,H);c.stroke();
 const a=lado==0?meu:G.a,b=lado==1?meu:G.b;c.fillStyle='#1f6bff';c.fillRect(3,a-PH/2,3,PH);c.fillRect(W-6,b-PH/2,3,PH);c.fillStyle='#fff';c.beginPath();c.arc(G.x,G.y,2.2,0,7);c.fill();
 cv.dataset.k=k;cv.dataset.o=((h-(H+14)*k)/2+14*k)/d}
let rodando=0;
function loop(t){if(!rodando)return;const l=passo(t);desenha(l);requestAnimationFrame(loop)}
function monta(){const n=document.createElement('canvas');n.className='pg';const mira=e=>{const k=cv.dataset.k/Math.min(2,devicePixelRatio||1);meu=lim((e.clientY-cv.getBoundingClientRect().top-cv.dataset.o)/k)};
 n.onpointerdown=n.onpointermove=mira;
 const bt=document.createElement('button'),pn=document.createElement('div');bt.id='sbt';bt.textContent='🔊 Sons';pn.id='sbp';pn.hidden=true;const g=document.createElement('div');g.style.height='100%';pn.append(g);
 bt.onclick=()=>{pn.hidden=!pn.hidden;if(!pn.hidden)painel(g)};st.append(n,pn,bt);cv=n}
addEventListener('keydown',e=>{if(rodando&&!e.target.closest('input,textarea,[contenteditable]')&&/^Arrow(Up|Down)$/.test(e.key)){e.preventDefault();tecla=e.key=='ArrowUp'?-1:1}});
addEventListener('keyup',e=>{if(/^Arrow/.test(e.key))tecla=0});
setInterval(()=>{st=document.querySelector('#call .stage25');if(!st)return;
 const on=!!INCALL&&!st.classList.contains('vid')&&!st.classList.contains('game');
 if(on&&!st.querySelector('.pg'))monta();st.classList.toggle('pong',on);
 document.querySelector('#cg')?.classList.toggle('so',on&&parts().length<2);
 if(on){cv=st.querySelector('.pg');quem()}
 const run=on&&!document.querySelector('#call').hidden;
 if(run&&!rodando){rodando=1;ult=performance.now();visto=ult;requestAnimationFrame(loop)}else if(!run)rodando=0},400);
})();

/* atalhos: Esc fecha a janela aberta; M liga/desliga o microfone na call */
addEventListener('keydown',e=>{if(e.target.closest&&e.target.closest('input,textarea,[contenteditable]'))return;
 if(e.key=='Escape'){const c=document.querySelector('#cfg25');if(c)return c.remove();const s=document.querySelector('#sheet');if(s&&!s.hidden)s.hidden=true}
 else if((e.key=='m'||e.key=='M')&&!e.ctrlKey&&!e.metaKey&&!e.repeat){const c=document.querySelector('#call');c&&!c.hidden&&document.querySelector('#mu')?.click()}});
