#!/usr/bin/env bash
# Atualiza tudo no GitHub de uma vez (Linux, macOS, Termux). Rode dentro da pasta do repositório.
set -e
cd "$(dirname "$0")"
[ -d .git ] || { echo "Esta pasta não é um repositório git. Extraia o zip dentro da pasta clonada."; exit 1; }
rm -f app/src/main/res/drawable/ic_bg.xml docs/logo.svg   # arquivos antigos (evita recurso duplicado)
command -v node >/dev/null && node stamp.js || true
git add -A
git commit -m "Atualiza Resenha: logos novas, notificações, atualização automática e mais velocidade" || echo "(nada novo para commitar)"
git pull --rebase --autostash
git push -u origin HEAD
echo "Pronto! Abra a aba Actions do repositório e espere o build ficar verde."
