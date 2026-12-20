/* Injeta tools/auth-core.js nos HTMLs entre os marcadores AUTH_CORE_BEGIN / AUTH_CORE_END.
   Uso: node tools/sync-auth.js          (grava)
        node tools/sync-auth.js check    (só confere; sai com erro se algum HTML estiver fora de sincronia) */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),core=fs.readFileSync(path.join(__dirname,'auth-core.js'),'utf8').replace(/\r\n/g,'\n').trimEnd();
const B='/*@@AUTH_CORE_BEGIN*/',E='/*@@AUTH_CORE_END*/',check=process.argv[2]==='check';
let bad=0;
for(const f of ['docs/app/index.html','docs/index.html']){
 const p=path.join(root,f);if(!fs.existsSync(p))continue;
 const t=fs.readFileSync(p,'utf8'),i=t.indexOf(B),j=t.indexOf(E);
 if(i<0||j<0){console.log('sem marcadores em',f);bad=1;continue}
 /* função de substituição: evita que "$&" e "$1" do código sejam lidos como padrões */
 const n=t.slice(0,i+B.length)+'\n'+core+'\n'+t.slice(j);
 if(n===t){console.log('em dia  ',f);continue}
 if(check){console.log('FORA DE SINCRONIA',f);bad=1;continue}
 fs.writeFileSync(p,n);console.log('atualizado',f)}
process.exit(bad);
