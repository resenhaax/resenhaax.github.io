"""Sala privada: o adm chama UMA pessoa. O servidor só apresenta os dois; o áudio vai direto entre eles."""
import datetime, json, ssl
from aiohttp import web, WSMsgType

def instalar(app, base, cfg, gravar, abrir_conta, usuario, porta=8443):
    lobby, sala = {}, {}  # sala: alvo, adm (ws), outro (ws)

    def perfil(n):
        d = abrir_conta(n); return {"u": n, "nome": d["nome"], "foto": d.get("foto", "")}
    async def mandar(ws, m):
        try:
            if ws is not None and not ws.closed: await ws.send_json(m)
        except ConnectionError: pass
    async def avisar(n, m):
        for ws, q in list(lobby.items()):
            if q == n: await mandar(ws, m)

    async def ws_sala(req):
        n = usuario(req); c = req.query.get("c")
        ws = web.WebSocketResponse(heartbeat=10); await ws.prepare(req)
        if not cfg.get("adm"): cfg["adm"] = n; gravar(cfg); print("Adm da sala: @" + n)
        adm = cfg["adm"]
        if not c:
            lobby[ws] = n
            await mandar(ws, {"t": "eu", "adm": n == adm})
            if sala.get("alvo") == n and not sala.get("outro"): await mandar(ws, {"t": "convite", **perfil(adm)})
        elif c == "entrar":
            if sala.get("alvo") != n or sala.get("outro"):
                await mandar(ws, {"t": "fim"}); await ws.close(); return ws
            sala["outro"] = ws
            await mandar(ws, {"t": "par", "oferta": False, "eu": perfil(n), **perfil(adm)})
            await mandar(sala["adm"], {"t": "par", "oferta": True, "eu": perfil(adm), **perfil(n)})
        else:
            if n != adm or sala or c == n or c not in lobby.values():
                await mandar(ws, {"t": "indisponivel"}); await ws.close(); return ws
            sala.update(alvo=c, adm=ws)
            await mandar(ws, {"t": "chamando", "eu": perfil(n), **perfil(c)})
            await avisar(c, {"t": "convite", **perfil(n)})
        try:
            async for msg in ws:
                if msg.type != WSMsgType.TEXT: continue
                m = json.loads(msg.data)
                if not c:
                    if m["t"] == "listar" and n == adm:
                        await mandar(ws, {"t": "lista", "p": [perfil(q) for q in sorted(set(lobby.values())) if q != n]})
                    elif m["t"] == "recusar" and sala.get("alvo") == n and not sala.get("outro"):
                        await mandar(sala["adm"], {"t": "recusou"})
                elif m["t"] == "sinal" and ws in (sala.get("adm"), sala.get("outro")):
                    await mandar(sala.get("outro") if ws is sala.get("adm") else sala.get("adm"), m)
        finally:
            lobby.pop(ws, None)
            if ws in (sala.get("adm"), sala.get("outro")):
                par = sala.get("outro") if ws is sala.get("adm") else sala.get("adm")
                alvo = sala.get("alvo"); sala.clear()
                await mandar(par, {"t": "fim"}); await avisar(alvo, {"t": "cancelado"})
        return ws

    async def pagina(_): return web.FileResponse(base / "web" / "sala.html")
    async def script(_): return web.FileResponse(base / "web" / "sala.js")
    app.add_routes([web.get("/sala", ws_sala), web.get("/sala.js", script)])

    def certificado():
        crt, key = base / "sala.crt", base / "sala.key"
        if crt.exists() and key.exists(): return crt, key
        from cryptography import x509
        from cryptography.x509.oid import NameOID
        from cryptography.hazmat.primitives import hashes, serialization as s
        from cryptography.hazmat.primitives.asymmetric import ec
        k = ec.generate_private_key(ec.SECP256R1())
        nome = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "Nexo Pad")])
        agora = datetime.datetime.now(datetime.timezone.utc)
        c = (x509.CertificateBuilder().subject_name(nome).issuer_name(nome).public_key(k.public_key())
             .serial_number(x509.random_serial_number()).not_valid_before(agora - datetime.timedelta(days=1))
             .not_valid_after(agora + datetime.timedelta(days=825)).sign(k, hashes.SHA256()))
        key.write_bytes(k.private_bytes(s.Encoding.PEM, s.PrivateFormat.PKCS8, s.NoEncryption()))
        crt.write_bytes(c.public_bytes(s.Encoding.PEM))
        return crt, key

    async def jogos(_): return web.FileResponse(base / "web" / "jogos.js")
    async def https(app):
        try:
            seguro = web.Application()  # só a sala: nada de controle do PC aqui
            seguro.add_routes([web.get("/sala.html", pagina), web.get("/sala", ws_sala), web.get("/jogos.js", jogos)])
            r = web.AppRunner(seguro, access_log=None); await r.setup()
            ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); ctx.load_cert_chain(*certificado())
            await web.TCPSite(r, port=porta, ssl_context=ctx).start()
        except Exception as e: print("Sala privada indisponível:", e)
    app.on_startup.append(https)
