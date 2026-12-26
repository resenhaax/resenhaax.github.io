/* @@JS_PRIVADA — o adm chama uma pessoa para uma call só dos dois. */
(()=>{
const ADM='spoofzinho';let ligado=null,tela=null,esperando=null,ativa=0;
const fechar=()=>{tela?.remove();tela=null};
const emit=(para,d)=>RM&&RM.emit('privada',{para,...d});
const bt=(t,fn)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=t;b.onclick=fn;return b};
async function entrar(id,par){fechar();if(INCALL)hang();window.PRIV=par;window.ATUALIZANDO=0;CM=id;await startCall();if(!INCALL){window.PRIV=null;CM='n';window.avisaPriv(par)}else ativa=1}
const peerDe=u=>(PEERS.find(p=>!p.isMe&&p.presence&&p.presence.u==u)||{}).peer;
window.avisaPriv=u=>emit(peerDe(u),{fim:1});
window.voltarPrivada=(id,u)=>entrar(id,u);
function escolher(){const w=document.createElement('div');w.className='cpk';
 PEERS.filter(p=>!p.isMe&&p.presence&&p.presence.u).forEach(p=>w.append(bt('@'+p.presence.u,()=>{document.querySelector('#sheet').hidden=true;esperando={par:p.peer,id:'x'+crypto.randomUUID()};emit(p.peer,{convite:esperando.id});toast('Convite enviado para @'+p.presence.u)})));
 if(!w.children.length)return toast('Ninguém online agora');sheet('Sala privada com quem?',w)}
function recebe(e){const d=e&&e.data;if(e.isMe||!d||d.para!==myPeer())return;const p=PEERS.find(x=>x.peer==e.peer),u=p&&p.presence&&p.presence.u;
 if(d.convite){if(u!==ADM||typeof d.convite!='string'||d.convite[0]!='x')return;fechar();
  tela=document.createElement('div');tela.style.cssText='position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:20px;text-align:center;background:#17131ff5;color:#fff;font-family:inherit';
  const img=document.createElement('img');img.src=av(u);img.alt='';img.style.cssText='width:120px;height:120px;border-radius:50%;object-fit:cover';
  const h=document.createElement('h2');h.textContent='@'+u+' quer conversar com você numa sala privada. Aceita?';
  tela.append(img,h,bt('Aceitar',()=>{emit(e.peer,{sim:d.convite});entrar(d.convite,u)}),bt('Recusar',()=>{emit(e.peer,{nao:1});fechar()}));document.body.append(tela)}
 else if(esperando&&e.peer==esperando.par){if(d.sim===esperando.id){entrar(esperando.id,u);esperando=null}else if(d.nao){esperando=null;toast('@'+u+' recusou o convite')}}
 if(d.fim&&u===window.PRIV&&INCALL)hang()}
const fab=bt('',escolher);fab.innerHTML=(window.CADEADO||'')+'<span>Sala privada</span>';fab.style.cssText='gap:6px;align-items:center;position:fixed;right:10px;bottom:150px;z-index:40;display:none';document.body.append(fab);
setInterval(()=>{try{if(RM&&RM.on&&ligado!==RM){ligado=RM;RM.on('privada',recebe)}fab.style.display=RM&&S.p&&S.p.user==ADM&&!INCALL?'flex':'none';if(ativa&&!INCALL){ativa=0;if(window.ATUALIZANDO)return;window.avisaPriv(window.PRIV);window.PRIV=null;CM='n'}}catch(e){}},500);
})();
