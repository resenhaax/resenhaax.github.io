
/* Menu da call -> Filtros: efeito na voz e economia de dados. */
const ler=(k,d)=>{try{return localStorage.getItem(k)??d}catch(e){return d}};
const gravar=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
window.VOZ=ler('rs_voz','normal');
/* sem escolha salva, segue o "economia de dados" do próprio aparelho */
window.ECO=ler('rs_eco',navigator.connection&&navigator.connection.saveData?'1':'0')=='1';
const VOZES=[['normal','Normal','Sua voz sem efeito'],['radio','Rádio','Som de walkie-talkie'],['abafada','Abafada','Como se falasse de outro cômodo'],['eco','Eco','Repete como numa caverna'],['robo','Robô','Voz metálica']];
/* liga o efeito entre o limitador e a saída do microfone; devolve como desligar */
window.filtroVoz=(ac,de,para)=>{let nos=[],osc=null;
 const aplicar=tipo=>{try{de.disconnect()}catch(e){}nos.forEach(n=>{try{n.disconnect()}catch(e){}});if(osc){try{osc.stop();osc.disconnect()}catch(e){}osc=null}nos=[];
  const novo=(C,o)=>{const n=new C(ac,o);nos.push(n);return n},serie=(...l)=>l.reduce((x,y)=>(x.connect(y),y));
  if(tipo=='radio')serie(de,novo(BiquadFilterNode,{type:'highpass',frequency:600}),novo(BiquadFilterNode,{type:'lowpass',frequency:2600}),novo(GainNode,{gain:1.6}),para);
  else if(tipo=='abafada')serie(de,novo(BiquadFilterNode,{type:'lowpass',frequency:650}),novo(GainNode,{gain:1.3}),para);
  else if(tipo=='eco'){const d=novo(DelayNode,{delayTime:.18}),r=novo(GainNode,{gain:.35});de.connect(para);serie(de,d,r,d);r.connect(para)}
  else if(tipo=='robo'){const g=novo(GainNode,{gain:0});osc=new OscillatorNode(ac,{frequency:55,type:'square'});osc.connect(g.gain);osc.start();serie(de,g,para)}
  else de.connect(para)};
 aplicar(window.VOZ);return aplicar};
window.abrirFiltros=()=>{const w=document.createElement('div');w.className='cpk';
 const titulo=t=>{const s=document.createElement('small');s.className='mu';s.textContent=t;w.append(s)};
 const opcao=(nome,desc,ativo,acao)=>{const b=document.createElement('button');b.className='btn'+(ativo?' pr':'');b.setAttribute('aria-pressed',ativo);b.innerHTML=`<span><b>${nome}</b><small>${desc}</small></span>`;b.onclick=acao;w.append(b)};
 titulo('Filtro de voz');
 VOZES.forEach(([k,n,d])=>opcao(n,d,k==window.VOZ,()=>{if(LEVE)return toast('Filtros de voz: só no PC');window.VOZ=k;gravar('rs_voz',k);MIC&&MIC.filtro&&MIC.filtro(k);abrirFiltros();toast('Voz: '+n)}));
 titulo('Qualidade');
 [['alta','Alta','Todos os efeitos, tela em até 1080p'],['media','Média','Luz parada, tela em até 720p'],['leve','Desempenho','Sem efeitos, tela em 720p a 15 quadros']].forEach(([k,n,d])=>opcao(n,d,window.QUAL&&k==QUAL.get(),()=>{QUAL.set(k);abrirFiltros();toast('Qualidade: '+n)}));
 opcao('Desempenho automático: '+(window.AUTODES?'ligado':'desligado'),'Opcional. Se o aparelho ficar lento, reduz a qualidade e desliga melhorias de imagem.',window.AUTODES,()=>{const v=!window.AUTODES;QUAL.auto(v);abrirFiltros();toast('Desempenho automático '+(v?'ligado':'desligado'))});
 titulo('Internet');
 opcao('Economia de dados: '+(window.ECO?'ligada':'desligada'),'Envia áudio e vídeo mais leves. A câmera perde qualidade.',window.ECO,()=>{window.ECO=!window.ECO;gravar('rs_eco',window.ECO?'1':'0');window.ajustaEnvio&&ajustaEnvio();abrirFiltros();toast('Economia de dados '+(window.ECO?'ligada':'desligada'))});
 sheet('Filtros',w)};
