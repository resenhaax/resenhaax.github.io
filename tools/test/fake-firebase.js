/* Firebase FALSO, só para testes automáticos (Playwright). Imita a API "compat" que o Resenha usa.
   Controle pelos flags em localStorage.__fbflags (JSON): netdown, failSend, fsDeny, failReload, slow, authSlow (ms de atraso ao iniciar), authInitFail.
   Usuários e documentos ficam em localStorage (__fbusers, __fbdocs) para sobreviverem a recarregar a página. */
(function(){
 const J=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'')||d}catch(e){return d}};
 const flags=()=>J('__fbflags',{}),users=()=>J('__fbusers',{}),docs=()=>J('__fbdocs',{});
 const putU=u=>localStorage.setItem('__fbusers',JSON.stringify(u)),putD=d=>localStorage.setItem('__fbdocs',JSON.stringify(d));
 const err=(code,m)=>Object.assign(new Error(m||('Firebase: Error ('+code+').')),{code,name:'FirebaseError'});
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 window.__sent=window.__sent||[];
 const net=async()=>{const f=flags();if(f.slow)await wait(f.slow);if(f.netdown)throw err('auth/network-request-failed')};
 const user=email=>{const U=users()[email];if(!U)return null;
  return{uid:U.uid,email,get emailVerified(){return !!(users()[email]||{}).verified},
   async reload(){if(flags().failReload)throw err('auth/network-request-failed');},
   async sendEmailVerification(){await net();if(flags().failSend)throw err(flags().failSend);window.__sent.push(['verify',email]);localStorage.setItem('__fbsent',JSON.stringify(window.__sent))},
   async getIdToken(){return 'tok'}}};
 let lis=[];const cur=()=>{const e=localStorage.getItem('__fbcur');return e?user(e):null};
 const auth={languageCode:null,get currentUser(){return cur()},
  onAuthStateChanged(cb,ecb){setTimeout(()=>{if(flags().authInitFail)ecb&&ecb(err('auth/internal-error'));else cb(cur())},5+(flags().authSlow||0));lis.push(cb);return()=>{}},
  async createUserWithEmailAndPassword(e,p){await net();const U=users();if(U[e])throw err('auth/email-already-in-use');U[e]={pw:p,uid:'uid_'+Object.keys(U).length+'_'+e.length,verified:false};putU(U);localStorage.setItem('__fbcur',e);return{user:user(e)}},
  async signInWithEmailAndPassword(e,p){await net();const U=users()[e];if(!U||U.pw!==p)throw err('auth/invalid-credential');if(U.disabled)throw err('auth/user-disabled');localStorage.setItem('__fbcur',e);return{user:user(e)}},
  async sendPasswordResetEmail(e){await net();if(flags().failSend)throw err(flags().failSend);window.__sent.push(['reset',e]);localStorage.setItem('__fbsent',JSON.stringify(window.__sent))},
  async signOut(){localStorage.removeItem('__fbcur')}};
 /* Firestore falso */
 const mkDoc=path=>({id:path.split('/').pop(),path,
  async get(){if(flags().fsDeny)throw err('permission-denied','Missing or insufficient permissions.');const d=docs()[path];return{exists:!!d,data:()=>d,id:path.split('/').pop()}},
  async set(v){if(flags().fsDeny)throw err('permission-denied','Missing or insufficient permissions.');const d=docs();d[path]=v;putD(d)},
  async update(v){if(flags().fsDeny)throw err('permission-denied','Missing or insufficient permissions.');const d=docs();d[path]={...(d[path]||{}),...v};putD(d)},
  async delete(){if(flags().fsDeny)throw err('permission-denied','Missing or insufficient permissions.');const d=docs();delete d[path];putD(d)},
  onSnapshot(a,b){const ecb=typeof b=='function'?b:null;if(flags().fsDeny){setTimeout(()=>ecb&&ecb(err('permission-denied')),5)}return()=>{}}});
 const mkCol=path=>{const q={doc:id=>mkDoc(path+'/'+id),orderBy:()=>q,limit:()=>q,where:()=>q,
  async add(v){return mkDoc(path+'/'+Math.random().toString(36).slice(2))},
  async get(){return{docs:[],empty:true,forEach(){}}},
  onSnapshot(a,b){const ecb=typeof b=='function'?b:null;if(flags().fsDeny){setTimeout(()=>ecb&&ecb(err('permission-denied')),5)}return()=>{}}};return q};
 const fs={doc:mkDoc,collection:mkCol,batch:()=>({set(){},commit:async()=>{}})};
 const f={apps:[],initializeApp(c){f.apps.push(c);window.__fbcfg=c;return{}},app:()=>({}),auth:()=>auth,firestore:Object.assign(()=>fs,{FieldValue:{serverTimestamp:()=>({_ts:1})}})};
 window.firebase=f;
})();
