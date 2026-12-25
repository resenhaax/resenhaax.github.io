"""Testa cada forma de capturar e codificar e grava a melhor. Feche o servidor antes."""
import asyncio, json, platform, subprocess, tempfile, time
from pathlib import Path
import transmissao as T

BASE = Path(__file__).parent
linhas = []
def diga(t=""): print(t, flush=True); linhas.append(t)
def ps(c):
    try: return subprocess.run(["powershell", "-NoProfile", "-Command", c], capture_output=True, text=True, timeout=30).stdout.strip()
    except Exception as e: return f"(não consegui ler: {e})"

async def medir(args, erro):
    g = T.quadros(args, erro); t0 = time.perf_counter()
    try:
        await asyncio.wait_for(g.__anext__(), 8); inicio = ant = time.perf_counter(); n = b = pior = 0
        while ant - inicio < 4:
            q = await asyncio.wait_for(g.__anext__(), 3); agora = time.perf_counter()
            pior = max(pior, agora - ant); ant = agora; n += 1; b += len(q)
        s = ant - inicio
        return {"fps": n / s, "mbps": b * 8e-6 / s, "pausa": pior * 1000, "abrir": (inicio - t0) * 1000}
    except (StopAsyncIteration, asyncio.TimeoutError): return None
    finally: await g.aclose()

async def main():
    diga("== 1. COMPUTADOR ==")
    diga(platform.platform())
    diga(ps("(Get-CimInstance Win32_Processor).Name"))
    diga("\n== 2. PLACAS DE VÍDEO (a que mostra resolução é a que tem o monitor) ==")
    diga(ps("Get-CimInstance Win32_VideoController | Format-List Name,DriverVersion,CurrentHorizontalResolution,CurrentVerticalResolution,CurrentRefreshRate | Out-String"))
    diga("\n== 3. REDE ==")
    diga(ps("Get-NetAdapter | ? Status -eq Up | Format-Table Name,LinkSpeed,MediaType -Auto | Out-String"))
    diga("\n== 4. CAPTURA E CODIFICAÇÃO (mexa uma janela durante o teste) ==")
    bons = []
    for nome, args in T.CANDIDATOS:
        with tempfile.TemporaryFile() as erro:
            r = await medir(args, erro); erro.seek(0)
            msg = erro.read().decode(errors="ignore").strip().splitlines()
        if r:
            bons.append((nome, r))
            diga(f"[OK]    {nome}: {r['fps']:.0f} fps, {r['mbps']:.1f} Mbps, maior pausa {r['pausa']:.0f} ms, abre em {r['abrir']:.0f} ms")
        else:
            diga(f"[FALHA] {nome}")
            for m in msg[:3]: diga("          " + m[:150])
    diga("\n== 5. RESULTADO ==")
    if bons:  # a ordem da lista é a preferência; vale o primeiro que sustenta 55 fps
        nome = next((n for n, r in bons if r["fps"] >= 55), max(bons, key=lambda x: x[1]["fps"])[0])
        (BASE / "codificador.json").write_text(json.dumps({"nome": nome}), "utf-8")
        diga("Melhor: " + nome + " (o servidor passa a usar este)")
    else: diga("Nenhum funcionou. Mande o diagnostico.txt.")
    diga("Envio: " + ("Rust (nexo-video.exe)" if T.NATIVO.exists() else "Python (nexo-video.exe não encontrado)"))
    (BASE / "diagnostico.txt").write_text("\n".join(linhas), "utf-8")

asyncio.run(main())
