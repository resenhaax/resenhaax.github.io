import asyncio, ctypes as C, io, json, os, secrets, socket
from ctypes import wintypes as W
from pathlib import Path
from aiohttp import web, WSMsgType
import mss, qrcode, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor

BASE = Path(__file__).parent
SALVOS = BASE.parent / "dados"
SALVOS.mkdir(exist_ok=True)
for antigo in ("dados.json", "usuarios"):  # traz contas de versões anteriores
    if (BASE.parent / antigo).exists() and not (SALVOS / antigo).exists(): (BASE.parent / antigo).rename(SALVOS / antigo)
DADOS = SALVOS / "dados.json"
PORTA = 8765
u = C.windll.user32
try: u.SetProcessDPIAware()
except Exception: pass

def ler():
    try: return json.loads(DADOS.read_text("utf-8"))
    except Exception: return {}
def gravar(d): DADOS.write_text(json.dumps(d, ensure_ascii=False), "utf-8")
cfg = ler()
cfg.setdefault("chave", secrets.token_urlsafe(12))
gravar(cfg)

class MI(C.Structure):
    _fields_ = [("dx", W.LONG), ("dy", W.LONG), ("data", W.DWORD), ("flags", W.DWORD), ("time", W.DWORD), ("extra", C.c_size_t)]
class KI(C.Structure):
    _fields_ = [("vk", W.WORD), ("scan", W.WORD), ("flags", W.DWORD), ("time", W.DWORD), ("extra", C.c_size_t)]
class UN(C.Union):
    _fields_ = [("mi", MI), ("ki", KI)]
class INPUT(C.Structure):
    _fields_ = [("type", W.DWORD), ("u", UN)]

def enviar(i): u.SendInput(1, C.byref(i), C.sizeof(INPUT))
def mouse(flags, dx=0, dy=0, data=0): enviar(INPUT(0, UN(mi=MI(dx, dy, data & 0xFFFFFFFF, flags, 0, 0))))

VK = {"space":32,"shift":0xA0,"ctrl":0xA2,"alt":0xA4,"win":0x5B,"enter":13,"esc":27,"tab":9,"backspace":8,"capslock":20,
      "delete":46,"insert":45,"home":36,"end":35,"pageup":33,"pagedown":34,"left":37,"up":38,"right":39,"down":40,"printscreen":44,"mudo":0xAD,"vol-":0xAE,"vol+":0xAF,"play":0xB3,
      ";":0xBA,"=":0xBB,",":0xBC,"-":0xBD,".":0xBE,"/":0xBF,"'":0xDE,"[":0xDB,"]":0xDD,"\\":0xDC}
VK.update({c.lower(): ord(c) for c in "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"})
VK.update({f"f{n}": 111 + n for n in range(1, 13)})
EXT = {"win","delete","insert","home","end","pageup","pagedown","left","up","right","down","printscreen"}
BOTOES = {"mouse_left": (2, 4), "mouse_right": (8, 16), "mouse_middle": (32, 64)}

def tecla(nome, baixo):
    if nome in BOTOES: mouse(BOTOES[nome][0 if baixo else 1])
    elif nome in ("wheel_up", "wheel_down"):
        if baixo: mouse(0x800, data=120 if nome == "wheel_up" else -120)
    elif nome in VK:
        vk = VK[nome]
        # jogos (DirectInput) leem o scan code, não a tecla virtual
        scan = u.MapVirtualKeyW(vk, 0)
        flags = (0 if baixo else 2) | (1 if nome in EXT else 0)
        if nome in ("win", "printscreen", "mudo", "vol-", "vol+", "play"): enviar(INPUT(1, UN(ki=KI(vk, scan, flags, 0, 0))))
        else: enviar(INPUT(1, UN(ki=KI(0, scan, flags | 8, 0, 0))))

def texto(s):
    b = s.encode("utf-16-le")
    for i in range(0, len(b), 2):
        c = int.from_bytes(b[i:i+2], "little")
        for f in (4, 6): enviar(INPUT(1, UN(ki=KI(0, c, f, 0, 0))))

