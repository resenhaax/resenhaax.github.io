# Resenha — site + app Android + app Windows

Tudo no GitHub, sem Netlify e sem chaves:

- `docs/`    landing page (index.html). GitHub Pages publica em https://esj24122017-cyber.github.io/Resenha-call/
- `docs/app/` o app web (index.html + assets.zip), em .../Resenha-call/app/
- `app/`     app Android (APK)
- `desktop/` app de Windows (Tauri: ~5 MB, bandeja do sistema, roda em segundo plano)

Downloads (gerados sozinhos a cada commit):
- APK:       https://github.com/esj24122017-cyber/Resenha-call/releases/latest/download/Resenha.apk
- Instalador Windows: .../releases/latest/download/Resenha-Setup.exe
- Windows sem instalar: .../releases/latest/download/Resenha-PC.exe

Settings → Pages → Branch main, pasta /docs.
Settings → Actions → General → Workflow permissions → Read and write.

## Como atualizar tudo no GitHub de uma vez

1. Extraia o zip **dentro da pasta clonada do repositório**, substituindo os arquivos.
2. Windows: dê dois cliques em `ATUALIZAR.bat`. Linux/Mac/Termux: `./atualizar.sh`.
   (Ele apaga arquivos antigos, faz `git add -A`, commit, pull e push.)
3. Abra **Actions** no GitHub e espere o build ficar verde. Depois disso os links de download e as atualizações automáticas já valem.

Sem git instalado: no GitHub, **Add file → Upload files**, arraste o conteúdo da pasta (em lotes de até 100 arquivos), apague manualmente `app/src/main/res/drawable/ic_bg.xml` e `docs/logo.svg` se existirem, e faça o commit.

## Atualizações e notificações

- **Web / PC / APK**: o app web confere a versão a cada 3 min lendo só o começo do `index.html` (antes baixava ~400 KB por minuto).
- **APK**: avisa por notificação quando sai versão nova (consulta o GitHub a cada 3 h) e abre o download. Mensagens e chamadas em segundo plano viram notificações.
- **Windows**: mostra uma faixa "Nova versão disponível" e notificações nativas do Windows para mensagens.
- Para o APK atualizar **por cima** sem desinstalar, crie a chave fixa (uma vez) e salve nos Secrets:
  `keytool -genkeypair -keystore resenha.jks -alias resenha -keyalg RSA -keysize 2048 -validity 10000`
  `base64 -w0 resenha.jks` → Secret `KEYSTORE_B64`; a senha → Secret `KEYSTORE_PASSWORD`.

## Se der 404 no GitHub

1. Settings → Pages → Branch `main`, pasta `/docs` (site e app web).
2. O nome do repositório precisa bater com `REPO` em `docs/index.html` e `Atualizador.java` (hoje: `esj24122017-cyber/Resenha-call`).
3. O repositório precisa ser público (privado = 404 para quem não está logado).
4. Actions → o build precisa terminar verde: só então existe o release `latest` com os arquivos.

## Logos

`branding/<nome>/`: família de ícones (todos feitos do mesmo bloco 3D de Minecraft): Resenha = bloco com balão (azul/ciano), MineHost = blocos empilhados como servidor (grafite + verde), Ecoa = bloco de voz com ecos (laranja/magenta/violeta). Arquivos: `icon-1024.png`, `icon-rounded-1024.png`, `play-store-512.png`, `android-background/foreground/monochrome-432.png`, `windows.ico`, `glyph-branco.svg` (vetor).
