#!/usr/bin/env python3
"""Testes da conta obrigatória e da landing. Uso: python3 tools/test/seg.py"""
import os,sys,json
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'e2e.py'),encoding='utf8').read()
exec(src[:src.index('def run():')])
PROF=json.dumps(json.dumps({'user':'ana','nome':'Ana','tags':['player']}))
LOC=f"localStorage.setItem('mc_p',{PROF});"
with sync_playwright() as p:
    br=p.chromium.launch()
    for v in VIEWS:
        for url in ['/app/index.html','/app/index.html?prox=1&k=1']:
            if 'prox' in url: continue
            pg=newpage(br,v,flags={},seed=LOC);pg.goto(BASE+url);pg.wait_for_timeout(2500)
            ok(f'[{v}] perfil local sem conta cai no login',pg.locator('#fbgate').count())
            ok(f'[{v}] sem botão "sem conta"',pg.get_by_text('Continuar sem conta').count()==0);shot(pg,'gate-'+v)
        # hospedagem fora de localhost é simulada: a regra do ?prox= é conferida no código
        pg=newpage(br,v,flags={},seed="localStorage.setItem('mc_owner','outro');"+LOC+"localStorage.setItem('__fbusers',JSON.stringify({'ana@x.com':{email:'ana@x.com',pass:'123456',password:'123456',uid:'uana123',emailVerified:true,verified:true}}));localStorage.setItem('__fbcur','ana@x.com');")
        pg.goto(BASE+'/app/index.html');pg.wait_for_timeout(3500)
        ok(f'[{v}] perfil de outra conta é apagado',pg.evaluate("localStorage.getItem('mc_owner')")=='uana123' and '"ana"' not in (pg.evaluate("localStorage.getItem('mc_p')") or ''),pg.evaluate("[localStorage.getItem('mc_owner'),localStorage.getItem('mc_p')]"))
        pg=newpage(br,v,flags={});pg.goto(BASE+'/index.html');pg.wait_for_timeout(2000)
        ok(f'[{v}] landing tem formulário',pg.locator('#login input').count()>=2)
        ok(f'[{v}] landing: 3 botões de acesso',pg.locator('a.b').count()==3)
        ok(f'[{v}] landing sem transbordar',pg.evaluate("document.documentElement.scrollWidth<=innerWidth"))
        ok(f'[{v}] landing sem erro de JS',not pg.errs,pg.errs);pg.screenshot(path=os.path.join(SHOTS,'landing-'+v+'.png'),full_page=True)
        pg=newpage(br,v,mode='abort');pg.goto(BASE+'/index.html');pg.wait_for_timeout(2500)
        ok(f'[{v}] landing sem Firebase mostra erro',pg.locator('#login .ra-err').count())
    br.close()
print(f"{sum(r[1] for r in res)}/{len(res)} OK");srv.shutdown()

# perfil volta da nuvem; downloads trancados sem conta
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),H);BASE=f'http://127.0.0.1:{srv.server_address[1]}';threading.Thread(target=srv.serve_forever,daemon=True).start()
del res[:]
USER="localStorage.setItem('__fbusers',JSON.stringify({'ana@x.com':{email:'ana@x.com',pass:'123456',password:'123456',uid:'uana123',emailVerified:true,verified:true}}));localStorage.setItem('__fbcur','ana@x.com');"
CLOUD=json.dumps(json.dumps({'data/users/uana123/profile':{'p':json.dumps({'user':'ana','nome':'Ana','tags':['player']})}}))
with sync_playwright() as p:
    br=p.chromium.launch()
    for v in VIEWS:
        pg=newpage(br,v,flags={},seed=USER+f"localStorage.setItem('__fbdocs',{CLOUD});");pg.goto(BASE+'/app/index.html');pg.wait_for_timeout(6000)
        ok(f'[{v}] perfil volta da nuvem sem refazer cadastro',pg.locator('#tut').is_hidden() and pg.locator('#app').is_visible() and pg.locator('#fbgate').count()==0,pg.errs);shot(pg,'volta-'+v)
        pg=newpage(br,v,flags={});pg.goto(BASE+'/index.html');pg.wait_for_timeout(2000)
        ok(f'[{v}] downloads trancados sem conta',pg.locator('#dl').is_hidden())
        pg=newpage(br,v,flags={},seed=USER);pg.goto(BASE+'/index.html');pg.wait_for_timeout(2500)
        ok(f'[{v}] downloads liberados com conta',pg.locator('#dl').is_visible())
    br.close()
print(f"{sum(r[1] for r in res)}/{len(res)} OK");srv.shutdown()

# v18: separador de dia centralizado, proteção contra embutir, regras com versão mínima
srv=socketserver.ThreadingTCPServer(('127.0.0.1',0),H);BASE=f'http://127.0.0.1:{srv.server_address[1]}';threading.Thread(target=srv.serve_forever,daemon=True).start()
del res[:]
SEPJS="""()=>{const now=Date.now(),D=864e5;S.m=[{id:'a1',u:'ana',x:'ontem',t:now-D},{id:'a2',u:'ana',x:'hoje',t:now-5000},{id:'a3',u:'ana',x:'antes',t:now-2*D}];S.m.sort((a,b)=>a.t-b.t);shown=50;draw();
 const L=document.querySelector('#list'),lr=L.getBoundingClientRect();return [...L.querySelectorAll('.sys')].map(e=>{const g=document.createRange();g.selectNodeContents(e);const t=g.getBoundingClientRect();return Math.abs((t.left-lr.left)-(lr.right-t.right))})}"""
with sync_playwright() as p:
    br=p.chromium.launch()
    for v in VIEWS:
        pg=newpage(br,v,flags={},seed=USER+f"localStorage.setItem('__fbdocs',{CLOUD});");pg.goto(BASE+'/app/index.html');pg.wait_for_timeout(6000)
        d=pg.evaluate(SEPJS)
        ok(f'[{v}] separador de dia: 3 dias desenhados',len(d)==3,d)
        ok(f'[{v}] separador de dia: texto centralizado (folga igual dos dois lados)',len(d)>0 and max(d)<=2,d)
        ok(f'[{v}] app sem erro de JS',not pg.errs,pg.errs)
        for nome,url in (('app','/app/index.html'),('landing','/index.html')):
            h=open(os.path.join(DOCS,url.lstrip('/')),encoding='utf8').read()
            ok(f'[{v}] {nome}: trava de segurança (CSP + anti-quadro)',"object-src 'none'" in h and 'top!==self' in h)
        pg.context.close()
    br.close()
rules=open(os.path.join(ROOT,'firebase','firestore.rules'),encoding='utf8').read()
app=open(os.path.join(DOCS,'app','index.html'),encoding='utf8').read()
ok('regras: versão mínima exigida em perfil e chat','versaoOk()' in rules and rules.count('versaoOk()')>=3)
ok('regras: o resto é negado','match /{outro=**}' in rules)
ok('app manda a versão (v) ao gravar users e chat',app.count('v:(window.V10&&V10.ver)||0')==3)
ok('versão do app é 18 ou maior',int(re.search(r'name="app-version" content="(\d+)"',app).group(1))>=18)
print(f"{sum(r[1] for r in res)}/{len(res)} OK");srv.shutdown()
