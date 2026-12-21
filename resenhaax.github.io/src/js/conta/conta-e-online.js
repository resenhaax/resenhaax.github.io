
/* @@JS_V12 — v11: conta que não se perde, online verdadeiro, aviso de tag na hora, barra verde na call normal */
(()=>{
const LSg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const qs=new URLSearchParams(location.search),HOSTQ=['127.0.0.1','localhost'].includes(location.hostname)&&!!(qs.get('prox')&&qs.get('k'));
/* guia host embutida no MineHost (http://127.0.0.1:PORTA/resenha/): ninguém digita nada nela */
const EMB=HOSTQ&&(location.hostname=='127.0.0.1'||location.hostname=='localhost');

/* ===== 1. CONTA QUE NÃO SE PERDE =====
   O perfil agora é guardado em 3 lugares (localStorage, IndexedDB e cookie) e é pedido ao navegador
   armazenamento permanente. Ao abrir, se um deles falhar, os outros restauram a conta sem pedir cadastro. */
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
const IDBN='resenha-conta';
const idb=(mode,val)=>new Promise(ok=>{try{const q=indexedDB.open(IDBN,1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onerror=()=>ok(null);
 q.onsuccess=()=>{try{const db=q.result,s=db.transaction('p',mode=='set'?'readwrite':'readonly').objectStore('p'),r=mode=='set'?s.put(val,'perfil'):s.get('perfil');
  r.onsuccess=()=>{ok(r.result||null);try{db.close()}catch(e){}};r.onerror=()=>{ok(null);try{db.close()}catch(e){}}}catch(e){ok(null)}}}catch(e){ok(null)}});
const ckGet=()=>{const m=document.cookie.match(/(?:^|; )mc_pc=([^;]*)/);if(!m)return null;try{return JSON.parse(decodeURIComponent(m[1]))}catch(e){return null}};
const ckSet=p=>{try{const o={user:p.user,nome:p.nome,mc:p.mc,mcB:p.mcB,mcJ:p.mcJ,edition:p.edition,tags:p.tags,theme:p.theme};
 document.cookie='mc_pc='+encodeURIComponent(JSON.stringify(o))+'; max-age=31536000; path=/; SameSite=Lax'}catch(e){}};
const ckDel=()=>{try{document.cookie='mc_pc=; max-age=0; path=/'}catch(e){}};
const okP=p=>!!p&&typeof p=='object'&&typeof p.user=='string'&&p.user.length>=2;
let lastJ='';
window.mirrorNow=()=>{lastJ='';mirror()};
function mirror(){if(typeof S=='undefined'||!S||!okP(S.p))return;let j;try{j=JSON.stringify(S.p)}catch(e){return}if(j===lastJ)return;lastJ=j;LSs('mc_p',j);idb('set',j);ckSet(S.p)}
/* todo save() também espelha o perfil na hora (antes só o mc2 era salvo, 600 ms depois) */
const save0=save;save=function(){const r=save0.apply(this,arguments);try{mirror()}catch(e){}return r};
addEventListener('pagehide',()=>{try{mirror()}catch(e){}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){try{mirror()}catch(e){}}});
setInterval(()=>{try{mirror()}catch(e){}},5000);

/* perfil automático da guia host embutida: sem tela de cadastro, entra na hora */
function autoHost(){const n=String(qs.get('n')||'Servidor').slice(0,24),u=((typeof slug=='function'?slug(n):n.toLowerCase().replace(/[^a-z0-9]/g,''))||'servidor').slice(0,14)+'_host';
 S.p={nome:n,user:u,mc:'',mcB:'',mcJ:'',edition:'Java',tags:['player'],theme:'dark',btn:'lado',teste:'0',avatar:(typeof defAv=='function'?defAv(u):''),auto:1};
 try{theme('dark')}catch(e){}save();start()}

/* quem pediria cadastro primeiro tenta restaurar de qualquer um dos 3 lugares */
const tut1=tut;let restoring=0;
tut=function(...a){
 if(S.p)return tut1.apply(this,a);
 if(restoring)return;restoring=1;
 (async()=>{let p=null;
  try{const j=LSg('mc_p');if(j){const o=JSON.parse(j);if(okP(o))p=o}}catch(e){}
  if(!p){try{const j=await idb('get');if(j){const o=JSON.parse(j);if(okP(o))p=o}}catch(e){}}
  if(!p){const c=ckGet();if(okP(c))p={...c,avatar:(typeof defAv=='function'?defAv(c.user):'')}}
  restoring=0;
  if(S.p)return;
  if(p){S.p=window.migrateProfile?migrateProfile(p):p;try{theme(p.theme)}catch(e){}save();return start()}
  if(EMB)return autoHost();
  tut1.apply(this,a)})()};
/* "Refazer cadastro" precisa apagar os 3 lugares, senão a conta voltaria sozinha */
const more1=moreAct;moreAct=async function(i){if(i&&i.id=='redo'){lastJ='';ckDel();await idb('set',null)}return more1.apply(this,arguments)};

/* ===== 2. ONLINE VERDADEIRO =====
   - cada aparelho manda um "estou aqui" (hb) a cada 10 s; quem some por mais de 150 s sai da lista (antes ficava para sempre
     quando o aparelho dormia/desligava sem avisar a sala)
   - a guia host embutida (fantasma) não aparece como pessoa online */
const HBMS=150000;
const alive=p=>{if(!p)return false;if(p.isMe)return true;const q=p.presence||{};if(q.call||q.srvh)return true;const h=q.hb;return !h||Date.now()-h<HBMS};
let RAW=null;const onP1=onPeers;
onPeers=function(c){RAW=c;return onP1.call(this,{...c,peers:(c.peers||[]).filter(alive)})};
setInterval(()=>{try{if(RAW&&typeof PEERS!='undefined'&&PEERS.length!==(RAW.peers||[]).filter(alive).length)onPeers(RAW)}catch(e){}},15000);
setInterval(()=>{try{if(RM&&RM.presence&&S&&S.p)RM.presence({hb:Date.now()})}catch(e){}},10000);
Promise.resolve(NET).then(()=>{try{if(!RM||RM._v12)return;RM._v12=1;
 if(S.p&&S.p.auto&&EMB){const p0=RM.presence.bind(RM);RM.presence=function(p){if(p&&typeof p=='object'&&'u' in p)p={...p,u:null};return p0(p)};RM.presence({u:null,ghost:1})}
 RM.presence({hb:Date.now()})}catch(e){}});

/* ===== 3. AVISO DE TAG NA HORA =====
   Quando o admin dá (ou tira) uma tag, aparece no chat de todos, no mesmo instante: "@fulano recebeu a tag X de @admin" */
const MKG='\u2063GRT:',done=new Set();
const el2=el;el=function(m,p){
 if(m&&m.type=='text'&&typeof m.x=='string'&&m.x.startsWith(MKG)){
  const [tg,on,who]=m.x.slice(MKG.length).split('|'),t=CFG.tags.find(x=>x.id==tg);
  const d=document.createElement('div');d.className='sysmsg';d.dataset.id=m.id;
  d.style.cssText='display:flex;align-items:center;gap:8px;justify-content:center;flex-wrap:wrap;margin:10px auto;padding:8px 14px;border-radius:14px;background:var(--bg2,rgba(31,107,255,.12));font-size:14px;max-width:90%;text-align:center';
  const a=new Image(28,28);a.src=av(who||m.u);a.style.cssText='border-radius:50%;object-fit:cover';
  const s=document.createElement('span');s.innerHTML=on=='1'?`<b>@${esc(who||'?')}</b> recebeu a tag `:`<b>@${esc(who||'?')}</b> perdeu a tag `;d.append(a,s);
  if(t){d.append(tagCv(t.id),Object.assign(document.createElement('b'),{textContent:t.nome}))}
  const f=document.createElement('span');f.innerHTML=on=='1'?` de <b>@${esc(m.u||'?')}</b>`:` (removida por <b>@${esc(m.u||'?')}</b>)`;d.append(f);
  return d}
 return el2(m,p)};
function announce(list){
 (Array.isArray(list)?list:[]).forEach(g=>{try{
  if(!g||!g.ts||Date.now()-g.ts>8000||!CFG.tags.some(x=>x.id==g.tag))return;
  const k=g.to+'|'+g.tag+'|'+g.ts;if(done.has(k))return;done.add(k);
  const me=window._ID;if(g.to==me)return;const who=(((PEERS||[]).find(p=>p.presence&&p.presence.pid==g.to)||{}).presence||{}).u;
  if(!who)return;
  send({type:'text',x:MKG+g.tag+'|'+(g.on?1:0)+'|'+who})}catch(e){}})}
Promise.resolve(NET).then(()=>{try{if(!RM||RM._g12)return;RM._g12=1;const e0=RM.emit.bind(RM);
 RM.emit=function(t,d){const r=e0(t,d);if(t=='grant'&&window.dono&&window.dono())announce(d);return r}}catch(e){}});

/* ===== 4. BARRA VERDE NA CALL NORMAL (azul fica só para o servidor / proximidade) ===== */
document.head.insertAdjacentHTML('beforeend','<style>#cbar.g{background:#3ba55d}</style>');
setInterval(()=>{const b=document.getElementById('cbar');if(b)b.classList.toggle('g',!/proximidade/i.test(b.textContent||''))},400);
/* ===== 5. MEMES — sons do MyInstants (API myinstants-api) =====
   Botão de alto-falante na barra de digitar: abre a lista (em alta no Brasil ou busca), toca ao tocar no som e
   tem o botão 📢 para tocar o mesmo som para todo mundo da sala. Só aceita mp3 do próprio myinstants.com. */
const MBASE=()=>[LSg('mc_memeapi'),'https://myinstants-api.page.gd','https://myinstants-api.vercel.app'].filter(Boolean);
const okMp3=u=>typeof u=='string'&&/^https:\/\/(www\.)?myinstants\.com\/media\/sounds\/[\w%.\-()+ ]{1,160}\.mp3$/i.test(u);
async function memeApi(path){let err;for(const b of MBASE()){try{const r=await fetch(b.replace(/\/+$/,'')+path,{cache:'no-store'});if(!r.ok)throw new Error('http '+r.status);const j=await r.json();if(j&&Array.isArray(j.data))return j}catch(e){err=e}}throw err||new Error('sem API')}
let MA=null;
function playMeme(url,vol){try{if(MA){MA.pause();MA.src=''}MA=new Audio(url);MA.volume=vol==null?.9:vol;const pr=MA.play();pr&&pr.catch&&pr.catch(()=>toast('Não consegui tocar esse som'));return true}catch(e){return false}}
const MEMEOFF=()=>LSg('mc_memeoff')=='1',lastMeme={};
function memePanel(){
 const w=document.createElement('div');
 w.innerHTML=`<div style="display:flex;gap:8px;margin-bottom:10px"><input class="in" id="mq" placeholder="Buscar som (ex: vine boom)" style="flex:1" maxlength="40"><button class="btn pr" id="mgo">Buscar</button></div>
 <div id="ml" style="display:flex;flex-direction:column;gap:6px;min-height:60px"></div>
 <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" id="mmore" hidden>Mais sons</button><button class="btn" id="mrx"></button><button class="btn" id="mapi">API</button></div>
 <div id="mapirow" hidden style="display:none;gap:8px;margin-top:8px"><input class="in" id="mapiu" placeholder="https://sua-api.vercel.app" style="flex:1"><button class="btn pr" id="mapis">Salvar</button></div>`;
 sheet('Memes',w);
 const L=w.querySelector('#ml'),q=w.querySelector('#mq'),more=w.querySelector('#mmore'),rx=w.querySelector('#mrx');
 let page=1,mode='trending',term='',busy=0;
 const rxT=()=>rx.textContent=MEMEOFF()?'Sons da sala: desligados':'Sons da sala: ligados';rxT();
 rx.onclick=()=>{LSs('mc_memeoff',MEMEOFF()?'0':'1');rxT()};
 w.querySelector('#mapi').onclick=()=>{const r=w.querySelector('#mapirow');r.style.display=r.style.display=='none'?'flex':'none';w.querySelector('#mapiu').value=LSg('mc_memeapi')||''};
 w.querySelector('#mapis').onclick=()=>{const v=w.querySelector('#mapiu').value.trim();if(v&&!/^https:\/\/[\w.\-]+(:\d+)?(\/.*)?$/.test(v))return toast('Endereço inválido');try{v?localStorage.setItem('mc_memeapi',v):localStorage.removeItem('mc_memeapi')}catch(e){}toast('API salva');load(1)};
 const row=d=>{const r=document.createElement('div');r.style.cssText='display:flex;gap:6px;align-items:stretch';
  const b=document.createElement('button');b.className='btn';b.style.cssText='flex:1;justify-content:flex-start;text-align:left;min-width:0;overflow:hidden';b.innerHTML='<span>▶</span> ';const s=document.createElement('span');s.style.cssText='overflow:hidden;text-overflow:ellipsis;white-space:nowrap';s.textContent=String(d.title||'Som').slice(0,70);b.append(s);b.onclick=()=>playMeme(d.mp3);
  const x=document.createElement('button');x.className='btn';x.title='Tocar para a sala';x.textContent='📢';x.onclick=()=>{
   if(!RM||!RM.emit)return toast('Sem conexão com a sala');const n=Date.now();if(n-(lastMeme.me||0)<3000)return toast('Espera um pouco');lastMeme.me=n;
   playMeme(d.mp3);RM.emit('meme',{t:String(d.title||'').slice(0,60),u:d.mp3});toast('Som enviado para a sala')};
  r.append(b,x);return r};
 async function load(first){if(busy)return;busy=1;if(first){page=1;L.innerHTML='<span class="mu">Carregando…</span>'}more.hidden=true;
  try{const path=mode=='search'?'/search?q='+encodeURIComponent(term)+'&page='+page:'/trending?q=br&page='+page,j=await memeApi(path);
   if(first)L.innerHTML='';const items=(j.data||[]).filter(d=>d&&okMp3(d.mp3));
   if(!items.length&&first)L.innerHTML='<span class="mu">Nenhum som encontrado.</span>';
   items.forEach(d=>L.append(row(d)));more.hidden=!j.has_next}
  catch(e){if(first)L.innerHTML='';const m=document.createElement('p');m.className='mu';m.style.cssText='font-size:13px;line-height:1.4';m.textContent='Não consegui falar com a API de memes. Toque em "API" para colocar o endereço da sua (suba a pasta myinstants-api na Vercel) e tente de novo.';L.append(m)}
  busy=0}
 more.onclick=()=>{page++;load(0)};
 const go=()=>{term=q.value.trim();mode=term?'search':'trending';load(1)};
 w.querySelector('#mgo').onclick=go;q.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();go()}};
 load(1)}
window.memePanel=memePanel;
function memeBtn(){const bar=document.getElementById('bar'),app=document.getElementById('app');if(!bar||!app||app.hidden||document.getElementById('memeb'))return;
 const b=document.createElement('button');b.className='ib';b.id='memeb';b.title='Memes (sons)';
 b.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/></svg>';
 b.onclick=memePanel;const emo=document.getElementById('emo');emo?emo.after(b):bar.prepend(b)}
setInterval(memeBtn,1000);memeBtn();
Promise.resolve(NET).then(()=>{try{RM&&RM.on&&RM.on('meme',e=>{if(e.isMe||MEMEOFF())return;const d=e.data;if(!d||!okMp3(d.u))return;const n=Date.now();if(n-(lastMeme[e.peer]||0)<3000)return;lastMeme[e.peer]=n;
 const who=(((PEERS||[]).find(p=>p.peer==e.peer)||{}).presence||{}).u;playMeme(d.u,.8);toast((who?'@'+who+' tocou: ':'Som: ')+String(d.t||'meme').slice(0,40))})}catch(e){}});
})();
