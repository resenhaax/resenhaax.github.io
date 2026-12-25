/* @@JS_JOGO — Perguntas na call: uma pergunta por vez, para uma pessoa por vez. Todos na call veem a mesma coisa. */
(()=>{
const Q=['O que você pensa sobre mim e nunca falou?','Qual foi a primeira impressão que você teve de mim?','O que faz você confiar em alguém?','Do que você tem medo, mas quase ninguém sabe?','Quando foi a última vez que você se sentiu muito feliz?',
'O que você queria que as pessoas entendessem sobre você?','Qual lembrança você gostaria de viver de novo?','O que alguém faz que te deixa sem graça, de um jeito bom?','Você demonstra mais com palavras ou com atitudes?','O que te faz sentir saudade de uma pessoa?',
'Qual foi a coisa mais bonita que já fizeram por você?','O que você finge que não liga, mas liga?','Como é um dia perfeito para você, do começo ao fim?','O que você mudaria em como as pessoas te veem?','Qual música te faz lembrar de alguém? Por quê?',
'Quando você gosta de alguém, o que muda no seu jeito?','O que você nunca perdoaria?','Qual sonho você tem vergonha de contar?','O que em mim te deixa curioso ou curiosa?','Se pudesse me fazer uma pergunta com resposta 100% sincera, qual seria?',
'O que te faz sentir seguro ou segura com alguém?','Qual foi a última coisa que te fez chorar?','Você prefere ouvir uma verdade dura ou descobrir sozinho?','Que lugar você queria conhecer, e com quem?','O que você faz quando sente falta de alguém e não quer admitir?',
'Qual qualidade sua demora para aparecer?','O que você esperava de mim e foi diferente?','Qual momento nosso você lembra com mais carinho?','O que te faria sorrir agora?','Daqui a um ano, o que você quer que continue igual?'];
document.head.insertAdjacentHTML('beforeend',`<style>#jgc{position:absolute;inset:0;z-index:6;border-radius:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:22px;overflow:auto;text-align:center;color:#fff;background:radial-gradient(120% 90% at 50% 0,#3b2470,#15121f 70%)}
body>#jgc{position:fixed;inset:90px 12px 150px;z-index:66;border-radius:24px}
#jgc img{width:76px;height:76px;border-radius:50%;object-fit:cover;box-shadow:0 0 0 3px #b98cff,0 0 30px #8f5bff}#jgc img[hidden],#jgc button[hidden]{display:none}
#jgc small{font-family:inherit;font-weight:700;font-size:15px;color:#c3b0ff}#jgc p{margin:0;max-width:620px;min-height:2.6em;font-family:inherit;font-weight:800;font-size:clamp(20px,3.2vw,34px);line-height:1.3}
#jgc div{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}#jgc button{border:0;border-radius:14px;padding:12px 24px;background:#fff1;color:#fff;font-family:inherit;font-weight:700;font-size:15px;cursor:pointer}#jgc button.pr{background:#7a4dff}
body.jg-on #camb{display:none}body #call .ct.jgv{box-shadow:0 0 0 3px #b98cff,0 0 34px #8f5bff!important;border-color:#b98cff!important}body #call #jg[aria-pressed=true]{background:#7a4dff!important}</style>`);
const bt=document.createElement('button');bt.type='button';bt.id='jg';bt.className='cbtn';bt.title='Jogo de perguntas';bt.setAttribute('aria-label',bt.title);
bt.innerHTML='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.5 8.5 0 0 1-12.3 7.6L3 21l1.9-5.7A8.5 8.5 0 1 1 21 11.5zM10 9a2.5 2.5 0 1 1 3.4 2.3c-.6.3-.9.8-.9 1.4M12.5 15.5v.01"/></svg>';
let card=null,est=null,anim=0,sai=0,fase='',dono='',time=[],usadas=new Set(),ligado=null;
const eu=()=>myPeer()||'me',gente=()=>parts().map(p=>({id:p.me?eu():p.pid||p.k,k:p.k,u:p.u,me:p.me}));
const nome=id=>{const g=gente().find(p=>p.id==id);return g?'@'+g.u:'Alguém'},manda=d=>RM&&RM.emit('jogo',{cm:CM,...d});
function embaralha(el,txt){clearInterval(anim);const C='!<>-_\\/[]{}=+*^?#$%&@01ABXZ',t0=Date.now();
 anim=setInterval(()=>{const n=(Date.now()-t0)/1600*(txt.length+8);el.textContent=[...txt].map((c,i)=>c==' '||i<n-8?c:C[Math.random()*C.length|0]).join('');if(n-8>=txt.length){clearInterval(anim);el.textContent=txt}},30)}
function fechar(){clearInterval(anim);clearTimeout(sai);card&&card.remove();card=null;est=null;fase='';dono='';time=[];document.body.classList.remove('jg-on');bt.setAttribute('aria-pressed',false);marcar()}
const encerrar=()=>{manda({fim:1});fechar()};
function marcar(){const g=est&&gente().find(p=>p.id==est.who);document.querySelectorAll('#call .ct').forEach(t=>t.classList.toggle('jgv',!!g&&t.dataset.k==g.k))}
/* o cartão fica no lugar do vídeo principal */
function lugar(){const st=document.querySelector('#call .stage25')||document.body;if(card&&card.parentNode!==st)st.append(card)}
function tela(titulo,texto,botoes,foto){clearInterval(anim);clearTimeout(sai);
 if(!card){card=document.createElement('div');card.id='jgc';card.setAttribute('role','dialog');card.innerHTML='<img alt="" hidden><small></small><p></p><div></div>';lugar()}
 const im=card.querySelector('img');im.hidden=!foto;if(foto)im.src=av(foto);card.querySelector('small').textContent=titulo;card.querySelector('p').textContent=texto;
 const cx=card.querySelector('div');cx.textContent='';botoes.forEach(([n,fn],k)=>{const b=document.createElement('button');b.type='button';b.textContent=n;if(!k&&botoes.length>1)b.className='pr';b.onclick=e=>{e.stopPropagation();fn()};cx.append(b)});
 document.body.classList.add('jg-on');bt.setAttribute('aria-pressed',true)}
function mostrar(d){est=d;fase='jogo';time=d.p;usadas.add(d.i);const g=gente().find(p=>p.id==d.who);
 tela(!g?'Próxima pergunta':g.me?'Sua vez':'Vez de @'+g.u,'',[['Próxima',proxima],['Encerrar',encerrar]],g&&g.u);embaralha(card.querySelector('p'),Q[d.i]);marcar()}
function proxima(){const aqui=gente().map(p=>p.id),l=time.filter(id=>aqui.includes(id)).sort();if(l.length<2)return encerrar();if(usadas.size>=Q.length)usadas.clear();
 const livres=Q.map((_,i)=>i).filter(i=>!usadas.has(i)),at=est?l.indexOf(est.who):-1;
 const d={i:livres[Math.random()*livres.length|0],who:at<0?l[Math.random()*l.length|0]:l[(at+1)%l.length],p:l};manda(d);mostrar(d)}
/* só começa depois que a outra pessoa topar */
function convidar(){if(gente().length<2)return toast('Chame alguém para a call antes');fase='espera';dono=eu();time=[dono];manda({pede:1});
 tela('Convite enviado','Esperando a outra pessoa topar…',[['Cancelar',encerrar]])}
bt.onclick=()=>fase?encerrar():convidar();
function recebe(e){const d=e&&e.data;if(e.isMe||!INCALL||!d||d.cm!==CM||!sameCall(e.peer))return;const de=e.peer;
 if(d.pede){if(fase=='jogo'||(fase=='espera'&&dono==eu()&&eu()<de))return;dono=de;fase='convite';
  return tela(nome(de)+' chamou você','Quer jogar um jogo de perguntas?',[['Quero jogar',()=>{fase='espera';manda({sim:1,para:de});tela('Boa!','Sorteando a primeira pergunta…',[['Sair',fechar]])}],['Agora não',()=>{manda({nao:1,para:de});fechar()}]])}
 if(d.sim){if(d.para!==eu()||dono!==eu())return;if(!time.includes(de))time.push(de);if(est){const n={...est,p:time};manda(n);return mostrar(n)}return proxima()}
 if(d.nao){if(d.para===eu()&&fase=='espera'){tela('Tudo bem',nome(de)+' não quer jogar agora.',[['Fechar',fechar]]);sai=setTimeout(fechar,5000)}return}
 if(d.fim){if(de===dono||time.includes(de))fechar();return}
 if(fase&&Number.isInteger(d.i)&&Q[d.i]&&typeof d.who=='string'&&Array.isArray(d.p)&&d.p.includes(eu()))mostrar({i:d.i,who:d.who,p:d.p})}
setInterval(()=>{try{if(RM&&RM.on&&ligado!==RM){ligado=RM;RM.on('jogo',recebe)}
 if(!INCALL){if(card)fechar();usadas.clear();return}const cb=document.querySelector('#call .cb');if(cb&&bt.parentNode!==cb)cb.insertBefore(bt,cb.querySelector('#hg'));lugar();marcar()}catch(e){}},500);
})();
