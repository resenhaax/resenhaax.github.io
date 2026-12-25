"""Tela em H.264 (placa de vídeo, via ffmpeg) entregue por WebRTC, sem recodificar no Python."""
import asyncio, contextlib, json, subprocess, sys
from pathlib import Path
from fractions import Fraction
import av, imageio_ffmpeg
from aiortc import rtcrtpsender
from aiortc import RTCPeerConnection, RTCConfiguration, RTCSessionDescription, RTCRtpSender, MediaStreamTrack

rtcrtpsender.RTP_HISTORY_SIZE = 2048  # reenvia pacotes perdidos no Wi-Fi (menos imagem picotada)
FF = imageio_ffmpeg.get_ffmpeg_exe()
DDA = "ddagrab=framerate=60:draw_mouse=1"
RAM = DDA + ",hwdownload,format=bgra,format=nv12"
X264 = ["-c:v", "libx264", "-preset", "ultrafast", "-tune", "zerolatency", "-profile:v", "baseline"]
lavfi = lambda f: ["-f", "lavfi", "-i", f]
QSV = ["-c:v", "h264_qsv", "-preset", "veryfast", "-async_depth", "1", "-profile:v", "baseline"]
MAPA = DDA + ",hwmap=derive_device=qsv,format=qsv"
SAIDA = ["-bf", "0", "-g", "60", "-b:v", "20M", "-maxrate", "20M", "-bufsize", "2M", "-flush_packets", "1", "-flvflags", "no_duration_filesize", "-f", "flv", "pipe:1"]
NATIVO = Path(__file__).parent / "nexo-video.exe"
CANDIDATOS = [
    ("Intel sem cópia A", ["-init_hw_device", "d3d11va=dx:,vendor_id=0x8086", "-init_hw_device", "qsv=qs@dx", "-filter_hw_device", "dx"] + lavfi(MAPA) + QSV),
    ("Intel sem cópia B", ["-init_hw_device", "qsv=qs:hw_any,child_device_type=d3d11va", "-filter_hw_device", "qs"] + lavfi(MAPA) + QSV),
    ("Intel sem cópia, baixo consumo", ["-init_hw_device", "d3d11va=dx:,vendor_id=0x8086", "-filter_hw_device", "dx"] + lavfi(MAPA) + QSV + ["-low_power", "1"]),
    ("NVIDIA com cópia", lavfi(RAM) + ["-c:v", "h264_nvenc", "-preset", "p1", "-tune", "ull", "-delay", "0", "-profile:v", "baseline"]),
    ("NVIDIA", lavfi(DDA) + ["-c:v", "h264_nvenc", "-preset", "p1", "-tune", "ull", "-zerolatency", "1", "-delay", "0", "-profile:v", "baseline"]),
    ("AMD, sem cópia", lavfi(DDA) + ["-c:v", "h264_amf", "-usage", "ultralowlatency", "-profile:v", "constrained_baseline"]),
    ("Intel, sem cópia", lavfi(DDA + ",hwmap=derive_device=qsv,format=qsv") + ["-c:v", "h264_qsv", "-preset", "veryfast", "-async_depth", "1", "-profile:v", "baseline"]),
    ("AMD", lavfi(RAM) + ["-c:v", "h264_amf", "-usage", "ultralowlatency", "-profile:v", "constrained_baseline"]),
    ("Intel", lavfi(RAM) + ["-c:v", "h264_qsv", "-preset", "veryfast", "-async_depth", "1", "-profile:v", "baseline"]),
    ("processador", lavfi(RAM) + X264),
    ("processador, captura GDI", ["-f", "gdigrab", "-framerate", "60", "-i", "desktop", "-vf", "format=yuv420p"] + X264),
]
escolhido = None
pares = set()
trava = asyncio.Lock()

async def quadros(args, erro=None):
    """FLV informa o tamanho de cada quadro: ele sai assim que fica pronto, sem esperar o próximo."""
    p = await asyncio.create_subprocess_exec(FF, "-loglevel", "error", "-nostdin", *args,
        *SAIDA, stdout=subprocess.PIPE, stderr=erro, creationflags=0x8000 if sys.platform == "win32" else 0)
    ini, config = b"\x00\x00\x00\x01", b""
    try:
        await p.stdout.readexactly(13)  # cabeçalho do arquivo
        while True:
            cab = await p.stdout.readexactly(11)
            d = (await p.stdout.readexactly(int.from_bytes(cab[1:4], "big") + 4))[:-4]
            if cab[0] != 9 or len(d) < 5: continue
            if d[1] == 0:  # configuração do decodificador (SPS e PPS)
                c, i, config = d[5:], 6, b""
                for grupo in range(2):
                    n = c[i - 1] & (31 if grupo == 0 else 255)
                    for _ in range(n):
                        t = int.from_bytes(c[i:i+2], "big"); config += ini + c[i+2:i+2+t]; i += 2 + t
                    i += 1
                continue
            q, i = bytearray(config if d[0] >> 4 == 1 else b""), 5
            while i + 4 <= len(d):
                t = int.from_bytes(d[i:i+4], "big"); q += ini + d[i+4:i+4+t]; i += 4 + t
            yield bytes(q)
    except asyncio.IncompleteReadError: pass
    finally:
        if p.returncode is None:
            with contextlib.suppress(ProcessLookupError): p.kill()
        await p.wait()

