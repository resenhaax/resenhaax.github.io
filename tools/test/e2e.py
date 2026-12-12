#!/usr/bin/env python3
"""Testes de ponta a ponta do Resenha (Playwright + Firebase FALSO). Uso: python3 tools/test/e2e.py [filtro]
Sobe um servidor local em docs/, abre o app em 400 px (celular) e 1280 px (PC), tira capturas em tools/test/capturas/."""
import sys,os,re,json,threading,http.server,socketserver,functools,time
from playwright.sync_api import sync_playwright,expect
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
import shutil,subprocess,tempfile
# testa uma CÓPIA carimbada (como no site de verdade); o projeto não é alterado
TMP=tempfile.mkdtemp(prefix='resenha_e2e_');shutil.copytree(os.path.join(ROOT,'docs'),os.path.join(TMP,'docs'));shutil.copy(os.path.join(ROOT,'stamp.js'),TMP)
subprocess.run(['node','stamp.js'],cwd=TMP,check=True,capture_output=True)
DOCS=os.path.join(TMP,'docs');SHOTS=os.path.join(os.path.dirname(__file__),'capturas');os.makedirs(SHOTS,exist_ok=True)
FAKE=open(os.path.join(os.path.dirname(__file__),'fake-firebase.js'),encoding='utf8').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
H=functools.partial(Q,directory=DOCS)
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),H);PORT=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start()
BASE=f'http://127.0.0.1:{PORT}'
VIEWS={'cel':{'width':400,'height':800},'pc':{'width':1280,'height':800}}
res=[];flt=sys.argv[1] if len(sys.argv)>1 else ''
def ok(name,cond,extra=''):
    res.append((name,bool(cond),extra));print(('  OK   ' if cond else '  FALHOU ')+name+(' — '+str(extra) if (extra and not cond) else ''),flush=True)

def newpage(br,view,mode='fake',cfg=None,flags=None,seed=None,lang='pt-BR'):
    ctx=br.new_context(viewport=VIEWS[view],locale=lang,permissions=['clipboard-read','clipboard-write'])
    pg=ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.errs=errs
    def route(r):
        u=r.request.url
        if u.startswith(BASE):
            if cfg is not None and (u.split('?')[0].endswith('/app/index.html') or u.split('?')[0].rstrip('/').endswith('/app')):
                body=r.fetch().text()
                body=re.sub(r'(<script type="application/json" id="fb-config">)(.*?)(</script>)',lambda m:m.group(1)+cfg+m.group(3),body,count=1,flags=re.S)
                r.fulfill(body=body,content_type='text/html; charset=utf-8')
            else:r.continue_()
        elif 'gstatic.com/firebasejs' in u:
            if mode=='abort':r.abort()
            elif mode=='hang':pass
            else:r.fulfill(body=FAKE if u.endswith('firebase-app-compat.js') else '/* vazio */',content_type='application/javascript')
        else:r.abort()
    pg.route('**/*',route)
    init=''
    if flags is not None:init+=f"if(!localStorage.getItem('__fbflags'))localStorage.setItem('__fbflags',{json.dumps(json.dumps(flags))});"
    if seed:init+="if(!localStorage.getItem('__seeded')){"+seed+"localStorage.setItem('__seeded','1')}"
    if init:pg.add_init_script(init)
    return pg
def shot(pg,name):pg.screenshot(path=os.path.join(SHOTS,name+'.png'))
def noover(pg,sel='body'):
    return pg.evaluate("""()=>{const W=document.documentElement.clientWidth;const bad=[];
      document.querySelectorAll('#fbgate *, .ra-banner *, .sh *, .pg2 *').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>W+1||r.left<-1)){const st=getComputedStyle(e);bad.push(e.tagName+'.'+(e.className&&e.className.baseVal===undefined?e.className:'')+' '+Math.round(r.left)+'-'+Math.round(r.right))}});
      return {scroll:document.documentElement.scrollWidth<=W+1,bad:bad.slice(0,5)}}""")
def want(name):return (not flt) or flt in name

