// Catálogo de sons: carga inicial de 2000, depois +200 por dia até somar mais 1000.
const fs=require('fs'),F='docs/app/sons.json';
const T=['music','musica','meme brasileiro','brasil','funk','zoeira','risada','bolsonaro','lula','faustao','silvio santos','galvao','chaves','neymar','futebol','gemidao','xaropinho','rodrigo faro','ratinho','gaules','casimiro','tiktok','forro','sertanejo','pagode','narrador','susto','jogo','minecraft','anime','filme','novela','programa','memes','song','effect'];
let db={extra:0,s:[]};try{db=JSON.parse(fs.readFileSync(F))}catch(e){}
const tem=new Set(db.s.map(x=>x[1])),inicial=db.s.length<2000;
let falta=inicial?2000-db.s.length:Math.min(200,1000-db.extra),novos=0,ok=0;
const txt=t=>t.replace(/&#x?27;|&#39;/g,"'").replace(/&quot;/g,'"').replace(/&amp;/g,'&').trim();
async function pagina(url){
 await new Promise(r=>setTimeout(r,500));
 const r=await fetch(url,{headers:{'User-Agent':'Mozilla/5.0'},signal:AbortSignal.timeout(15000)});
 if(!r.ok){console.log(r.status,url);return 0}
 let n=0;
 for(const b of (await r.text()).split(/class="instant"/).slice(1)){
  const u=/play\('(\/media\/sounds\/[^']+)'/.exec(b),m=/class="instant-link[^>]*>([^<]+)</.exec(b);
  if(!u||!m)continue;n++;ok++;
  if(falta>0&&!tem.has(u[1])){tem.add(u[1]);db.s.push([txt(m[1]).slice(0,80),u[1]]);falta--;novos++}}
 return n}
(async()=>{
 const fontes=[p=>'https://www.myinstants.com/en/index/br/?page='+p,...T.map(t=>p=>'https://www.myinstants.com/en/search/?name='+encodeURIComponent(t)+'&page='+p)];
 // uma página de cada fonte por rodada, para misturar os assuntos
 let vivas=fontes;
 for(let p=1;p<=60&&falta>0&&vivas.length;p++){const prox=[];
  for(const f of vivas){if(falta<=0)break;try{if(await pagina(f(p)))prox.push(f)}catch(e){console.log(e.message)}}
  vivas=prox}
 if(falta>0&&!ok){console.error('Nada lido: o myinstants pode ter bloqueado o robô.');process.exit(1)}
 if(!inicial)db.extra+=novos;
 fs.writeFileSync(F,JSON.stringify(db));console.log('novos',novos,'total',db.s.length)})();