class CURSOR(C.Structure):
    _fields_ = [("tam", W.DWORD), ("flags", W.DWORD), ("h", W.HANDLE), ("pos", W.POINT)]
def apontar(x, y):
    """Toque direto: só move se o cursor está visível (menus), para não girar a câmera no jogo."""
    c = CURSOR(); c.tam = C.sizeof(c)
    if u.GetCursorInfo(C.byref(c)) and not c.flags & 1: return
    mouse(0x8001, int(min(max(x, 0), 1) * 65535), int(min(max(y, 0), 1) * 65535))

def janela():
    h = u.GetForegroundWindow()
    b = C.create_unicode_buffer(256)
    u.GetWindowTextW(h, b, 256)
    return b.value

pool, disco = ThreadPoolExecutor(1), ThreadPoolExecutor(1)
cam = sct = bruto = None
versao = 0
def quadro(w, q, antes):
    """Só codifica quando a tela ou o cursor mudam. Devolve (jpeg ou None, chave)."""
    global cam, sct, bruto, versao
    if cam is None:
        try:
            import dxcam
            cam = dxcam.create(output_color="BGR") or False
        except Exception as e: cam = False; print("dxcam falhou, usando captura mais lenta:", e)
    if cam:
        try: novo = cam.grab()
        except Exception as e:
            print("Captura reiniciada:", e)
            try: cam.release()
            except Exception: pass
            cam = novo = None
        if novo is not None: bruto = novo; versao += 1
    else:
        sct = sct or mss.mss()
        novo = np.asarray(sct.grab(sct.monitors[1]))[:, :, :3]
        if bruto is None or not np.array_equal(novo, bruto): bruto = novo; versao += 1
    if bruto is None:  # tela parada: a captura rápida ainda não entregou nada
        sct = sct or mss.mss()
        bruto = np.asarray(sct.grab(sct.monitors[1]))[:, :, :3]; versao += 1
    pt = W.POINT(); u.GetCursorPos(C.byref(pt))
    chave = (versao, pt.x, pt.y, w, q)
    if bruto is None or chave == antes: return None, antes
    h0, w0 = bruto.shape[:2]
    e = min(1.0, w / w0)
    img = cv2.resize(bruto, (w, h0 * w // w0), interpolation=cv2.INTER_LINEAR) if w < w0 else bruto.copy()
    if 0 <= pt.x < w0 and 0 <= pt.y < h0:
        seta = (np.array([[0,0],[0,18],[5,14],[8,21],[11,19],[8,13],[13,13]]) * max(1.0, w0 / w * .7) * e + (pt.x * e, pt.y * e)).astype(np.int32)
        cv2.fillPoly(img, [seta], (255,255,255)); cv2.polylines(img, [seta], True, (0,0,0), 1)
    return cv2.imencode(".jpg", img, [cv2.IMWRITE_JPEG_QUALITY, q])[1].tobytes(), chave

def focar(titulo):
    achou = []
    @C.WINFUNCTYPE(W.BOOL, W.HWND, W.LPARAM)
    def cb(h, _):
        b = C.create_unicode_buffer(256)
        u.GetWindowTextW(h, b, 256)
        n = b.value.lower()
        if u.IsWindowVisible(h) and titulo in n and "launcher" not in n: achou.append(h)
        return True
    u.EnumWindows(cb, 0)
    if achou:
        if u.IsIconic(achou[0]): u.ShowWindow(achou[0], 9)
        tecla("alt", True)
        u.SetForegroundWindow(achou[0])
        tecla("alt", False)
    elif titulo in ("minecraft", "roblox"):
        try: os.startfile(titulo + ":")
        except OSError: pass


import base64, hashlib, re, zipfile, threading
PASTA = SALVOS / "usuarios"; PASTA.mkdir(exist_ok=True)
sessoes, clientes = cfg.setdefault("sessoes", {}), {}

def abrir_conta(n):
    with zipfile.ZipFile(PASTA / f"{n}.zip") as z: return json.loads(z.read("dados.json"))
def salvar_conta(n, d):
    tmp = PASTA / f"{n}.tmp"
    with zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as z: z.writestr("dados.json", json.dumps(d, ensure_ascii=False))
    tmp.replace(PASTA / f"{n}.zip")
def senha(s, sal): return hashlib.scrypt(s.encode(), salt=bytes.fromhex(sal), n=2**14, r=8, p=1).hex()
def usuario(req):
    if req.query.get("s") not in sessoes: raise web.HTTPForbidden()
    return sessoes[req.query["s"]]

async def conta(req):
    m = await req.json()
    n = str(m.get("user", "")).lower().lstrip("@")
    if not re.fullmatch(r"[a-z0-9_]{3,20}", n): return web.json_response({"erro": "@ deve ter 3 a 20 letras, números ou _"})
    pw, existe = str(m.get("senha", "")), (PASTA / f"{n}.zip").exists()
    if m.get("novo"):
        if existe or len(pw) < 4: return web.json_response({"erro": "@ já usado ou senha com menos de 4 caracteres"})
        r = await asyncio.get_running_loop().run_in_executor(None, u.MessageBoxW, 0, f"O aparelho {req.remote} quer criar a conta @{n} e controlar este PC. Permitir?", "Nexo Pad", 0x40034)
        if r != 6: return web.json_response({"erro": "O pedido foi recusado no computador"})
        sal = secrets.token_hex(16)
        salvar_conta(n, {"sal": sal, "hash": senha(pw, sal), "nome": str(m.get("nome") or n)[:40], "foto": m.get("foto", ""), "app": cfg.get("app")})
    elif not existe or senha(pw, abrir_conta(n)["sal"]) != abrir_conta(n)["hash"]:
        await asyncio.sleep(1); return web.json_response({"erro": "@ ou senha incorretos"})
    t = secrets.token_urlsafe(16); sessoes[t] = n; gravar(cfg)
    return web.json_response({"s": t})

def abrir_jogo(n, i):
    p = abrir_conta(n)["app"]["presets"][i]
    j, exe = str(p.get("janela", "")).lower(), str(p.get("exe", "")).strip().strip('"')
    achou = []
    @C.WINFUNCTYPE(W.BOOL, W.HWND, W.LPARAM)
    def cb(h, _):
        b = C.create_unicode_buffer(256); u.GetWindowTextW(h, b, 256)
        if j and u.IsWindowVisible(h) and j in b.value.lower(): achou.append(h)
        return True
    u.EnumWindows(cb, 0)
    if achou: focar(j)
    elif exe:
        try: os.startfile(exe, cwd=os.path.dirname(exe) or None)
        except Exception as e: print("Não abriu:", e)
    elif j: focar(j)

async def ws_handler(req):
    n = usuario(req)
    ws = web.WebSocketResponse(heartbeat=10, compress=False, max_msg_size=32 << 20)
    await ws.prepare(req)
    clientes[ws] = n; presas = set()
    d = abrir_conta(n)
    await ws.send_json({"t": "init", "d": d.get("app"), "nome": d["nome"], "foto": d["foto"], "user": n})
    try:
        async for msg in ws:
            try:
                m = json.loads(msg.data); t = m["t"]
                if t == "ping": await ws.send_json({"t": "pong", "i": m["i"]})
                elif t == "k":
                    tecla(m["k"], m["d"]); (presas.add if m["d"] else presas.discard)(m["k"])
                elif t == "m": mouse(1, int(m["x"]), int(m["y"]))
                elif t == "a": apontar(m["x"], m["y"])
                elif t == "atalho":
                    try: os.startfile(abrir_conta(n)["app"]["atalhos"][int(m["i"])][1])
                    except Exception as e: print("Não abriu:", e)
                elif t == "txt": texto(m["s"])
                elif t == "abrir": abrir_jogo(n, int(m["i"]))
                elif t == "save":
                    d = abrir_conta(n); d["app"] = m["d"]; d.update({k: m[k] for k in ("nome", "foto") if k in m}); await asyncio.get_running_loop().run_in_executor(disco, salvar_conta, n, d)
                    for o, quem in list(clientes.items()):
                        if o is not ws and quem == n and not o.closed: await o.send_json({"t": "init", "d": m["d"], "nome": d["nome"], "foto": d["foto"], "user": n})
            except Exception as e: print("Erro:", e)
    finally:
        clientes.pop(ws, None)
        for k in presas: tecla(k, False)
    return ws

async def video(req):
    usuario(req)
    ws = web.WebSocketResponse(compress=False, heartbeat=10); await ws.prepare(req)
    w = max(320, min(1920, int(req.query.get("w", 1280))))
    q = max(20, min(90, int(req.query.get("q", 70))))
    voo, loop, livre = 0, asyncio.get_running_loop(), asyncio.Event()
    async def enviar_quadros():
        nonlocal voo
        chave = None
        while not ws.closed:
            if voo >= 2:
                livre.clear(); await livre.wait(); continue
            t = loop.time()
            try:
                dados, chave = await loop.run_in_executor(pool, quadro, w, q, chave)
                if dados: voo += 1; await ws.send_bytes(dados)
            except ConnectionError: break
            except Exception as e: print("Video:", e); await asyncio.sleep(1)
            await asyncio.sleep(max(.001, 1/60 - (loop.time() - t)))
    tarefa = asyncio.create_task(enviar_quadros())
    try:
        async for _ in ws: voo = max(0, voo - 1); livre.set()
    finally: tarefa.cancel()
    return ws

async def audio(req):
    usuario(req)
    ws = web.WebSocketResponse(compress=False, heartbeat=10); await ws.prepare(req)
    async def transmitir():
        p = st = None
        try:
            import pyaudiowpatch as pa
            p = pa.PyAudio(); dev = p.get_default_wasapi_loopback()
            taxa, ch = int(dev["defaultSampleRate"]), dev["maxInputChannels"]
            fila, loop = asyncio.Queue(4), asyncio.get_running_loop()
            def por(b):
                if fila.full(): fila.get_nowait()
                fila.put_nowait(b)
            def cb(b, *_):
                loop.call_soon_threadsafe(por, b); return (None, pa.paContinue)
            st = p.open(format=pa.paInt16, channels=ch, rate=taxa, input=True, input_device_index=dev["index"], frames_per_buffer=480, stream_callback=cb)
            await ws.send_json({"taxa": taxa, "ch": ch})
            while not ws.closed: await ws.send_bytes(await fila.get())
        except ConnectionError: pass
        except Exception as e: print("Audio:", e)
        finally:
            if st: st.stop_stream(); st.close()
            if p: p.terminate()
    tarefa = asyncio.create_task(transmitir())
    try:
        async for _ in ws: pass  # ler é o que detecta o celular saindo
    finally: tarefa.cancel()
    return ws

async def rtc(req):
    usuario(req)
    try:
        import transmissao
        m = await req.json()
        dono = req.query["s"]
        if m.get("parar"):
            await transmissao.parar(dono, m["parar"]); return web.json_response({})
        return web.json_response(await transmissao.responder_oferta(m["sdp"], m["type"], dono, m.get("id"), m.get("perf")))
    except Exception as e:
        print("H.264 indisponível, usando JPEG:", e)
        raise web.HTTPServiceUnavailable(text=(str(e) or type(e).__name__)[:90])

async def diag(req):
    usuario(req); print("[celular]", (await req.text())[:200]); return web.Response(text="ok")

async def exportar(req):
    p = dict(abrir_conta(usuario(req))["app"]["presets"][int(req.query["i"])]); p.pop("exe", None)
    logo = p.get("logo", "")
    b = io.BytesIO()
    with zipfile.ZipFile(b, "w", zipfile.ZIP_DEFLATED) as z:
        if logo.startswith("capas/"): z.write(BASE / "web" / logo, "capa.jpg" if logo.endswith("jpg") else "capa.png")
        z.writestr("jogo.json", json.dumps(p, ensure_ascii=False, indent=1))
        z.writestr("LEIA-IA.txt", "Preset do Nexo Pad. Edite jogo.json: titulo, janela, sens, perf (turbo, equilibrado, nitido), nomes e mapa (botão -> tecla). Devolva o mesmo formato.")
    return web.Response(body=b.getvalue(), headers={"Content-Disposition": "attachment; filename=jogo.nexo"})

async def importar(req):
    usuario(req)
    with zipfile.ZipFile(io.BytesIO(await req.read())) as z:
        if z.getinfo("jogo.json").file_size > 900000: raise web.HTTPBadRequest()
        p = json.loads(z.read("jogo.json"))
        for nome, mime in (("capa.jpg", "jpeg"), ("capa.png", "png")):
            if nome in z.namelist() and z.getinfo(nome).file_size < 500000: p["logo"] = f"data:image/{mime};base64," + base64.b64encode(z.read(nome)).decode()
    p.pop("exe", None)
    return web.json_response(p)

async def extra(_): return web.FileResponse(BASE / "web" / "extra.js")

def responder():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.bind(("", 8766))
        while True:
            dados, quem = s.recvfrom(64)
            if dados == b"NEXOPAD?": s.sendto(socket.gethostname().encode(), quem)
    except OSError as e: print("Descoberta:", e)

def procurar():
    achados = {socket.gethostname(): ""}
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1); s.settimeout(.6)
        s.sendto(b"NEXOPAD?", ("255.255.255.255", 8766))
        while True:
            nome, (end, _) = s.recvfrom(128)
            achados.setdefault(nome.decode(errors="ignore"), f"http://{end}:{PORTA}/?auto=1")
    except OSError: pass
    finally: s.close()
    return [{"nome": n, "url": v} for n, v in achados.items()]

async def sessao(req):
    usuario(req)
    if req.query.get("sair"): sessoes.pop(req.query["s"], None); gravar(cfg)
    return web.Response(text="ok")

async def pcs(req):
    print("Celular detectado:", req.remote)
    return web.json_response(await asyncio.get_running_loop().run_in_executor(None, procurar))

try:
    C.windll.winmm.timeBeginPeriod(1)
    C.windll.kernel32.SetPriorityClass(C.windll.kernel32.GetCurrentProcess(), 0x8000)
except Exception as e: print("Ajuste de desempenho:", e)

def ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("8.8.8.8", 80))
        return s.getsockname()[0]
    except OSError: return socket.gethostbyname(socket.gethostname())
    finally: s.close()