def run():
  with sync_playwright() as p:
    br=p.chromium.launch()
    for v in ('cel','pc'):
      # ---- 1. Firebase vazio / JSON inválido / incompleto
      if want('config'):
        for nome,cfg,cod in [('vazio','','config/empty'),('json-invalido','{"apiKey":"x",}','config/invalid-json'),('incompleto','{"apiKey":"AIza123","projectId":"p"}','config/incomplete')]:
          pg=newpage(br,v,cfg=cfg);pg.goto(BASE+'/app/index.html')
          try:
            pg.wait_for_selector('#fbgate .ra-err',timeout=8000);t=pg.inner_text('#fbgate')
            ok(f'[{v}] config {nome}: erro na tela',('Firebase não configurado' in t) if nome=='vazio' else ('inválida' in t if nome=='json-invalido' else 'incompleta' in t),t[:120])
            pg.click('#fbgate summary');ok(f'[{v}] config {nome}: detalhes mostram o código',cod in pg.inner_text('#fbgate pre'))
            ok(f'[{v}] config {nome}: não abriu o app',pg.evaluate("document.getElementById('app').hidden"))
            o=noover(pg);ok(f'[{v}] config {nome}: sem transbordar',o['scroll'] and not o['bad'],o)
            if nome=='vazio':shot(pg,f'{v}-config-vazio')
          except Exception as e:ok(f'[{v}] config {nome}',False,str(e)[:200])
          pg.context.close()
      # ---- 2. Firebase não carrega / tempo esgotado
      if want('sdk'):
        pg=newpage(br,v,mode='abort');pg.goto(BASE+'/app/index.html')
        try:
          pg.wait_for_selector('#fbgate .ra-err',timeout=8000);t=pg.inner_text('#fbgate')
          ok(f'[{v}] SDK bloqueado: erro + Tentar de novo','Não consegui carregar o Firebase' in t and 'Tentar de novo' in t,t[:150]);shot(pg,f'{v}-sdk-falhou')
        except Exception as e:ok(f'[{v}] SDK bloqueado',False,str(e)[:200])
        pg.context.close()
        pg=newpage(br,v,flags={'authSlow':30000});t0=time.time();pg.goto(BASE+'/app/index.html')
        try:
          pg.wait_for_selector('#fbgate .ra-err',timeout=14000);dt=time.time()-t0;t=pg.inner_text('#fbgate')
          ok(f'[{v}] Firebase sem responder: erro após ~10 s ({dt:.1f}s)','Demorou demais' in t and 9<=dt<=13,t[:120]);shot(pg,f'{v}-timeout')
          pg.click('#fbgate summary');ok(f'[{v}] timeout: detalhe app/timeout','app/timeout' in pg.inner_text('#fbgate pre'))
        except Exception as e:ok(f'[{v}] timeout',False,str(e)[:200])
        pg.context.close()
  
      SEED="localStorage.setItem('__fbusers',JSON.stringify({'ana@x.com':{pw:'123456',uid:'u1',verified:true},'beto@x.com':{pw:'123456',uid:'u2',verified:false}}));"
      def txt(pg,sel='#fbgate'):return pg.inner_text(sel)
      def waitv(pg,sub,sel='#fbgate',t=6000):pg.wait_for_function("([s,x])=>{const e=document.querySelector(s);return e&&e.innerText.includes(x)}",arg=[sel,sub],timeout=t)
      def setflags(pg,f):pg.evaluate("f=>localStorage.setItem('__fbflags',JSON.stringify(f))",f)
      # ---- 3. login: erros
      if want('login'):
        pg=newpage(br,v,flags={},seed=SEED);pg.goto(BASE+'/app/index.html')
        try:
          pg.wait_for_selector('#fbgate [data-k="go"]',timeout=9000);shot(pg,f'{v}-entrar')
          pg.click('[data-k="go"]');waitv(pg,'Falta o e-mail');ok(f'[{v}] login vazio: pede o e-mail',True)
          pg.fill('[data-k="e"]','abc');pg.click('[data-k="go"]');waitv(pg,'E-mail inválido');ok(f'[{v}] login: e-mail inválido',True)
          pg.fill('[data-k="e"]','ana@x.com');pg.fill('[data-k="p"]','errada1');pg.click('[data-k="go"]');waitv(pg,'E-mail ou senha incorretos')
          ok(f'[{v}] senha errada: mensagem + o que fazer','Esqueci a senha' in txt(pg));shot(pg,f'{v}-erro-senha')
          pg.click('#fbgate summary');ok(f'[{v}] senha errada: detalhes técnicos têm o código','auth/invalid-credential' in pg.inner_text('#fbgate pre'))
          pg.click('text=Copiar erro');pg.wait_for_selector('text=Copiado',timeout=3000)
          clip=pg.evaluate("navigator.clipboard.readText()");ok(f'[{v}] Copiar erro coloca o erro na área de transferência','auth/invalid-credential' in clip and 'Resenha' in clip,clip[:80])
          ok(f'[{v}] o texto copiado não vaza a senha','errada1' not in clip)
          o=noover(pg);ok(f'[{v}] login com erro: sem transbordar',o['scroll'] and not o['bad'],o)
          setflags(pg,{'netdown':True});pg.fill('[data-k="p"]','123456');pg.click('[data-k="go"]');waitv(pg,'Sem conexão')
          ok(f'[{v}] erro de rede: mensagem + Tentar de novo',pg.locator('#fbgate .ra-err >> text=Tentar de novo').count()==1);shot(pg,f'{v}-erro-rede')
          setflags(pg,{});pg.fill('[data-k="e"]','beto@x.com');pg.click('[data-k="go"]');waitv(pg,'Confirme seu e-mail')
          ok(f'[{v}] login sem e-mail confirmado cai na tela de confirmação','beto@x.com' in txt(pg) and 'spam' in txt(pg));shot(pg,f'{v}-confirme-email')
          o=noover(pg);ok(f'[{v}] confirmação: sem transbordar',o['scroll'] and not o['bad'],o)
          pg.click('text=Usar outro e-mail / sair');pg.wait_for_selector('[data-k="go"]',timeout=4000);ok(f'[{v}] "Usar outro e-mail / sair" volta ao formulário',pg.evaluate("localStorage.getItem('__fbcur')===null"))
          pg.fill('[data-k="e"]','ana@x.com');pg.fill('[data-k="p"]','123456');pg.click('[data-k="go"]')
          pg.wait_for_function("()=>!document.getElementById('tut').hidden",timeout=12000);ok(f'[{v}] login com e-mail confirmado entra (vai para o perfil)',pg.query_selector('#fbgate') is None)
          ok(f'[{v}] sem erros de script na página',not pg.errs,pg.errs[:2])
        except Exception as e:ok(f'[{v}] login',False,str(e)[:300]);shot(pg,f'{v}-login-FALHA')
        pg.context.close()
      # ---- 4. cadastro + verificação de e-mail
      if want('cadastro'):
        pg=newpage(br,v,flags={},seed=SEED);pg.goto(BASE+'/app/index.html')
        try:
          pg.wait_for_selector('#fbgate [data-k="go"]',timeout=9000);pg.click('[data-t="c"]');shot(pg,f'{v}-criar-conta')
          pg.fill('[data-k="e"]','ana@x.com');pg.fill('[data-k="p"]','abc123');pg.fill('[data-k="p2"]','abc123');pg.click('[data-k="go"]');waitv(pg,'E-mail já cadastrado');ok(f'[{v}] cadastro: e-mail já em uso',True)
          pg.fill('[data-k="e"]','novo@x.com');pg.fill('[data-k="p"]','123');pg.fill('[data-k="p2"]','123');pg.click('[data-k="go"]');waitv(pg,'Senha fraca');ok(f'[{v}] cadastro: senha fraca',True)
          pg.fill('[data-k="p"]','abc123');pg.fill('[data-k="p2"]','diferente');pg.click('[data-k="go"]');waitv(pg,'Senhas diferentes');ok(f'[{v}] cadastro: senhas diferentes',True)
          pg.fill('[data-k="p2"]','abc123');pg.click('[data-k="go"]');waitv(pg,'Confirme seu e-mail')
          ok(f'[{v}] cadastro mostra "Confirme seu e-mail" com o endereço','novo@x.com' in txt(pg))
          sent=pg.evaluate("JSON.parse(localStorage.getItem('__fbsent')||'[]')");ok(f'[{v}] cadastro enviou o e-mail de verificação',['verify','novo@x.com'] in sent,sent)
          b=pg.locator('[data-k="re"]');t=b.inner_text();ok(f'[{v}] reenviar começa travado com contagem (60 s)',b.is_disabled() and re.search(r'\((5\d|60) s\)',t),t)
          shot(pg,f'{v}-verificacao-contagem')
          pg.wait_for_timeout(2200);t2=b.inner_text();ok(f'[{v}] a contagem diminui na tela',t2!=t and re.search(r'\((\d+) s\)',t2),(t,t2))
          pg.reload();waitv(pg,'Confirme seu e-mail',t=9000);ok(f'[{v}] recarregar não zera a espera de 60 s',pg.locator('[data-k="re"]').is_disabled())
          pg.click('[data-k="done"]');waitv(pg,'E-mail ainda não confirmado');ok(f'[{v}] "Já confirmei" sem ter confirmado: avisa',True);shot(pg,f'{v}-ainda-nao-confirmado')
          pg.evaluate("(()=>{const u=JSON.parse(localStorage.__fbusers);u['novo@x.com'].verified=true;localStorage.__fbusers=JSON.stringify(u)})()")
          pg.click('[data-k="done"]');pg.wait_for_function("()=>!document.getElementById('tut').hidden",timeout=12000)
          ok(f'[{v}] depois de confirmar, "Já confirmei" entra e abre a criação de perfil',pg.query_selector('#fbgate') is None)
        except Exception as e:ok(f'[{v}] cadastro',False,str(e)[:300]);shot(pg,f'{v}-cadastro-FALHA')
        pg.context.close()
        # envio do e-mail falha (limite do Firebase): a conta existe, a tela mostra o erro e deixa reenviar
        pg=newpage(br,v,flags={'failSend':'auth/too-many-requests'},seed=SEED);pg.goto(BASE+'/app/index.html')
        try:
          pg.wait_for_selector('#fbgate [data-k="go"]',timeout=9000);pg.click('[data-t="c"]')
          pg.fill('[data-k="e"]','outro@x.com');pg.fill('[data-k="p"]','abc123');pg.fill('[data-k="p2"]','abc123');pg.click('[data-k="go"]');waitv(pg,'Muitas tentativas')
          ok(f'[{v}] e-mail de confirmação falhou: erro visível na própria tela de confirmação','Confirme seu e-mail' in txt(pg));shot(pg,f'{v}-verificacao-erro-envio')
          pg.click('[data-k="re"]');pg.wait_for_function("()=>document.querySelector('[data-k=re]').disabled",timeout=4000);ok(f'[{v}] muitas tentativas: trava o reenvio por 60 s',True)
        except Exception as e:ok(f'[{v}] cadastro falha no envio',False,str(e)[:300])
        pg.context.close()
      # ---- 5. esqueci a senha
      if want('reset'):
        pg=newpage(br,v,flags={},seed=SEED);pg.goto(BASE+'/app/index.html')
        try:
          pg.wait_for_selector('#fbgate [data-k="go"]',timeout=9000)
          pg.click('[data-k="r"]');waitv(pg,'Falta o e-mail');ok(f'[{v}] esqueci a senha sem e-mail: erro visível',True)
          pg.fill('[data-k="e"]','ana@x.com');pg.click('[data-k="r"]');waitv(pg,'E-mail enviado')
          ok(f'[{v}] esqueci a senha: confirmação na tela com o e-mail e aviso de spam','ana@x.com' in txt(pg) and 'spam' in txt(pg));shot(pg,f'{v}-esqueci-senha')
          sent=pg.evaluate("JSON.parse(localStorage.getItem('__fbsent')||'[]')");ok(f'[{v}] esqueci a senha enviou o e-mail',['reset','ana@x.com'] in sent,sent)
          b=pg.locator('[data-k="re"]');ok(f'[{v}] reenvio travado 60 s com contagem',b.is_disabled() and re.search(r'\((5\d|60) s\)',b.inner_text()),b.inner_text())
          o=noover(pg);ok(f'[{v}] esqueci a senha: sem transbordar',o['scroll'] and not o['bad'],o)
          pg.click('text=Voltar para entrar');pg.wait_for_selector('[data-k="go"]');pg.fill('[data-k="e"]','ana@x.com');pg.click('[data-k="r"]');waitv(pg,'E-mail enviado')
          ok(f'[{v}] a espera de 60 s continua valendo ao voltar e pedir de novo',pg.locator('[data-k="re"]').is_disabled())
        except Exception as e:ok(f'[{v}] reset',False,str(e)[:300]);shot(pg,f'{v}-reset-FALHA')
        pg.context.close()
      # ---- 6. conta não confirmada com perfil local: o app NÃO abre
      if want('naoverificado'):
        PROF=json.dumps({"user":"beto","nome":"Beto","mc":"beto","mcB":"","mcJ":"beto","edition":"Java","tags":["player"],"theme":"dark","btn":"lado","teste":"0","avatar":""})
        pg=newpage(br,v,flags={},seed=SEED+"localStorage.setItem('__fbcur','beto@x.com');localStorage.setItem('mc_p',%s);"%json.dumps(PROF));pg.goto(BASE+'/app/index.html')
        try:
          waitv(pg,'Confirme seu e-mail',t=10000);ok(f'[{v}] conta não confirmada + perfil local: mostra confirmação',True)
          ok(f'[{v}] ...e o app não abriu',pg.evaluate("document.getElementById('app').hidden"))
        except Exception as e:ok(f'[{v}] não verificado',False,str(e)[:300])
        pg.context.close()
      # ---- 7. Firestore negado -> aviso visível + Registro de erros
      if want('firestore'):
        PROF=json.dumps({"user":"ana","nome":"Ana","mc":"ana","mcB":"","mcJ":"ana","edition":"Java","tags":["player"],"theme":"dark","btn":"lado","teste":"0","avatar":""})
        pg=newpage(br,v,flags={'fsDeny':True},seed=SEED+"localStorage.setItem('__fbcur','ana@x.com');localStorage.setItem('mc_p',%s);"%json.dumps(PROF));pg.goto(BASE+'/app/index.html')
        try:
          pg.wait_for_selector('.ra-banner .ra-err',timeout=12000);t=pg.inner_text('.ra-banner')
          ok(f'[{v}] Firestore permission-denied: caixa visível com mensagem e o que fazer','Sem permissão no banco' in t and 'regras do Firestore' in t,t[:120]);shot(pg,f'{v}-firestore-negado')
          pg.click('.ra-banner summary');ok(f'[{v}] Firestore negado: detalhes técnicos',('permission-denied' in pg.inner_text('.ra-banner pre')))
          o=noover(pg);ok(f'[{v}] aviso do Firestore: sem transbordar',o['scroll'] and not o['bad'],o)
          pg.click('.ra-bx')
          if pg.locator('text=Salvar escolhas').count():pg.click('text=Salvar escolhas')  # assistente de primeiro uso cobre o cabeçalho
          pg.locator('#hdr button').last.click()
          if pg.locator('text=Registro de erros').count()==0 and pg.get_by_text('Dados',exact=True).count():pg.get_by_text('Dados',exact=True).first.click()  # configurações têm abas
          pg.wait_for_selector('text=Registro de erros',timeout=4000);pg.click('text=Registro de erros')
          pg.wait_for_selector('.ra-log .it',timeout=4000);n=pg.locator('.ra-log .it').count();ok(f'[{v}] Registro de erros lista os erros guardados ({n})',n>=1 and n<=20)
          shot(pg,f'{v}-registro-erros');o=noover(pg);ok(f'[{v}] Registro de erros: sem transbordar',o['scroll'] and not o['bad'],o)
          pg.click('text=Copiar tudo');pg.wait_for_selector('text=Copiado',timeout=3000);clip=pg.evaluate("navigator.clipboard.readText()");ok(f'[{v}] "Copiar tudo" copia o registro','permission-denied' in clip,clip[:60])
        except Exception as e:ok(f'[{v}] firestore',False,str(e)[:300]);shot(pg,f'{v}-firestore-FALHA')
        pg.context.close()

    br.close()
run()
srv.shutdown()
bad=[r for r in res if not r[1]]
print(f'\n{len(res)-len(bad)}/{len(res)} verificações OK'+(' — FALHAS: '+', '.join(r[0] for r in bad) if bad else ''))
sys.exit(1 if bad else 0)
