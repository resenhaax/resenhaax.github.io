# Resenha — site + app Android

Tudo no GitHub, sem Netlify e sem chaves:

- `docs/` = o site (index.html + assets.zip). O GitHub Pages publica sozinho em
  https://esj24122017-cyber.github.io/Resenha-call/
- `app/` = o app Android. O GitHub Actions gera o APK sozinho a cada commit.
- APK: https://github.com/esj24122017-cyber/Resenha-call/releases/latest/download/Resenha.apk

## Uma vez só
1. Envie o conteúdo desta pasta para o repositório (Add file → Upload files).
2. Settings → Pages → Branch: main, pasta: /docs → Save.
3. Settings → Actions → General → Workflow permissions → Read and write → Save.

Depois disso, mudou o docs/index.html? Commit: site e APK atualizam sozinhos.