async def escolher():
    async with trava: return await testar()

async def testar():
    global escolhido
    if escolhido: return escolhido
    with contextlib.suppress(Exception):  # vencedor do diagnostico.bat
        nome = json.loads((Path(__file__).parent / "codificador.json").read_text("utf-8"))["nome"]
        CANDIDATOS.sort(key=lambda c: c[0] != nome)
    for nome, args in CANDIDATOS:
        g = quadros(args)
        try:
            await asyncio.wait_for(g.__anext__(), 6)
            print("Vídeo H.264 por:", nome); escolhido = args; return args
        except (StopAsyncIteration, asyncio.TimeoutError): pass
        finally: await g.aclose()
    raise RuntimeError("nenhum codificador H.264 funcionou")

class Tela(MediaStreamTrack):
    kind = "video"
    def __init__(self, args):
        super().__init__()
        self.fila = asyncio.Queue(30)
        self.tarefa = asyncio.create_task(self.ler(args))
    async def ler(self, args):
        global escolhido
        loop = asyncio.get_running_loop(); t0 = loop.time(); esperar_chave = False; pts = -1500; falhas = 0
        while True:  # se o ffmpeg cair (tela cheia, bloqueio, UAC), a captura recomeça
            vazio = True
            async for q in quadros(args):
                vazio = False
                # NAL tipo 5 = quadro completo (o primeiro byte varia entre codificadores)
                chave = any(n and n[0] & 31 == 5 for n in q.split(b"\x00\x00\x01"))
                if self.fila.full():
                    while not self.fila.empty(): self.fila.get_nowait()
                    esperar_chave = True
                # horários em passos de 1/60 s: tira a tremida de quando o quadro chegou
                pts = max(pts + 1500, round((loop.time() - t0) * 60) * 1500)
                if esperar_chave and not chave: continue
                esperar_chave = False
                self.fila.put_nowait((q, pts))
            # troca de tela cheia derruba a captura: reabre o MESMO codificador, sem testar todos de novo
            falhas = falhas + 1 if vazio else 0
            esperar_chave = False
            await asyncio.sleep(.3)
            if falhas >= 15:
                escolhido, falhas = None, 0
                with contextlib.suppress(Exception): args = await escolher()
    async def recv(self):
        dados, pts = await self.fila.get()
        p = av.Packet(dados); p.pts = pts; p.time_base = Fraction(1, 90000)
        return p
    def stop(self):
        super().stop(); self.tarefa.cancel()

class Nativo:
    """Envio pelo programa em Rust; o Python só repassa a conexão."""
    def __init__(self, dono, ident): self.dono, self.ident, self.p, self.tela = dono, ident, None, self
    async def abrir(self, args, sdp, tipo):
        self.p = await asyncio.create_subprocess_exec(str(NATIVO), FF, "-loglevel", "error", "-nostdin", *args, *SAIDA,
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, limit=1 << 20)
        self.p.stdin.write((json.dumps({"type": tipo, "sdp": sdp}) + "\n").encode())
        return json.loads(await asyncio.wait_for(self.p.stdout.readline(), 10))
    def stop(self):
        if self.p and self.p.returncode is None:
            with contextlib.suppress(Exception): self.p.stdin.close()
    async def close(self):
        if self.p:
            try: await asyncio.wait_for(self.p.wait(), 2)
            except asyncio.TimeoutError: self.p.kill()

async def responder_oferta(sdp, tipo, dono=None, ident=None):
    args = await escolher()
    await parar(dono)  # o mesmo celular não acumula capturas
    if NATIVO.exists():
        n = Nativo(dono, ident); pares.add(n)
        try: return await n.abrir(args, sdp, tipo)
        except Exception as e: print("Rust falhou, usando Python:", e); await fechar(n)
    pc = RTCPeerConnection(RTCConfiguration(iceServers=[])); pc.tela = Tela(args); pc.dono, pc.ident = dono, ident; pares.add(pc)
    pc.addTrack(pc.tela)
    pc.getTransceivers()[0].setCodecPreferences([c for c in RTCRtpSender.getCapabilities("video").codecs if c.mimeType == "video/H264"])
    @pc.on("connectionstatechange")
    async def mudou():
        if pc.connectionState in ("failed", "closed"): await fechar(pc)
    await pc.setRemoteDescription(RTCSessionDescription(sdp, tipo))
    await pc.setLocalDescription(await pc.createAnswer())
    return {"sdp": pc.localDescription.sdp, "type": pc.localDescription.type}

async def parar(dono, ident=None):
    for pc in list(pares):
        if pc.dono == dono and ident in (None, pc.ident): await fechar(pc)

async def fechar(pc):
    if pc not in pares: return
    pares.discard(pc); pc.tela.stop(); await pc.close()
