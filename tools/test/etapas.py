#!/usr/bin/env python3
"""Testes das etapas de chat/conectividade/interface. Uso: python3 tools/test/etapas.py [filtro]
Abre o app (Firebase FALSO) já logado, com PEERS/SRVST simulados."""
import sys,os,re,json,threading,http.server,socketserver,functools,shutil,subprocess,tempfile
from playwright.sync_api import sync_playwright
ROOT=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))
SRC=os.environ.get('RESENHA_DOCS',os.path.join(ROOT,'docs'))
TMP=tempfile.mkdtemp(prefix='resenha_et_');shutil.copytree(SRC,os.path.join(TMP,'docs'));shutil.copy(os.path.join(ROOT,'stamp.js'),TMP)
subprocess.run(['node','stamp.js'],cwd=TMP,check=True,capture_output=True)
DOCS=os.path.join(TMP,'docs')
FAKE=open(os.path.join(os.path.dirname(__file__),'fake-firebase.js'),encoding='utf8').read()
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
socketserver.TCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),functools.partial(Q,directory=DOCS));PORT=srv.server_address[1]
threading.Thread(target=srv.serve_forever,daemon=True).start();BASE=f'http://127.0.0.1:{PORT}'
res=[];flt=sys.argv[1] if len(sys.argv)>1 else ''
def ok(n,c,x=''):
    res.append((n,bool(c)));print(('  OK     ' if c else '  FALHOU ')+n+(' — '+str(x) if (x and not c) else ''),flush=True)
SEED="localStorage.setItem('__fbusers',JSON.stringify({'ana@x.com':{pw:'123456',uid:'u1',verified:true}}));localStorage.setItem('__fbcur','ana@x.com');"
PROF=json.dumps({"user":"ana","nome":"Ana","mc":"ana","mcB":"","mcJ":"ana","edition":"Java","tags":["player"],"theme":"dark","btn":"lado","teste":"0","avatar":""})
def abrir(br,w=400,h=800,query=''):
    ctx=br.new_context(viewport={'width':w,'height':h},locale='pt-BR',permissions=['clipboard-read','clipboard-write'])
    pg=ctx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    def route(r):
        u=r.request.url
        if u.startswith(BASE):r.continue_()
        elif 'gstatic.com/firebasejs' in u:r.fulfill(body=FAKE if u.endswith('firebase-app-compat.js') else '/* vazio */',content_type='application/javascript')
        else:r.abort()
    pg.route('**/*',route)
    pg.add_init_script("if(!localStorage.getItem('__s')){"+SEED+"localStorage.setItem('mc_p',%s);localStorage.setItem('__s','1')}"%json.dumps(PROF))
    pg.goto(BASE+'/app/index.html'+query)
    pg.wait_for_function("()=>document.getElementById('app')&&!document.getElementById('app').hidden&&document.querySelector('#cbar')",timeout=15000)
    pg.wait_for_timeout(600);return pg
def peer(pid,u,**pr):return {'peer':pid,'isMe':False,'presence':{'u':u,**pr}}
def setp(pg,peers,srv=None):
    pg.evaluate("([ps,s])=>{PEERS.length=0;ps.forEach(p=>PEERS.push(p));if(s!==null)window.SRVST=s?{on:true,since:Date.now()-65000,at:Date.now()}:{on:false,since:Date.now(),at:Date.now()}}",[peers,srv])
def bar(pg):return pg.evaluate("()=>{const b=document.getElementById('cbar');return {on:b.classList.contains('on'),vis:getComputedStyle(b).display!='none',t:b.innerText}}")
def want(n):return (not flt) or flt in n

