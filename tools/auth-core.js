/* ============================================================================
   Resenha — núcleo de login e erros (FONTE ÚNICA)
   Este arquivo é injetado por `node tools/sync-auth.js` no app (docs/app/index.html)
   e na landing (docs/index.html), entre os marcadores AUTH_CORE_BEGIN e AUTH_CORE_END.
   NÃO edite o trecho dentro dos HTMLs: edite aqui e rode o script.
   Tudo em português simples. Nenhum erro passa em silêncio: vai para a tela e para o "Registro de erros".
   ============================================================================ */
const RA=(()=>{
const D=document;
const LSg=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSs=(k,v)=>{try{localStorage.setItem(k,v);return true}catch(e){return false}};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const VER=()=>{const m=D.querySelector('meta[name="app-version"]');return m?m.content:''};

/* ---------- ícones (SVG) ---------- */
const IC={mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',lock:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M3 3l18 18"/><path d="M10.6 6.1A10 10 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.7C3.7 8.5 2 12 2 12s4 7 10 7c1.6 0 3-.4 4.2-1"/>',
 cloud:'<path d="M7 18a4 4 0 0 1-.5-8 6 6 0 0 1 11.5 1.5A3.5 3.5 0 0 1 17.5 18z"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="m9 12 2 2 4-4"/>',phone:'<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
 tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
 alert:'<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',check:'<path d="m5 12 5 5 9-10"/>',key:'<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M16 7l3 3"/>',
 chat:'<path d="M4 5h16v11H9l-5 4z"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-5.5 7-5.5s7 2 7 5.5M16 5a3.5 3.5 0 0 1 0 7M18 14.5c2.5.6 4 2.2 4 5.5"/>',
 copy:'<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h8"/>',refresh:'<path d="M20 12a8 8 0 1 1-2.4-5.7M20 4v4.5h-4.5"/>',
 out:'<path d="M9 4H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M16 8l4 4-4 4M20 12H9"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'};
const icon=(n,s)=>'<svg class="lg-i" width="'+(s||20)+'" height="'+(s||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||'')+'</svg>';

/* ---------- 1. tradução dos erros: [título, o que houve, o que fazer] ---------- */
const BADKEY=['Configuração inválida','A chave do Firebase (apiKey) está errada.','Quem administra o site deve conferir o bloco #fb-config (FIREBASE.md, passo 7).'];
const BADCRED=['E-mail ou senha incorretos','Não encontramos uma conta com esse e-mail e essa senha.','Confira os dois campos. Se esqueceu a senha, toque em “Esqueci a senha”. Se ainda não tem conta, vá em “Criar conta”.'];
const BADLINK=['Link de retorno inválido','O Firebase recusou o endereço de retorno do e-mail.','Quem administra deve conferir os domínios autorizados no Firebase (Authentication → Configurações).'];
const BADCODE=['Link vencido ou já usado','O link do e-mail não vale mais.','Peça um novo e-mail e use o link mais recente.'];
const TXT={
'auth/invalid-email':['E-mail inválido','O endereço digitado não parece um e-mail.','Confira se tem @ e o final (.com). Exemplo: voce@exemplo.com'],
'auth/missing-email':['Falta o e-mail','Você não digitou o e-mail.','Digite o e-mail e tente de novo.'],
'auth/missing-password':['Falta a senha','Você não digitou a senha.','Digite a senha e tente de novo.'],
'auth/user-not-found':['Conta não encontrada','Não existe conta com esse e-mail.','Confira o e-mail ou toque em “Criar conta”.'],
'auth/wrong-password':['Senha incorreta','A senha não confere.','Tente de novo ou toque em “Esqueci a senha”.'],
'auth/invalid-credential':BADCRED,'auth/invalid-login-credentials':BADCRED,'auth/invalid-password':BADCRED,
'auth/email-already-in-use':['E-mail já cadastrado','Já existe uma conta com esse e-mail.','Toque em “Entrar”. Se esqueceu a senha, use “Esqueci a senha”.'],
'auth/weak-password':['Senha fraca','A senha precisa ter pelo menos 6 caracteres.','Use letras, números e um símbolo.'],
'auth/user-disabled':['Conta desativada','Esta conta foi desativada.','Fale com quem administra o Resenha.'],
'auth/requires-recent-login':['Entre de novo','Por segurança, essa ação pede um login recente.','Saia da conta, entre de novo e repita a ação.'],
'auth/unauthorized-domain':['Endereço não autorizado','Este endereço do site não está autorizado no Firebase.','Quem administra deve adicionar este domínio em Authentication → Configurações → Domínios autorizados.'],
'auth/network-request-failed':['Sem conexão','Não consegui falar com o servidor.','Confira a internet (e se algum bloqueador ou VPN está ativo) e tente de novo.'],
'auth/too-many-requests':['Muitas tentativas','O Firebase bloqueou por um tempo, por excesso de tentativas.','Espere alguns minutos e tente de novo. Se esqueceu a senha, use “Esqueci a senha”.'],
'auth/operation-not-allowed':['Login por e-mail desligado','O login por e-mail e senha não está ligado no Firebase.','Quem administra deve ligar em Authentication → Método de login → E-mail/senha.'],
'auth/admin-restricted-operation':['Cadastro desativado','Neste momento não é possível criar contas novas.','Tente mais tarde ou fale com quem administra.'],
'auth/invalid-api-key':BADKEY,'auth/api-key-not-valid.-please-pass-a-valid-api-key.':BADKEY,'auth/invalid-app-credential':BADKEY,
'auth/user-token-expired':['Sessão expirada','Sua sessão acabou.','Entre de novo.'],'auth/invalid-user-token':['Sessão inválida','Sua sessão não vale mais.','Entre de novo.'],
'auth/internal-error':['Erro interno do Firebase','O Firebase falhou ao processar o pedido.','Tente de novo em instantes.'],
'auth/quota-exceeded':['Limite do Firebase atingido','O limite de uso (ou de e-mails) do dia foi atingido.','Tente de novo mais tarde.'],
'auth/web-storage-unsupported':['Navegador sem armazenamento','O navegador está bloqueando o armazenamento que o login precisa.','Saia do modo privado ou libere cookies e dados do site.'],
'auth/captcha-check-failed':['Verificação falhou','A verificação de segurança não passou.','Recarregue a página e tente de novo.'],
'auth/unauthorized-continue-uri':BADLINK,'auth/invalid-continue-uri':BADLINK,'auth/missing-continue-uri':BADLINK,
'auth/expired-action-code':BADCODE,'auth/invalid-action-code':BADCODE,
'auth/app-deleted':['Firebase encerrado','A conexão com o Firebase foi encerrada.','Recarregue a página.'],
'permission-denied':['Sem permissão no banco','O Firebase recusou ler ou gravar seus dados (permissão).','Saia e entre de novo. Se continuar, quem administra deve publicar as regras do Firestore (firebase/firestore.rules).'],
'unavailable':['Banco indisponível','Não consegui falar com o banco de dados agora.','Confira a internet e tente de novo em instantes.'],
'resource-exhausted':['Limite de uso atingido','A cota gratuita do Firebase acabou por hoje.','Tente de novo amanhã ou avise quem administra.'],
'deadline-exceeded':['Demorou demais','O banco de dados não respondeu a tempo.','Confira a internet e tente de novo.'],
'unauthenticated':['Você não está logado','O banco de dados não reconheceu seu login.','Saia e entre de novo.'],
'failed-precondition':['Banco não preparado','O banco de dados recusou o pedido (falta algum ajuste no Firebase).','Avise quem administra e copie o erro abaixo.'],
'not-found':['Não encontrado','O Firebase não achou o que foi pedido.','Recarregue a página. Se continuar, copie o erro e avise quem administra.'],
'already-exists':['Já existe','Esse item já existe.','Escolha outro nome (por exemplo, outro @).'],
'aborted':['Operação interrompida','O banco cancelou a operação por conflito.','Tente de novo.'],'cancelled':['Operação cancelada','A operação foi cancelada.','Tente de novo.'],
'internal':['Erro interno do banco','O banco de dados falhou.','Tente de novo em instantes.'],'invalid-argument':['Dado inválido','O banco recusou um dado enviado.','Copie o erro abaixo e avise quem administra.'],
'app/timeout':['Demorou demais para carregar','O Firebase não respondeu a tempo.','Confira a internet e toque em “Tentar de novo”.'],
'sdk/load-failed':['Não consegui carregar o Firebase','Os arquivos do Firebase (do Google) não carregaram.','Confira a internet. Bloqueador de anúncios, VPN ou DNS filtrado podem impedir. Toque em “Tentar de novo”.'],
'config/empty':['Firebase não configurado','O bloco #fb-config está vazio. Sem ele não existe login, e o Resenha exige login.','Quem administra o site deve colar a configuração do Firebase (FIREBASE.md, passo 7).'],
'config/invalid-json':['Configuração do Firebase inválida','O bloco #fb-config não é um JSON válido.','Use aspas duplas em tudo e sem vírgula sobrando (FIREBASE.md, passo 7).'],
'config/incomplete':['Configuração do Firebase incompleta','Faltam campos no bloco #fb-config.','Cole o firebaseConfig completo (apiKey, authDomain, projectId, appId). FIREBASE.md, passo 7.'],
'config/file':['Abra pelo endereço do site','O app não funciona aberto como arquivo (file://).','Abra pelo endereço do site: https://resenhaax.github.io/app/'],
'app/not-verified':['E-mail ainda não confirmado','Ainda não consta como confirmado.','Abra o link que enviamos (veja também o spam) e toque de novo em “Já confirmei”.'],
'app/passwords-differ':['Senhas diferentes','As duas senhas não são iguais.','Digite a mesma senha nos dois campos.'],
'app/js-error':['Erro no aplicativo','Aconteceu um erro inesperado no app.','Se travar, recarregue a página. Copie o erro e avise quem administra.']};
const NETWORKY=new Set(['auth/network-request-failed','unavailable','app/timeout','sdk/load-failed','deadline-exceeded','auth/internal-error','auth/web-storage-unsupported']);

function norm(e,ctx){
 let code='',msg='',name='',stack='';
 if(e&&typeof e=='object'){code=String(e.code||'');msg=String(e.message||e.msg||'');name=String(e.name||'');stack=String(e.stack||'')}
 else if(e!=null){msg=String(e)}
 code=code.replace(/^firestore\//,'');
 if(!code&&(/TypeError/.test(name)&&/fetch|network|load failed/i.test(msg)))code='auth/network-request-failed';
 const known=TXT[code];
 const t=known||['Algo deu errado','Não reconheci este erro'+(code?' (código: '+code+')':'')+'.','Toque em “Copiar erro” e envie para quem administra o Resenha.'];
 const clip=String(stack).split('\n').slice(0,4).join('\n');
 return {at:new Date().toISOString(),ctx:ctx||'',code:code||'(sem código)',raw:msg,title:t[0],msg:t[1],todo:t[2],known:!!known,stack:/^(Error|TypeError|ReferenceError)/.test(clip)||e instanceof Error?clip:''}}
const fmt=r=>['Resenha'+(VER()?' v'+VER():'')+' · '+r.at,'Onde: '+(r.ctx||'-'),'Código: '+r.code,'Mensagem: '+(r.raw||'-'),'Resumo: '+r.title+' — '+r.msg,r.stack?'Pilha:\n'+r.stack:'','Página: '+location.origin+location.pathname,'Navegador: '+navigator.userAgent].filter(Boolean).join('\n');

/* ---------- 2. registro (últimos 20, só em memória) ---------- */
const LOG=[],MAXLOG=20,LIS=[];
const recent={};
function record(r){LOG.unshift(r);if(LOG.length>MAXLOG)LOG.length=MAXLOG;LIS.forEach(f=>{try{f(LOG)}catch(e){}})}
function report(e,ctx,opt){
 opt=opt||{};
 /* o mesmo erro passando por várias camadas (Firestore → app → tela) entra uma vez só */
 if(e&&typeof e=='object'&&e.__ra)return e.__ra;
 const r=norm(e,ctx);record(r);if(e&&typeof e=='object'){try{Object.defineProperty(e,'__ra',{value:r,enumerable:false})}catch(x){}}
 try{console.warn('[Resenha]',ctx||'',r.code,r.raw)}catch(x){}
 if(opt.banner!==false){const k=r.code+'|'+String(ctx||'').split(' ')[0],now=Date.now();
  if(!recent[k]||now-recent[k]>30000){recent[k]=now;banner(r)}}
 return r}
async function copyText(t){
 try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(t);return true}}catch(e){}
 try{const a=D.createElement('textarea');a.value=t;a.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';D.body.append(a);a.select();const ok=D.execCommand('copy');a.remove();return !!ok}catch(e){return false}}

/* ---------- 3. visual ---------- */
(function(){if(D.getElementById('ra-css'))return;const s=D.createElement('style');s.id='ra-css';s.textContent=`
.lg-i{flex:none}.ra-root,.ra-root *,.ra-banner,.ra-banner *,.ra-log,.ra-log *{box-sizing:border-box}
.lg-card{background:var(--sf,#1b1f2a);border:1px solid var(--bd,#2c3140);border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);text-align:left;color:var(--tx,#fff);min-width:0}
.lg-tabs{display:grid;grid-template-columns:1fr 1fr;background:var(--sf2,#232838);border-radius:12px;padding:4px;gap:4px}
.lg-tabs button{border:0;background:transparent;color:var(--mu,#9aa3b5);font:inherit;font-weight:600;padding:10px;border-radius:9px;cursor:pointer}
.lg-tabs button.on{background:var(--bg,#12151d);color:var(--tx,#fff);box-shadow:0 1px 4px rgba(0,0,0,.2)}
.lg-lead{margin:0;color:var(--mu,#9aa3b5);font-size:13.5px;line-height:1.45}
.lg-f{display:flex;flex-direction:column;gap:5px}.lg-f label{font-size:12.5px;font-weight:600;color:var(--mu,#9aa3b5)}
.lg-in{display:flex;align-items:center;gap:8px;border:1px solid var(--bd,#2c3140);background:var(--bg,#12151d);border-radius:12px;padding:0 12px;color:var(--mu,#9aa3b5)}
.lg-in:focus-within{border-color:var(--ac,#1f6bff);color:var(--ac,#1f6bff)}
.lg-in input{flex:1;min-width:0;border:0;outline:0;background:transparent;color:var(--tx,#fff);font:inherit;font-size:16px;padding:13px 0}
.lg-in button{border:0;background:transparent;color:inherit;cursor:pointer;padding:4px;display:flex}
.lg-bar{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:2px}.lg-bar i{height:4px;border-radius:2px;background:var(--bd,#2c3140)}
.lg-hint{font-size:12px;color:var(--mu,#9aa3b5)}
.lg-go{border:0;border-radius:12px;background:var(--ac,#1f6bff);color:var(--act,#fff);font:inherit;font-weight:700;font-size:16px;padding:13px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:8px;width:100%}
.lg-go:disabled{opacity:.6;cursor:default}.lg-link{border:0;background:transparent;color:var(--tx,#fff);text-decoration:underline;text-underline-offset:3px;font:inherit;font-size:13.5px;cursor:pointer;padding:6px;align-self:center;text-align:center;display:inline-flex;align-items:center;gap:6px}
.lg-link:disabled{opacity:.6;cursor:default}
.lg-ghost{border:1px solid var(--bd,#2c3140);background:transparent;color:var(--tx,#fff);border-radius:12px;font:inherit;padding:12px;cursor:pointer;width:100%;display:flex;align-items:center;justify-content:center;gap:8px}
.lg-ghost:disabled{opacity:.6;cursor:default}
.ra-err{display:flex;flex-direction:column;gap:6px;background:color-mix(in srgb,#e55050 12%,transparent);border:1px solid color-mix(in srgb,#e55050 45%,transparent);border-radius:12px;padding:11px 12px;font-size:13.5px;line-height:1.4;color:var(--tx,#fff);min-width:0}
.ra-err[hidden]{display:none}
.ra-eh{display:flex;align-items:center;gap:8px;color:#ff6b6b;font-size:14.5px}.ra-eh b{min-width:0;overflow-wrap:anywhere}
.ra-err p{margin:0;overflow-wrap:anywhere}.ra-todo{color:var(--mu,#9aa3b5)}
.ra-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:2px}
.ra-mini{border:1px solid var(--bd,#2c3140);background:var(--bg,#12151d);color:var(--tx,#fff);border-radius:9px;font:inherit;font-size:13px;font-weight:600;padding:7px 11px;cursor:pointer;display:inline-flex;align-items:center;gap:6px}
.ra-mini:disabled{opacity:.6;cursor:default}
.ra-err details{font-size:12.5px;color:var(--mu,#9aa3b5)}.ra-err summary{cursor:pointer;padding:3px 0}
.ra-err pre{margin:6px 0 0;padding:8px;border-radius:8px;background:var(--bg,#12151d);color:var(--tx,#fff);font:12px/1.4 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;max-height:170px;overflow:auto}
.ra-ok{display:flex;gap:8px;align-items:flex-start;background:color-mix(in srgb,#3ba55d 14%,transparent);border:1px solid color-mix(in srgb,#3ba55d 45%,transparent);color:var(--tx,#fff);border-radius:12px;padding:10px 12px;font-size:13.5px;line-height:1.4}
.ra-ok[hidden]{display:none}.ra-ok svg{color:#3ba55d;margin-top:1px}
.ra-ic{width:56px;height:56px;border-radius:50%;margin:2px auto 0;display:flex;align-items:center;justify-content:center;background:color-mix(in srgb,var(--ac,#1f6bff) 18%,transparent);color:var(--ac,#1f6bff)}
.ra-v{display:flex;flex-direction:column;gap:12px;text-align:center}.ra-v h2{margin:0;font-size:21px}.ra-v p{margin:0;color:var(--mu,#9aa3b5);font-size:14px;line-height:1.45}
.ra-mail{color:var(--tx,#fff)!important;font-size:15px!important;overflow-wrap:anywhere}.ra-spam{background:var(--sf2,#232838);border-radius:12px;padding:10px 12px}
.ra-banner{position:fixed;left:0;right:0;bottom:calc(var(--ra-bottom,12px) + env(safe-area-inset-bottom,0px));z-index:2147483000;display:flex;justify-content:center;padding:0 10px;pointer-events:none}
.ra-banner>div{pointer-events:auto;width:100%;max-width:520px;max-height:55vh;overflow:auto;position:relative;background:var(--sf,#1b1f2a);border-radius:12px;box-shadow:0 8px 28px rgba(0,0,0,.45)}
.ra-bx{position:absolute;right:6px;top:6px;border:0;background:transparent;color:var(--mu,#9aa3b5);cursor:pointer;padding:6px;display:flex;z-index:1}
.ra-log{display:flex;flex-direction:column;gap:10px}.ra-log .it{border:1px solid var(--bd,#2c3140);border-radius:12px;padding:10px 12px;font-size:13px;display:flex;flex-direction:column;gap:4px;min-width:0}
.ra-log .it b{overflow-wrap:anywhere}.ra-log .it small{color:var(--mu,#9aa3b5);overflow-wrap:anywhere}
.ra-log pre{margin:4px 0 0;padding:8px;border-radius:8px;background:var(--bg,#12151d);font:12px/1.4 ui-monospace,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;max-height:150px;overflow:auto}
.ra-log .empty{color:var(--mu,#9aa3b5);text-align:center;padding:18px 6px}`;D.head.append(s)})();

/* caixa de erro visível: mensagem + o que fazer + detalhes técnicos + copiar (+ tentar de novo) */
function errBox(){
 const el=D.createElement('div');el.className='ra-err';el.setAttribute('role','alert');el.hidden=true;
 el.innerHTML='<div class="ra-eh">'+icon('alert',18)+'<b data-k="t"></b></div><p data-k="m"></p><p class="ra-todo" data-k="d"></p>'+
  '<div class="ra-acts"><button type="button" class="ra-mini" data-k="rt" hidden>'+icon('refresh',15)+'Tentar de novo</button><button type="button" class="ra-mini" data-k="cp">'+icon('copy',15)+'Copiar erro</button></div>'+
  '<details><summary>Ver detalhes técnicos</summary><pre data-k="w"></pre></details>';
 const g=k=>el.querySelector('[data-k="'+k+'"]');let cur=null;
 g('cp').onclick=async()=>{const ok=await copyText(cur?fmt(cur):'');const b=g('cp');b.innerHTML=icon(ok?'check':'copy',15)+(ok?'Copiado':'Não consegui copiar');setTimeout(()=>{b.innerHTML=icon('copy',15)+'Copiar erro'},1800)};
 return{el,
  show(e,ctx,opt){opt=opt||{};const r=(e&&e.at&&e.title)?e:report(e,ctx,{banner:false});cur=r;
   g('t').textContent=r.title;g('m').textContent=r.msg;g('d').textContent=r.todo;g('w').textContent=r.code+(r.raw?'\n'+r.raw:'')+(r.ctx?'\n(onde: '+r.ctx+')':'');
   const rt=g('rt');rt.hidden=!(opt.retry&&(opt.force||NETWORKY.has(r.code)));
   rt.onclick=()=>{rt.disabled=true;Promise.resolve().then(opt.retry).finally(()=>{rt.disabled=false})};
   el.hidden=false;try{el.scrollIntoView({block:'nearest'})}catch(x){}return r},
  hide(){el.hidden=true;cur=null}}}

/* faixa fixa no topo para erros que acontecem "por trás" (nuvem, rede) */
function banner(r){
 let b=D.getElementById('ra-banner');if(!b){b=D.createElement('div');b.id='ra-banner';b.className='ra-banner';b.innerHTML='<div></div>';(D.body||D.documentElement).append(b)}
 const box=errBox(),host=b.firstChild;host.innerHTML='';const x=D.createElement('button');x.type='button';x.className='ra-bx';x.setAttribute('aria-label','Fechar');x.innerHTML=icon('x',18);x.onclick=()=>b.remove();
 host.append(x,box.el);box.show(r)}

/* ---------- 4. configuração e carregamento do Firebase (com tempo limite) ---------- */
function cfg(){
 const el=D.getElementById('fb-config');
 if(location.protocol=='file:')return{cfg:null,problem:{code:'config/file',message:'protocolo file://'}};
 const t=el?el.textContent.trim():'';
 if(!t)return{cfg:null,problem:{code:'config/empty',message:'#fb-config vazio'}};
 let c;try{c=JSON.parse(t)}catch(e){return{cfg:null,problem:{code:'config/invalid-json',message:String(e.message||e)}}}
 const need=['apiKey','authDomain','projectId','appId'],miss=need.filter(k=>!c||typeof c[k]!='string'||!c[k].trim()||/^(COLE|@@|\.\.\.)/i.test(c[k].trim()));
 if(miss.length)return{cfg:null,problem:{code:'config/incomplete',message:'faltando ou sem preencher: '+miss.join(', ')}};
 return{cfg:c,problem:null}}
const SDKB='https://www.gstatic.com/firebasejs/10.12.5/';
const loadJs=u=>new Promise((ok,no)=>{const s=D.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no({code:'sdk/load-failed',message:'não carregou '+u})};D.head.append(s)});
/* devolve {ok:1,au,fs,user} ou {ok:0,err}. Nunca fica pendurado: passa de "ms" vira erro app/timeout */
function boot(c,o){
 o=o||{};const ms=o.timeout||10000,wantFs=o.firestore!==false;let tm;
 const work=(async()=>{
  if(!(window.firebase&&firebase.app))await loadJs(SDKB+'firebase-app-compat.js');
  const need=[];if(!(firebase.auth))need.push(loadJs(SDKB+'firebase-auth-compat.js'));if(wantFs&&!firebase.firestore)need.push(loadJs(SDKB+'firebase-firestore-compat.js'));
  await Promise.all(need);
  const k={...c};delete k.salvarChat;
  if(!firebase.apps.length)firebase.initializeApp(k);
  const au=firebase.auth();try{au.languageCode='pt-BR'}catch(e){}
  const fs=wantFs?watch(firebase.firestore()):null;
  const user=await new Promise((ok,no)=>{const off=au.onAuthStateChanged(x=>{off();ok(x)},e=>{off();no(e)})});
  return{au,fs,user}})();
 const timer=new Promise((_,no)=>{tm=setTimeout(()=>no({code:'app/timeout',message:'sem resposta em '+Math.round(ms/1000)+' s'}),ms)});
 return Promise.race([work,timer]).then(r=>{clearTimeout(tm);return{ok:1,...r}},e=>{clearTimeout(tm);work.catch(()=>{});report(e,'carregar Firebase',{banner:false});return{ok:0,err:e}})}

/* Firestore vigiado: qualquer erro de leitura/gravação/escuta vira aviso na tela e entra no registro (o app continua recebendo o mesmo erro) */
function watch(fs){
 const tap=(p,c)=>{if(p&&typeof p.then=='function')p.then(null,e=>report(e,c));return p};
 const SUB=['doc','collection','orderBy','limit','where','startAfter','endBefore'],ACT=['set','update','delete','get','add'];
 const wrap=(o,path)=>(!o||typeof o!='object')?o:new Proxy(o,{get(t,k){const v=t[k];if(typeof v!='function')return v;
  if(ACT.includes(k))return(...a)=>tap(v.apply(t,a),'firestore:'+k+' '+path);
  if(k=='onSnapshot')return(...a)=>{a=[...a];const fi=a.findIndex(x=>typeof x=='function'),oe=e=>report(e,'firestore:escuta '+path);
   if(fi>=0&&typeof a[fi+1]!='function')a.splice(fi+1,0,oe);else if(fi<0&&a[0]&&typeof a[0]=='object'&&!a[0].error)a[0]={...a[0],error:oe};return v.apply(t,a)};
  if(SUB.includes(k))return(...a)=>wrap(v.apply(t,a),typeof a[0]=='string'?(path?path+'/':'')+a[0]:path);
  return v.bind(t)}});
 return wrap(fs,'')}

/* ---------- 5. espera de 60 s entre envios de e-mail (continua valendo se recarregar a página) ---------- */
const CDS=60,MEM={};
const hk=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return 'ra_cd_'+(h>>>0).toString(36)};
const cdLeft=k=>{const t=Math.max(+LSg(hk(k))||0,MEM[k]||0);return Math.max(0,Math.ceil((t+CDS*1000-Date.now())/1000))};
const cdStart=k=>{const t=Date.now();MEM[k]=t;LSs(hk(k),String(t))};
/* liga o botão ao relógio: mostra "Reenviar e-mail (45 s)" e só libera quando zera */
function coolBtn(btn,key,label,ico){
 let iv=0,seen=0;const born=Date.now();
 /* o botão pode ainda não estar na página quando é ligado: só para de vez depois de já ter sido visto e sumir */
 const paint=()=>{if(btn.isConnected)seen=1;else if(seen||Date.now()-born>5000){clearInterval(iv);iv=0;return}const s=cdLeft(key);
  if(s>0){btn.disabled=true;btn.innerHTML=icon('refresh',16)+label+' ('+s+' s)'}else{btn.disabled=btn.dataset.busy=='1';btn.innerHTML=icon(ico||'refresh',16)+label;clearInterval(iv);iv=0}};
 const arm=()=>{paint();if(!iv&&cdLeft(key)>0)iv=setInterval(paint,500)};arm();
 return{arm,busy(b){btn.dataset.busy=b?'1':'';if(b)btn.disabled=true;else paint()}}}

/* ---------- 6. telas: Confirme seu e-mail / E-mail enviado ---------- */
function verifyView(o){ /* o:{au,user,sendErr,onDone,onLeave} */
 const w=D.createElement('div');w.className='ra-v';const user=o.user,mail=user.email||'';
 w.innerHTML='<div class="ra-ic">'+icon('mail',28)+'</div><h2>Confirme seu e-mail</h2><p>Enviamos um link de confirmação para:</p><p class="ra-mail"><b data-k="mail"></b></p>'+
  '<p class="ra-spam"><b>Não chegou?</b> Olhe a caixa de <b>spam</b> (lixo eletrônico) e a aba Promoções. Pode levar alguns minutos.</p>'+
  '<div class="ra-ok" data-k="ok" hidden>'+icon('check',18)+'<span data-k="okt"></span></div>'+
  '<button class="lg-go" type="button" data-k="done">'+icon('check',18)+'Já confirmei</button>'+
  '<button class="lg-ghost" type="button" data-k="re"></button>'+
  '<button class="lg-link" type="button" data-k="out">'+icon('out',16)+' Usar outro e-mail / sair</button>';
 const g=k=>w.querySelector('[data-k="'+k+'"]'),box=errBox();g('mail').textContent=mail;g('ok').after(box.el);
 const ck='v:'+user.uid,cb=coolBtn(g('re'),ck,'Reenviar e-mail');let busy=0,dead=0;
 const okMsg=t=>{g('okt').textContent=t;g('ok').hidden=!t};
 if(o.sendErr)box.show(o.sendErr,'enviar e-mail de confirmação',{retry:null});else if(cdLeft(ck)>0)okMsg('E-mail enviado. Confira sua caixa de entrada e o spam.');
 const check=async(silent)=>{if(busy||dead)return;busy=1;if(!silent){g('done').disabled=true;box.hide();okMsg('')}
  try{await user.reload();const u=o.au.currentUser||user;
   if(u.emailVerified){dead=1;try{await u.getIdToken(true)}catch(e){report(e,'atualizar sessão',{banner:false})}await o.onDone(u)}
   else if(!silent)box.show({code:'app/not-verified'},'já confirmei')}
  catch(e){if(!silent||!w._warned){w._warned=1;box.show(e,'checar confirmação',{retry:()=>check(false)})}}
  busy=0;if(!dead)g('done').disabled=false};
 g('done').onclick=()=>check(false);
 g('re').onclick=async()=>{if(cdLeft(ck)>0)return;cb.busy(1);box.hide();okMsg('');
  try{await user.sendEmailVerification();cdStart(ck);okMsg('E-mail reenviado para '+mail+'. Veja também o spam.')}
  catch(e){box.show(e,'reenviar e-mail de confirmação',{retry:null});if(e&&e.code=='auth/too-many-requests')cdStart(ck)}
  cb.busy(0);cb.arm()};
 g('out').onclick=async()=>{dead=1;try{await o.au.signOut()}catch(e){report(e,'sair',{banner:false})}o.onLeave&&o.onLeave()};
 /* confere sozinho a cada 8 s enquanto a tela está aberta */
 const iv=setInterval(()=>{if(!w.isConnected){clearInterval(iv);return}if(!D.hidden)check(true)},8000);
 return w}

function resetView(o){ /* o:{au,email,onBack} */
 const w=D.createElement('div');w.className='ra-v';
 w.innerHTML='<div class="ra-ic">'+icon('mail',28)+'</div><h2>E-mail enviado</h2><p>Se existir uma conta com este e-mail, enviamos o link para criar uma nova senha:</p><p class="ra-mail"><b data-k="mail"></b></p>'+
  '<p class="ra-spam"><b>Não chegou?</b> Olhe a caixa de <b>spam</b> (lixo eletrônico) e a aba Promoções. Pode levar alguns minutos.</p>'+
  '<div class="ra-ok" data-k="ok" hidden>'+icon('check',18)+'<span data-k="okt"></span></div>'+
  '<button class="lg-ghost" type="button" data-k="re"></button><button class="lg-go" type="button" data-k="back">'+icon('key',18)+'Voltar para entrar</button>';
 const g=k=>w.querySelector('[data-k="'+k+'"]'),box=errBox();g('mail').textContent=o.email;g('ok').after(box.el);
 const ck='r:'+o.email.toLowerCase(),cb=coolBtn(g('re'),ck,'Reenviar e-mail');
 g('re').onclick=async()=>{if(cdLeft(ck)>0)return;cb.busy(1);box.hide();g('ok').hidden=true;
  try{await o.au.sendPasswordResetEmail(o.email);cdStart(ck);g('okt').textContent='E-mail reenviado para '+o.email+'.';g('ok').hidden=false}
  catch(e){box.show(e,'reenviar redefinição de senha',{retry:null});if(e&&e.code=='auth/too-many-requests')cdStart(ck)}
  cb.busy(0);cb.arm()};
 g('back').onclick=()=>o.onBack&&o.onBack();return w}

/* ao trocar de tela (formulário → confirmação) volta ao topo, para o título não ficar escondido */
function toTop(el){try{let a=el.parentElement;while(a){if(a.scrollHeight>a.clientHeight+1&&/(auto|scroll)/.test(getComputedStyle(a).overflowY)){a.scrollTop=0}a=a.parentElement}window.scrollTo(0,0)}catch(e){}}
/* ---------- 7. formulário Entrar / Criar conta (o mesmo no app e na landing) ---------- */
/* o:{ready:()=>Promise<{ok,au,err}>, retry:()=>Promise, onDone:async(user,isNew)=>{}, tab:'i'|'c'}  — onDone só roda com e-mail CONFIRMADO */
function authForm(o){
 let mode=o.tab||'i',busy=0,isNew=0;const w=D.createElement('div');w.className='lg-card ra-root';
 const EMAIL=/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
 function form(){
  w.innerHTML='<div class="lg-tabs"><button type="button" data-t="i">Entrar</button><button type="button" data-t="c">Criar conta</button></div><p class="lg-lead" data-k="lead"></p>'+
  '<div class="lg-f"><label>E-mail</label><div class="lg-in">'+icon('mail')+'<input data-k="e" type="email" placeholder="voce@exemplo.com" autocomplete="email" autocapitalize="none" spellcheck="false"></div></div>'+
  '<div class="lg-f"><label>Senha</label><div class="lg-in">'+icon('lock')+'<input data-k="p" type="password" placeholder="Mínimo 6 caracteres" autocomplete="current-password"><button type="button" data-k="v" aria-label="Mostrar senha">'+icon('eye')+'</button></div>'+
  '<div data-k="sx" hidden><div class="lg-bar"><i></i><i></i><i></i><i></i></div><span class="lg-hint" data-k="sl">Use letras, números e um símbolo.</span></div></div>'+
  '<div class="lg-f" data-k="cf" hidden><label>Repita a senha</label><div class="lg-in">'+icon('lock')+'<input data-k="p2" type="password" placeholder="Digite de novo" autocomplete="new-password"></div></div>'+
  '<div data-k="eb"></div><button class="lg-go" type="button" data-k="go"></button><button class="lg-link" type="button" data-k="r">Esqueci a senha</button>';
  const g=k=>w.querySelector('[data-k="'+k+'"]'),tabs=[...w.querySelectorAll('[data-t]')],box=errBox();g('eb').append(box.el);
  const forca=p=>{let s=0;if(p.length>=6)s++;if(p.length>=10)s++;if(/[a-z]/.test(p)&&/[A-Z]/.test(p)||/\d/.test(p)&&/[a-z]/i.test(p))s++;if(/[^\w\s]/.test(p))s++;return p?Math.max(1,s):0};
  const pinta=()=>{const s=forca(g('p').value),cor=['','#e55050','#e0a030','#7bb83d','#3ba55d'][s];g('sx').querySelectorAll('i').forEach((b,i)=>b.style.background=i<s?cor:'');g('sl').textContent=s?['','Fraca','Média','Boa','Forte'][s]:'Use letras, números e um símbolo.'};
  const modo=m=>{mode=m;box.hide();tabs.forEach(b=>b.classList.toggle('on',b.dataset.t==m));const c=m=='c';
   g('cf').hidden=!c;g('sx').hidden=!c;g('p').autocomplete=c?'new-password':'current-password';g('r').hidden=c;
   g('lead').textContent=c?'Crie sua conta grátis em segundos. Vamos enviar um e-mail para você confirmar o endereço.':'Bem-vindo de volta! Entre para recuperar seu perfil, suas tags e suas preferências.';
   g('go').innerHTML=c?icon('user')+'Criar minha conta':icon('key')+'Entrar'};
  tabs.forEach(b=>b.onclick=()=>modo(b.dataset.t));modo(mode);
  g('p').oninput=pinta;g('v').onclick=()=>{const a=g('p').type=='password';g('p').type=a?'text':'password';g('p2').type=a?'text':'password';g('v').innerHTML=icon(a?'eyeoff':'eye')};
  const ready=async()=>{const r=await o.ready();if(!r||!r.ok||!r.au)throw (r&&r.err)||{code:'app/timeout'};return r.au};
  const retry=async()=>{box.hide();const r=await (o.retry?o.retry():o.ready());if(r&&r.ok)box.hide();else box.show((r&&r.err)||{code:'app/timeout'},'carregar Firebase',{retry,force:1})};
  const run=async(ctx,fn)=>{if(busy)return;const e=g('e').value.trim(),p=g('p').value;box.hide();busy=1;[g('go'),g('r')].forEach(b=>b.disabled=true);
   try{const au=await ready();await fn(au,e,p)}catch(x){box.show(x,ctx,{retry,force:!!(x&&(x.code=='app/timeout'||x.code=='sdk/load-failed'))})}
   busy=0;if(w.contains(g('go')))[g('go'),g('r')].forEach(b=>b.disabled=false)};
  g('go').onclick=()=>run(mode=='c'?'cadastro':'login',async(au,e,p)=>{
   if(!e)throw{code:'auth/missing-email'};if(!EMAIL.test(e))throw{code:'auth/invalid-email'};if(!p)throw{code:'auth/missing-password'};
   if(mode=='c'){if(p.length<6)throw{code:'auth/weak-password'};if(p!==g('p2').value)throw{code:'app/passwords-differ'};
    const r=await au.createUserWithEmailAndPassword(e,p);isNew=1;let se=null;
    try{await r.user.sendEmailVerification();cdStart('v:'+r.user.uid)}catch(x){se=x;report(x,'cadastro: enviar e-mail de confirmação',{banner:false})}
    return verify(au,r.user,se)}
   const r=await au.signInWithEmailAndPassword(e,p);let u=r.user;
   if(!u.emailVerified){try{await u.reload()}catch(x){report(x,'login: atualizar usuário',{banner:false})}u=au.currentUser||u}
   if(!u.emailVerified)return verify(au,u,null);
   await o.onDone(u,false)});
  g('r').onclick=()=>run('esqueci a senha',async(au,e)=>{if(!e)throw{code:'auth/missing-email'};if(!EMAIL.test(e))throw{code:'auth/invalid-email'};
   await au.sendPasswordResetEmail(e);cdStart('r:'+e.toLowerCase());w.innerHTML='';w.append(resetView({au,email:e,onBack:()=>{mode='i';form()}}));toTop(w)});
  w.onkeydown=ev=>{if(ev.key=='Enter'&&ev.target&&ev.target.tagName=='INPUT')g('go').click()}};
 function verify(au,user,se){w.onkeydown=null;w.innerHTML='';w.append(verifyView({au,user,sendErr:se,onDone:u=>o.onDone(u,isNew),onLeave:()=>{mode='i';form()}}));toTop(w)}
 form();w.showVerify=(au,user)=>verify(au,user,null);return w}

/* tela cheia de problema (config, rede, timeout): mensagem + detalhes + Tentar de novo */
function errorCard(err,ctx,retry){
 const w=D.createElement('div');w.className='lg-card ra-root';const box=errBox();w.append(box.el);
 box.show(err,ctx);
 const b=D.createElement('button');b.type='button';b.className='lg-go';b.innerHTML=icon('refresh',18)+'Tentar de novo';b.onclick=()=>{b.disabled=true;Promise.resolve(retry?retry():location.reload()).finally(()=>{b.disabled=false})};w.append(b);return w}

/* painel "Registro de erros" (Configurações → Aplicativo) */
function logView(){
 const w=D.createElement('div');w.className='ra-log';
 const paint=()=>{w.innerHTML='';
  if(!LOG.length){const e=D.createElement('div');e.className='empty';e.textContent='Nenhum erro registrado nesta sessão.';w.append(e);return}
  const top=D.createElement('div');top.className='ra-acts';
  const all=D.createElement('button');all.type='button';all.className='ra-mini';all.innerHTML=icon('copy',15)+'Copiar tudo';
  all.onclick=async()=>{const ok=await copyText(LOG.map(fmt).join('\n\n----------\n\n'));all.innerHTML=icon(ok?'check':'copy',15)+(ok?'Copiado':'Não consegui copiar');setTimeout(()=>{all.innerHTML=icon('copy',15)+'Copiar tudo'},1800)};
  const clr=D.createElement('button');clr.type='button';clr.className='ra-mini';clr.innerHTML=icon('x',15)+'Limpar';clr.onclick=()=>{LOG.length=0;paint()};
  top.append(all,clr);w.append(top);
  LOG.forEach(r=>{const it=D.createElement('div');it.className='it';
   it.innerHTML='<b>'+esc(r.title)+'</b><small>'+esc(new Date(r.at).toLocaleString())+' · '+esc(r.ctx||'-')+'</small><span>'+esc(r.msg)+'</span><details><summary>Ver detalhes técnicos</summary><pre>'+esc(fmt(r))+'</pre></details>';w.append(it)})};
 paint();return w}

/* erros que ninguém tratou: entram no registro (JS) e na tela (se forem do Firebase) */
addEventListener('unhandledrejection',ev=>{const e=ev.reason;if(!e)return;const c=String(e.code||'');
 if(/^(auth\/|firestore\/|permission-denied|unavailable|resource-exhausted|deadline-exceeded|unauthenticated|failed-precondition)/.test(c))report(e,'erro sem tratamento');else report(e,'promessa sem tratamento',{banner:false})});
addEventListener('error',ev=>{if(ev&&ev.message&&!/ResizeObserver/.test(ev.message))report({code:'app/js-error',message:ev.message+(ev.filename?' ('+String(ev.filename).split('/').pop()+':'+ev.lineno+')':'')},'script',{banner:false})});

return{icon,esc,norm,report,banner,errBox,errorCard,authForm,verifyView,resetView,logView,cfg,boot,copyText,
 log:()=>LOG.slice(),count:()=>LOG.length,onLog:f=>LIS.push(f),cdLeft,cdStart,NETWORKY}})();
