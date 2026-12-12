#!/usr/bin/env bash
# Envia tudo para o GitHub de uma vez (Linux, macOS, Termux). Rode dentro da pasta do repositório.
set -e
cd "$(dirname "$0")"
[ -d .git ] || { echo "Esta pasta não é um repositório git. Extraia o zip dentro da pasta clonada."; exit 1; }
# sobras de versões antigas (extrair o zip por cima não apaga nada)
rm -rf app/src/main/res/drawable/ic_bg.xml docs/logo.svg RELATORIO-v18.md RELATORIO-v19.md branding/ecoa branding/minehost branding/resenha/android-background-1024.png branding/resenha/android-foreground-1024.png branding/resenha/android-background-432.png branding/resenha/android-foreground-432.png branding/resenha/android-monochrome-432.png branding/resenha/glyph-branco-1024.png branding/resenha/icon-rounded-1024.png branding/resenha/play-store-512.png branding/resenha/windows.ico
if command -v node >/dev/null; then
  node tools/sync-auth.js
  node tools/check-js.js
  node stamp.js
fi
git add -A
git commit -m "${1:-Atualiza Resenha}" || echo "(nada novo para commitar)"
git pull --rebase --autostash
git push -u origin HEAD
echo "Pronto! Abra a aba Actions do repositório e espere o build ficar verde."
