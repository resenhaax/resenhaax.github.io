#!/usr/bin/env python3
"""Testes da checagem de origem (site oficial x localhost/arquivo salvo). Uso: python3 tools/test/origem.py"""
import os,sys,json,urllib.request
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'etapas.py'),encoding='utf8').read()
exec(src[:src.index('def peer(')])
OF='https://resenhaax.github.io'
def abrir2(br,base,host_map=False):
    ctx=br.new_context(viewport={'width':1280,'height':800},locale='pt-BR')
    pg=ctx.new_page();pg.errs=[];pg.on('pageerror',lambda e:pg.errs.append(str(e)))
    def route(r):
        u=r.request.url
        if u.startswith(BASE):r.continue_()
        elif u.startswith(OF):  # o "site oficial" é servido pela pasta local, sem rede
            b=urllib.request.urlopen(BASE+u[len(OF):].split('#')[0]).read()
            r.fulfill(body=b,content_type='text/html; charset=utf-8' if u.split('?')[0].endswith('.html') or u.rstrip('/').endswith('/app') else 'application/octet-stream')
        elif 'gstatic.com/firebasejs' in u:r.fulfill(body=FAKE if u.endswith('firebase-app-compat.js') else '/* vazio */',content_type='application/javascript')
        else:r.abort()
    pg.route('**/*',route)
    pg.add_init_script("if(!localStorage.getItem('__s')){"+SEED+"localStorage.setItem('mc_p',%s);localStorage.setItem('__s','1')}"%json.dumps(PROF))
    pg.goto(base+'/app/index.html')
    pg.wait_for_function("()=>document.getElementById('app')&&!document.getElementById('app').hidden",timeout=15000)
    pg.wait_for_timeout(800);return pg
STUB="window.__pr=[];RM={peers:()=>window.__pp||[],onPeers(f){},on(){},presence(p){window.__pr.push(p);return Promise.resolve()}}"
def peers(pg,ps):pg.evaluate("p=>window.__pp=p",ps)
def rej(pg,pid):return pg.evaluate("id=>V10.rejects(id)",pid)
def P(pid,v,**pr):return {'peer':pid,'isMe':False,'presence':{'u':'x'+pid,'v':v,**pr}}
with sync_playwright() as p:
    br=p.chromium.launch()
    # --- localhost: barrado
    pg=abrir2(br,BASE);pg.evaluate(STUB);pg.wait_for_timeout(2200)
    ok('localhost: origem = x',pg.evaluate("V10.orig")=='x')
    ok('localhost: tela "Acesso bloqueado" aparece',pg.evaluate("!document.getElementById('blk').hidden"))
    ok('localhost: texto manda para o site oficial','resenhaax.github.io' in pg.evaluate("document.getElementById('blkx').textContent"))
    ok('localhost: não anuncia presença de usuário',not any(('v' in x and x.get('o')=='site') for x in pg.evaluate("window.__pr")))
    # --- site oficial: normal
    pg=abrir2(br,OF);pg.evaluate(STUB);pg.wait_for_timeout(2200)
    ok('site: origem = site',pg.evaluate("V10.orig")=='site',pg.evaluate("V10.orig"))
    ok('site: NÃO bloqueia',pg.evaluate("document.getElementById('blk').hidden"))
    an=[x for x in pg.evaluate("window.__pr") if 'o' in x]
    ok('site: anuncia o="site" junto com versão',an and an[-1]['o']=='site' and an[-1]['v']==pg.evaluate("V10.ver"),an)
    v=pg.evaluate("V10.ver")
    peers(pg,[P('a',v,o='site'),P('b',v),P('c',v,o='x'),P('d',v,o='host'),
              {'peer':'e','isMe':False,'presence':{'u':None,'v':v,'o':'host','srvh':1}},P('f',v-1,o='site'),P('g',v,o='app'),P('h',v,o='https://evil.com')])
    ok('colega do site: aceito',not rej(pg,'a'))
    ok('colega do app (APK): aceito',not rej(pg,'g'))
    ok('colega sem origem (cliente antigo/modificado): rejeitado',rej(pg,'b'))
    ok('colega de localhost/arquivo (o="x"): rejeitado',rej(pg,'c'))
    ok('colega que diz ser "host" mas tem usuário: rejeitado',rej(pg,'d'))
    ok('guia do MineHost (sem usuário): aceita',not rej(pg,'e'))
    ok('versão antiga: rejeitada',rej(pg,'f'))
    ok('origem inventada: rejeitada',rej(pg,'h'))
    ok('site: sem erros de script',not pg.errs,pg.errs)
    br.close()
n=sum(r[1] for r in res);print(f'\n{n}/{len(res)} OK');srv.shutdown();sys.exit(0 if n==len(res) else 1)
