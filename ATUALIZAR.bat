@echo off
chcp 65001 >nul
title Atualizar Resenha no GitHub
cd /d "%~dp0"

where git >nul 2>nul
if errorlevel 1 (
  echo Instale o Git primeiro: https://git-scm.com/download/win
  pause & exit /b 1
)
if not exist ".git" (
  echo Esta pasta nao e um repositorio git.
  echo Extraia o zip DENTRO da pasta clonada do repositorio e rode este arquivo de la.
  pause & exit /b 1
)

rem apaga arquivos antigos que nao existem mais nesta versao (evita erro de recurso duplicado no build)
del /q "app\src\main\res\drawable\ic_bg.xml" 2>nul
del /q "docs\logo.svg" 2>nul

where node >nul 2>nul && node stamp.js
git add -A
git commit -m "Atualiza Resenha: logos novas, notificacoes, atualizacao automatica e mais velocidade"
git pull --rebase --autostash
git push -u origin HEAD
if errorlevel 1 (
  echo.
  echo Algo falhou. Leia a mensagem acima ^(login do GitHub, ou conflito^).
  pause & exit /b 1
)
echo.
echo Pronto! Agora abra a aba Actions do repositorio e espere o build ficar verde.
pause