async def inicio(_): return web.FileResponse(BASE / "web" / "index.html")

async def sem_cache(_, r): r.headers["Cache-Control"] = "no-store"
async def icone(_): return web.Response(status=204)
app = web.Application()
app.on_response_prepare.append(sem_cache)
app.router.add_get("/favicon.ico", icone)
async def preparar(app):  # escolhe o codificador já na abertura, não no primeiro jogo
    async def testar():
        try:
            import transmissao; await transmissao.escolher()
        except Exception as e: print("H.264 indisponível:", e)
    app["preparo"] = asyncio.create_task(testar())
app.on_startup.append(preparar)
app.add_routes([web.get("/", inicio), web.get("/ws", ws_handler), web.get("/video", video), web.get("/audio", audio), web.post("/rtc", rtc), web.post("/diag", diag), web.post("/conta", conta), web.get("/pcs", pcs), web.get("/sessao", sessao), web.get("/exportar", exportar), web.post("/importar", importar), web.get("/extra.js", extra), web.static("/capas", BASE / "web" / "capas"), web.static("/fontes", BASE / "web" / "fontes")])
with socket.socket() as teste:
    try: teste.bind(("0.0.0.0", PORTA))
    except OSError: raise SystemExit(f"A porta {PORTA} já está em uso. O Nexo Pad já está aberto em outra janela? Feche-a e tente de novo.")
url = f"http://{ip()}:{PORTA}"
threading.Thread(target=responder, daemon=True).start()
q = qrcode.QRCode(border=2)
q.add_data(url)
q.print_ascii(invert=True)
q.make_image().save(SALVOS / "qrcode.png")
os.startfile(SALVOS / "qrcode.png")
print("Escaneie o QR ou abra no celular:", url)
web.run_app(app, port=PORTA, print=None)
