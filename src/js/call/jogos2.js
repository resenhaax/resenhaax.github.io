/* @@JS_JOGOS2 — Dama e Sintonia na call, para duas pessoas. */
(()=>{
const PARES=[['Praia','Montanha'],['Acordar cedo','Dormir tarde'],['Mensagem de texto','Áudio'],['Filme em casa','Passeio na rua'],['Doce','Salgado'],['Chuva','Sol'],['Plano feito','Surpresa'],['Falar na hora','Pensar antes'],['Música calma','Música animada'],['Cidade grande','Interior'],['Abraço','Palavras bonitas'],['Cozinhar junto','Pedir comida'],['Viajar','Juntar dinheiro'],['Ligação longa','Ficar junto em silêncio'],['Rir de tudo','Conversa séria'],['Lembrar o passado','Imaginar o futuro']];
document.head.insertAdjacentHTML('beforeend',`<style>#jg2{position:absolute;inset:0;z-index:6;border-radius:inherit;container-type:size;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:10px;text-align:center;color:#fff;background:#17131f;font-weight:700}
body>#jg2{position:fixed;inset:0;z-index:70;border-radius:0;padding:max(12px,env(safe-area-inset-top)) 10px max(12px,env(safe-area-inset-bottom))}
#jg2 .tb{display:grid;grid-template-columns:repeat(8,1fr);width:min(96cqw,calc(100cqh - 120px));aspect-ratio:1;touch-action:manipulation}
#jg2 .tb button{border:0;padding:0;border-radius:0;background:#e8d9bd;display:grid;place-items:center;aspect-ratio:1;min-width:0}#jg2 .tb .e{background:#6b4b8a}#jg2 .tb .al{outline:3px solid #00c46a!important;outline-offset:-3px}#jg2 .tb .se{background:#2f8f68}
#jg2 i{width:78%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:min(5cqw,26px);box-shadow:0 3px 0 #0008}#jg2 i.p1{background:#f4f4f4;color:#a66b00}#jg2 i.p2{background:#1b1b1f;color:#ffd35c;border:1px solid #777}
#jg2 .ac{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}#jg2 .ac button{border:0;border-radius:14px;padding:13px 22px;background:#fff2;color:#fff;font-family:inherit;font-weight:700;font-size:16px;cursor:pointer}#jg2 .ac .on{background:#7a4dff}
body.jg2-on #camb{display:none}</style>`);
let card=null,s=null,ligado=null;
const manda=d=>RM&&s&&RM.emit('jogo2',{cm:CM,para:s.par,...d});
const gente=()=>parts().filter(p=>!p.me),nome=id=>{const g=gente().find(p=>p.pid==id);return g?'@'+g.u:'a outra pessoa'};
function lugar(){const st=(innerWidth>700&&document.querySelector('#call .stage25'))||document.body;if(card&&card.parentNode!==st)st.append(card)}
function fechar(){card&&card.remove();card=null;s=null;window.JG2=0;document.body.classList.remove('jg2-on')}
const sair=()=>{manda({fim:1});fechar()};
function el(tag,txt,cls){const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e}
function botoes(l){const d=el('div','','ac');l.forEach(([n,fn,on])=>{const b=el('button',n,on?'on':'');b.type='button';b.onclick=e=>{e.stopPropagation();fn()};d.append(b)});return d}
function tela(...itens){if(!card){card=el('div');card.id='jg2';lugar()}window.JG2=1;document.body.classList.add('jg2-on');card.replaceChildren(...itens)}
const comeca=()=>{if(s.tipo=='dama')Object.assign(s,{b:DAMA.novo(),vez:2,n:0,sel:[],quietas:0,fase:'jogo'});else Object.assign(s,{r:0,pts:0,meu:null,dele:null,fase:'jogo'});desenha()};
function desenha(){s.tipo=='dama'?dama():sintonia()}
function dama(){const l=DAMA.jogadas(s.b,s.vez),minha=s.vez==s.eu,fim=!l.length||s.quietas>=40,cand=l.filter(m=>s.sel.every((q,k)=>m.p[k]==q)),k=s.sel.length;
 const vista=s.b.slice();if(k>1){vista[s.sel[k-1]]=vista[s.sel[0]];vista[s.sel[0]]=0}
 const tb=el('div','','tb');for(let x=0;x<64;x++){const i=s.eu==1?x:63-x,c=el('button','',((i>>3)+i%8)%2?'e':''),p=vista[i];c.type='button';c.dataset.i=i;
  if(p){const f=el('i',p>2?'♛':'','p'+DAMA.dono(p));c.append(f)}
  if(minha&&!fim){if(k&&s.sel[k-1]==i)c.classList.add('se');if(cand.some(m=>m.p[k]==i))c.classList.add('al')}
  c.onclick=()=>toque(i,l);tb.append(c)}
 const txt=fim?(s.quietas>=40?'Empate!':minha?'Você perdeu. Revanche?':'Você venceu! 🎉'):minha?(l[0].c.length?'Sua vez — tem que capturar':'Sua vez'):'Vez de '+nome(s.par);
 tela(el('div',txt+' · você joga com as '+(s.eu==1?'brancas':'pretas')),tb,botoes([...(fim?[['Revanche',()=>{manda({de_novo:1});comeca()},1]]:[]),['Sair',sair]]))}
function toque(i,l){if(s.vez!=s.eu)return;const k=s.sel.length,cand=l.filter(m=>s.sel.every((q,j)=>m.p[j]==q));
 const m=k&&cand.find(m=>m.p[k]==i);
 if(m){s.sel.push(i);if(s.sel.length==m.p.length){manda({mv:m.p,n:s.n});jogar(m);return}}else s.sel=l.some(m=>m.p[0]==i)?[i]:[];dama()}
function jogar(m){const p=s.b[m.p[0]];s.quietas=p>2&&!m.c.length?s.quietas+1:0;s.b=DAMA.aplica(s.b,m);s.vez=3-s.vez;s.n++;s.sel=[];dama()}
function sintonia(){if(s.r>=PARES.length)return tela(el('div','Vocês combinaram '+s.pts+' de '+PARES.length+' ✨'),botoes([['Jogar de novo',()=>{manda({de_novo:1});comeca()},1],['Sair',sair]]));
 const par=PARES[(s.seed+s.r*7)%PARES.length],os=s.meu!=null&&s.dele!=null;
 const msg=os?(s.meu==s.dele?'Combinou! ✨':'Diferente: '+nome(s.par)+' escolheu “'+par[s.dele]+'”. Contem o porquê.'):s.meu!=null?'Esperando a outra resposta…':s.dele!=null?nome(s.par)+' já escolheu. Sua vez!':'Escolha sem contar. A resposta aparece quando os dois escolherem.';
 tela(el('div',(s.r+1)+' de '+PARES.length+' · combinaram '+s.pts),botoes(par.map((t,i)=>[t,()=>{if(s.meu!=null)return;s.meu=i;manda({esc:i,r:s.r});if(s.dele==i)s.pts++;sintonia()},s.meu==i])),el('div',msg),botoes([...(os?[['Próxima',()=>{manda({prox:s.r});avanca()},1]]:[]),['Sair',sair]]))}
function avanca(){s.r++;s.meu=s.dele=null;sintonia()}
function convidar(tipo){const g=gente().filter(p=>p.pid);if(!g.length)return toast('Chame alguém para a call antes');
 const vai=par=>{const sh=document.querySelector('#sheet');if(sh)sh.hidden=true;s={tipo,par,eu:1,seed:Math.random()*16|0,fase:'espera'};manda({pede:tipo,seed:s.seed});tela(el('div','Convite enviado para '+nome(par)+'…'),botoes([['Cancelar',sair]]))};
 if(g.length==1)return vai(g[0].pid);const w=el('div','','cpk');g.forEach(p=>{const b=el('button','@'+p.u,'btn');b.onclick=()=>vai(p.pid);w.append(b)});sheet('Jogar com quem?',w)}
function recebe(e){const d=e&&e.data;if(e.isMe||!INCALL||!d||d.cm!==CM||d.para!==myPeer()||!sameCall(e.peer))return;const de=e.peer;
 if(d.pede){if(s&&s.fase=='jogo'||document.querySelector('#jgc')||!['dama','sint'].includes(d.pede))return;s={tipo:d.pede,par:de,eu:2,seed:(d.seed|0)&15,fase:'convite'};
  return tela(el('div',nome(de)+' chamou você para jogar '+(d.pede=='dama'?'Dama':'Sintonia')),botoes([['Quero jogar',()=>{manda({sim:1});comeca()},1],['Agora não',sair]]))}
 if(!s||de!==s.par)return;
 if(d.fim)return fechar();if(d.sim&&s.fase=='espera')return comeca();if(s.fase!='jogo')return;if(d.de_novo)return comeca();
 if(s.tipo=='dama'){if(!d.mv||d.n!==s.n||s.vez==s.eu)return;const m=DAMA.jogadas(s.b,s.vez).find(m=>String(m.p)==String(d.mv));if(m)jogar(m)}
 else if(d.esc!=null&&d.r===s.r&&s.dele==null){s.dele=d.esc?1:0;if(s.meu==s.dele)s.pts++;sintonia()}else if(d.prox===s.r)avanca()}
/* o botão de jogos abre o menu */
window.jogosBotao=(perguntando,perguntas,encerrar)=>{if(perguntando)return encerrar();if(s)return sair();const w=el('div','','cpk');
 [['Perguntas',()=>perguntas()],['Dama',()=>convidar('dama')],['Sintonia',()=>convidar('sint')]].forEach(([n,fn])=>{const b=el('button',n,'btn');b.type='button';b.onclick=()=>{document.querySelector('#sheet').hidden=true;fn()};w.append(b)});sheet('Jogos',w)};
setInterval(()=>{try{if(RM&&RM.on&&ligado!==RM){ligado=RM;RM.on('jogo2',recebe)}if(!s)return;if(!INCALL||!gente().some(p=>p.pid==s.par))return fechar();lugar()}catch(e){}},500);
})();
