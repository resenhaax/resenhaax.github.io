// Quem chamou (host) guarda o estado; o outro só envia cliques. Tudo pelo canal direto entre os dois.
function iniciarJogos(canal,host,eu,outro){
const nick=host?[eu.u,outro.u]:[outro.u,eu.u],idx=host?0:1,COR=['#e5484d','#3b82f6'];
const NOMES={damas:'⚫ Damas',ludo:'🎲 Ludo',velha:'❌ Jogo da Velha',lig4:'🟡 Lig 4'};
let S={jogo:null,votos:[null,null],seg:0},relogio,aberto=false;
const el=(t,css='',txt='',on)=>{const e=document.createElement(t);e.style.cssText=css;e.textContent=txt;if(on)e.onclick=on;return e};
const area=el('div','width:min(96vw,64vh,520px);margin:auto'),menu=el('div','display:flex;flex-wrap:wrap;gap:8px;justify-content:center');
document.body.append(el('button','',"🎮 Jogos",()=>{aberto=!aberto;pintar()}),menu,area);
const enviar=()=>{canal.send(JSON.stringify(S));pintar()};
const agir=a=>host?acao(0,a):canal.send(JSON.stringify(a));
canal.onmessage=e=>{const m=JSON.parse(e.data);if(host)acao(1,m);else{S=m;pintar()}};

function novo(j){const g={jogo:j,vez:0,venc:null,sel:null};
 if(j=='velha')g.c=Array(9).fill(null);
 if(j=='lig4')g.c=Array(42).fill(null);
 if(j=='damas')g.c=[...Array(64)].map((_,i)=>{const r=i>>3;return (r+i)%2&&(r<3||r>4)?{d:r>4?0:1,k:0}:null});
 if(j=='ludo'){g.p=[[-1,-1,-1,-1],[-1,-1,-1,-1]];g.dado=0;g.ult=0}
 return g}
function votar(q,j){if(!NOMES[j])return;S.votos[q]=j;
 if(!relogio){S.seg=15;relogio=setInterval(()=>{if(--S.seg<=0){clearInterval(relogio);relogio=null;const v=S.votos.filter(Boolean);S={...novo(v[Math.random()*v.length|0]),votos:[null,null],seg:0};aberto=false}enviar()},1000)}
 enviar()}

// damas: captura obrigatória, pedra captura para trás, dama anda longe
function lances(g,i){const p=g.c[i],r=i>>3,c=i&7,anda=[],come=[];
 for(const[dr,dc]of[[-1,-1],[-1,1],[1,-1],[1,1]]){let vitima=null;
  for(let n=1;n<8;n++){const y=r+dr*n,x=c+dc*n;if(y<0||y>7||x<0||x>7)break;const j=y*8+x,a=g.c[j];
   if(a){if(a.d==p.d||vitima!==null)break;vitima=j}
   else if(vitima!==null)come.push({j,v:vitima});
   else if(p.k||n==1&&dr==(p.d?1:-1))anda.push({j});
   if(!p.k&&(n==2||!a&&vitima===null))break}}
 return{anda,come}}
const podeComer=(g,d)=>g.c.some((p,i)=>p&&p.d==d&&lances(g,i).come.length);
const destinos=(g,i)=>{const l=lances(g,i);return podeComer(g,g.vez)?l.come:l.anda};
const temLance=(g,d)=>g.c.some((p,i)=>p&&p.d==d&&(x=>x.anda.length+x.come.length)(lances(g,i)));

const linha=(c,w,h,n)=>c.some((v,i)=>v!==null&&[[1,0],[0,1],[1,1],[-1,1]].some(([dx,dy])=>[...Array(n).keys()].every(k=>{const x=i%w+dx*k,y=(i/w|0)+dy*k;return x>=0&&x<w&&y<h&&c[y*w+x]===v})));
const pode=(g,t)=>{const p=g.p[g.vez][t];return g.dado&&(p<0?g.dado==6:p+g.dado<=56)};
const casa=(d,p)=>(p+d*26)%52;

function acao(q,a){
 if(a.voto)return votar(q,a.voto);
 const g=S;if(!g.jogo||g.venc!==null||g.vez!=q)return;
 if(g.jogo=='velha'){if(g.c[a.i]!==null)return;g.c[a.i]=q;if(linha(g.c,3,3,3))g.venc=q;else if(!g.c.includes(null))g.venc=-1;else g.vez=1-q}
 if(g.jogo=='lig4'){let i=35+a.i%7;while(i>=0&&g.c[i]!==null)i-=7;if(i<0)return;g.c[i]=q;if(linha(g.c,7,6,4))g.venc=q;else if(!g.c.includes(null))g.venc=-1;else g.vez=1-q}
 if(g.jogo=='damas'){const p=g.c[a.i];
  if(p&&p.d==q){if(!g.preso)g.sel=a.i}
  else if(g.sel!==null){const m=destinos(g,g.sel).find(x=>x.j==a.i);if(!m)return;const s=g.c[g.sel];g.c[m.j]=s;g.c[g.sel]=null;
   if(m.v!==undefined){g.c[m.v]=null;if(lances(g,m.j).come.length){g.sel=m.j;g.preso=true;return enviar()}}
   if((m.j>>3)==(q?7:0))s.k=1;g.sel=null;g.preso=false;g.vez=1-q;if(!temLance(g,g.vez))g.venc=q}}
 if(g.jogo=='ludo'){
  if(a.dado){if(g.dado)return;g.dado=g.ult=1+Math.random()*6|0;if(!g.p[q].some((_,t)=>pode(g,t))){g.dado=0;g.vez=1-q}}
  else{const t=a.t;if(!(t>=0&&t<4)||!pode(g,t))return;const p=g.p[q][t]<0?0:g.p[q][t]+g.dado;g.p[q][t]=p;
   if(p<=50){const k=casa(q,p);if(![0,8,13,21,26,34,39,47].includes(k))g.p[1-q]=g.p[1-q].map(o=>o>=0&&o<=50&&casa(1-q,o)==k?-1:o)}
   if(g.p[q].every(o=>o==56))g.venc=q;else if(g.dado!=6)g.vez=1-q;g.dado=0}}
 enviar()}

const grade=(w,h)=>{const d=el('div',`display:grid;grid-template-columns:repeat(${w},1fr);aspect-ratio:${w}/${h};background:#222833;border-radius:8px;overflow:hidden;grid-template-rows:repeat(${h},1fr)`);area.append(d);return d};
const celula=(bg,on)=>el('div',`background:${bg};display:flex;flex-wrap:wrap;align-items:center;justify-content:center;position:relative;min-width:0;min-height:0;overflow:hidden`,'',on);
const peca=(d,txt,t='84%',on)=>el('div',`width:${t};aspect-ratio:1;border-radius:50%;background:${COR[d]};border:2px solid #fff;box-sizing:border-box;display:flex;align-items:center;justify-content:center;font:bold clamp(7px,1.7vw,11px) sans-serif;overflow:hidden;white-space:nowrap;box-shadow:0 2px 4px #0008`,txt,on);
const curto=d=>nick[d].slice(0,6);
const RING=[...'61 62 63 64 65 56 46 36 26 16 06 07 08 18 28 38 48 58 69 6a 6b 6c 6d 6e 7e 8e 8d 8c 8b 8a 89 98 a8 b8 c8 d8 e8 e7 e6 d6 c6 b6 a6 96 85 84 83 82 81 80 70 60'.split(' ')].map(s=>parseInt(s[0],15)*15+parseInt(s[1],15));
const RETA=[[106,107,108,109,110],[118,117,116,115,114]],BASE=[[32,34,62,64],[160,162,190,192]];

function pintar(){
 menu.replaceChildren();area.replaceChildren();
 if(aberto||S.seg){for(const[k,n]of Object.entries(NOMES)){const v=nick.filter((_,i)=>S.votos[i]==k);menu.append(el('button',S.votos[idx]==k?'outline:3px solid #facc15':'',n+(v.length?' · @'+v.join(' @'):''),()=>agir({voto:k})))}
  menu.append(el('div','width:100%',S.seg?`Votação: começa em ${S.seg}s`:'Toque em um jogo para votar'))}
 if(!S.jogo)return;const g=S;
 area.append(el('h3','margin:8px;color:'+(g.venc===null?COR[g.vez]:'#facc15'),g.venc===null?(g.vez==idx?'Sua vez!':`Vez de @${nick[g.vez]}`):g.venc<0?'Empate!':`🏆 @${nick[g.venc]} venceu!`));
 if(g.jogo=='velha'){const b=grade(3,3);g.c.forEach((v,i)=>{const c=celula('#3a4050',()=>agir({i}));c.style.margin='3px';if(v!==null)c.append(peca(v,curto(v)));b.append(c)})}
 if(g.jogo=='lig4'){const b=grade(7,6);g.c.forEach((v,i)=>{const c=celula('#1e3a8a',()=>agir({i:i%7}));c.append(v===null?el('div','width:84%;aspect-ratio:1;border-radius:50%;background:#111318'):peca(v,curto(v)));b.append(c)})}
 if(g.jogo=='damas'){const b=grade(8,8),alvo=g.sel===null?[]:destinos(g,g.sel).map(x=>x.j);
  for(let n=0;n<64;n++){const i=idx?63-n:n,p=g.c[i],c=celula((((i>>3)+i)%2)?'#6b4f3a':'#e8d5b5',()=>agir({i}));
   if(p){const e=peca(p.d,(p.k?'👑':'')+curto(p.d));if(g.sel==i)e.style.outline='4px solid #facc15';c.append(e)}
   if(alvo.includes(i))c.append(el('div','width:40%;aspect-ratio:1;border-radius:50%;background:#facc15'));b.append(c)}
  if(g.sel!==null)area.append(el('p','',`✋ @${nick[g.vez]} está movendo uma peça`))}
 if(g.jogo=='ludo'){const b=grade(15,15),cs=[...Array(225)].map((_,i)=>{const y=i/15|0,x=i%15,c=celula((y<6||y>8)&&(x<6||x>8)?(y<6&&x<6?'#7f1d1d':y>8&&x>8?'#1e3a8a':'#222833'):'#e5e7eb');c.style.boxShadow='inset 0 0 0 1px #0003';b.append(c);return c});
  RETA.forEach((r,d)=>r.forEach(i=>cs[i].style.background=COR[d]));cs[RING[0]].style.background=COR[0];cs[RING[26]].style.background=COR[1];cs[112].textContent='🏁';
  [8,13,21,34,39,47].forEach(k=>cs[RING[k]].textContent='★');
  g.p.forEach((ts,d)=>ts.forEach((p,t)=>{const i=p<0?BASE[d][t]:p<=50?RING[casa(d,p)]:p<56?RETA[d][p-51]:d?127:97,m=d==idx&&d==g.vez&&pode(g,t);
   const e=peca(d,curto(d),'100%',()=>agir({t}));e.style.fontSize='clamp(6px,1.4vw,9px)';if(m)e.style.outline='3px solid #facc15';cs[i].append(e);
   const n=cs[i].children.length;if(n>1)[...cs[i].children].forEach(x=>x.style.width='50%')}));
  const bt=el('button','margin:8px',g.dado?`Saiu ${g.dado}: toque na peça`:`🎲 Jogar dado${g.ult?' (último: '+g.ult+')':''}`,()=>agir({dado:1}));bt.disabled=g.vez!=idx||!!g.dado||g.venc!==null;area.append(bt)}
}
pintar()}