def etapa1(br,w):
    V=f'[{w}px] '
    pg=abrir(br,w)
    H="()=>document.getElementById('cbar').classList.contains('on')"
    # --- A) Geral, servidor ligado, ninguém em call: SEM barra azul de proximidade
    setp(pg,[],True);pg.wait_for_timeout(1300)
    b=bar(pg);ok(V+'Geral + servidor ligado + ninguém em call: nenhuma barra',not b['on'],b)
    # --- B) Geral: 2 na proximidade + 1 na normal => só a normal (1 pessoa)
    ps=[peer('a','bia',call='p',pn='bia'),peer('b','caio',call='p',pn='caio'),peer('c','duda',call='n')]
    setp(pg,ps,True);pg.wait_for_timeout(1300);b=bar(pg)
    ok(V+'Geral: barra mostra só a call normal',b['on'] and 'proximidade' not in b['t'] and '1 pessoa' in b['t'] and 'Call ativa' in b['t'],b)
    av=pg.evaluate("()=>document.querySelectorAll('#cbar .stk img').length")
    ok(V+'Geral: bolinhas só da call normal (1)',av==1,av)
    # --- C) canal Servidor com servidor ligado: barra azul de proximidade, só 'p'
    pg.evaluate("window.mcPriv('')")
    pg.wait_for_timeout(1400);b=bar(pg)
    ok(V+'canal Servidor: abriu',pg.evaluate("window.CHN")=='mc')
    ok(V+'canal Servidor: barra de proximidade com 2 pessoas',b['on'] and 'proximidade' in b['t'] and '2 pessoas' in b['t'],b)
    av=pg.evaluate("()=>document.querySelectorAll('#cbar .stk img').length")
    ok(V+'canal Servidor: bolinhas só da proximidade (2)',av==2,av)
    # --- C2) canal Servidor, ninguém na proximidade: barra azul "aberta · servidor ligado"
    setp(pg,[peer('c','duda',call='n')],True);pg.wait_for_timeout(1300);b=bar(pg)
    ok(V+'canal Servidor vazio: barra azul ativa (servidor ligado)',b['on'] and 'servidor ligado' in b['t'] and 'duda' not in b['t'],b)
    # --- D) servidor desligado com canal Servidor aberto: volta ao Geral e bloqueia
    setp(pg,[],False);pg.wait_for_timeout(2200)
    ok(V+'servidor desligou: saiu do canal Servidor',pg.evaluate("window.CHN")=='g',pg.evaluate("window.CHN"))
    pg.evaluate("window.mcPriv('')");pg.wait_for_timeout(300)
    ok(V+'servidor desligado: canal Servidor inacessível',pg.evaluate("window.CHN")=='g')
    dis=pg.evaluate("()=>{const b=document.querySelector('#pcs [data-a=mc]');return b&&(b.disabled||b.classList.contains('off')||b.getAttribute('aria-disabled')=='true')}")
    ok(V+'servidor desligado: botão Servidor do menu desabilitado',dis)
    b=bar(pg);ok(V+'servidor desligado: sem barra',not b['on'],b)
    # --- E) bolinha azul piscando quando ligado
    setp(pg,[],True);pg.wait_for_timeout(1300)
    dot=pg.evaluate("()=>{const b=document.querySelector('#pcs [data-a=mc]');if(!b)return null;const s=getComputedStyle(b,'::before');return{c:s.content,anim:s.animationName,bg:s.backgroundColor}}")
    ok(V+'servidor ligado: bolinha azul piscando no canal Servidor',dot and dot['c'] not in ('none','normal') and dot['anim'] not in ('none','') ,dot)
    setp(pg,[],False);pg.wait_for_timeout(1300)
    dot=pg.evaluate("()=>{const b=document.querySelector('#pcs [data-a=mc]');const s=getComputedStyle(b,'::before');return{c:s.content,anim:s.animationName}}")
    ok(V+'servidor desligado: sem bolinha',dot['c'] in ('none','normal') or dot['anim']=='none',dot)
    # --- F) SRV_ON e SRVST.on são a MESMA fonte + subtítulo coerente
    setp(pg,[],False)
    pg.evaluate("incoming({id:'k1',u:'dono',t:Date.now(),type:'text',x:'\\u2063SRV:'+JSON.stringify({n:'MeuServ',j:'1.2.3.4',b:''})})")
    pg.wait_for_timeout(900)
    ok(V+'cartão "servidor ligou" velho NÃO liga SRV_ON com servidor desligado',pg.evaluate("window.SRV_ON")==0,pg.evaluate("window.SRV_ON"))
    pg.wait_for_timeout(900);sub=pg.evaluate("document.getElementById('inf25')&&document.getElementById('inf25').textContent")
    ok(V+'subtítulo: servidor desligado',sub and 'servidor desligado' in sub,sub)
    setp(pg,[],True);pg.wait_for_timeout(1000);sub=pg.evaluate("document.getElementById('inf25').textContent")
    ok(V+'subtítulo: servidor ligado e SRV_ON=1',('servidor ligado' in sub) and pg.evaluate("window.SRV_ON")==1,sub)
    # --- G) aviso srv: só o host
    setp(pg,[peer('x','intruso',call='n'),peer('h','dono',srvh=1)],False)
    pg.evaluate("window.srvRx&&window.srvRx({peer:'x',isMe:false,data:{on:true,since:Date.now()}})");pg.wait_for_timeout(200)
    ok(V+'aviso "servidor ligou" de quem NÃO é host é ignorado',pg.evaluate("!(window.SRVST&&SRVST.on)")and pg.evaluate("typeof window.srvRx")=='function')
    pg.evaluate("window.srvRx({peer:'h',isMe:false,data:{on:true,since:Date.now()}})");pg.wait_for_timeout(200)
    ok(V+'aviso "servidor ligou" do host é aceito',pg.evaluate("!!(window.SRVST&&SRVST.on)"))
    pg.evaluate("window.srvRx({peer:'x',isMe:false,data:{on:false}})");pg.wait_for_timeout(200)
    ok(V+'aviso "desligou" de quem NÃO é host é ignorado',pg.evaluate("!!(window.SRVST&&SRVST.on)"))
    pg.evaluate("window.srvRx({peer:'h',isMe:false,data:{on:false}})");pg.wait_for_timeout(200)
    ok(V+'aviso "desligou" do host é aceito',pg.evaluate("!(window.SRVST&&SRVST.on)"))
    # cartão forjado (SRV:) vindo de quem não é host é descartado
    pg.evaluate("S.m=[]");pg.evaluate("incoming({id:'k2',u:'intruso',t:Date.now(),type:'text',x:'\\u2063SRV:'+JSON.stringify({n:'FALSO',j:'6.6.6.6',b:''})})")
    ok(V+'cartão "servidor" forjado por não-host é descartado',pg.evaluate("!S.m.some(m=>m.id=='k2')"))
    # --- H) toque de proximidade
    setp(pg,[peer('x','bia',call='p')],False)
    pg.evaluate("incoming({id:'r1',u:'bia',t:Date.now(),type:'call',cm:'p'})");pg.wait_for_timeout(400)
    ok(V+'servidor desligado: toque de proximidade NÃO toca',pg.evaluate("!document.querySelector('#ring25,#top25')"))
    pg.evaluate("incoming({id:'r2',u:'bia',t:Date.now(),type:'call',cm:'n'})");pg.wait_for_timeout(400)
    ok(V+'call normal continua tocando',pg.evaluate("!!document.querySelector('#ring25,#top25')"))
    # iniciar proximidade com servidor desligado: bloqueado e sem enviar 'call'
    pg.evaluate("document.querySelectorAll('#ring25,#top25').forEach(e=>e.remove())")
    r=pg.evaluate("(async()=>{window.SRVST={on:false,since:Date.now(),at:Date.now()-5000};const n=S.m.length;await go('p');return {inc:typeof INCALL!='undefined'&&INCALL,calls:S.m.filter(m=>m.type=='call'&&m.cm=='p'&&m.u=='ana').length}})()")
    ok(V+'servidor desligado: não inicia call de proximidade nem manda toque',(not r['inc']) and r['calls']==0,r)
    ok(V+'sem erros de script',not pg.errs,pg.errs[:2])
    pg.context.close()

if __name__=='__main__':
    with sync_playwright() as p:
        br=p.chromium.launch()
        for w in (400,1280):
            if want('etapa1'):etapa1(br,w)
        br.close()
    f=[n for n,c in res if not c];print(f'\n{len(res)-len(f)}/{len(res)} OK'+((' — FALHAS: '+'; '.join(f)) if f else ''));sys.exit(1 if f else 0)
