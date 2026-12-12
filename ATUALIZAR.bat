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

rem sobras de versoes antigas (extrair o zip por cima nao apaga nada)
del /q "app\src\main\res\drawable\ic_bg.xml" 2>nul
del /q "docs\logo.svg" 2>nul
del /q "RELATORIO-v18.md" 2>nul
del /q "RELATORIO-v19.md" 2>nul
del /q "branding\resenha\android-background-1024.png" 2>nul
del /q "branding\resenha\android-foreground-1024.png" 2>nul
del /q "branding\resenha\android-background-432.png" 2>nul
del /q "branding\resenha\android-foreground-432.png" 2>nul
del /q "branding\resenha\android-monochrome-432.png" 2>nul
del /q "branding\resenha\glyph-branco-1024.png" 2>nul
del /q "branding\resenha\icon-rounded-1024.png" 2>nul
del /q "branding\resenha\play-store-512.png" 2>nul
del /q "branding\resenha\windows.ico" 2>nul
rmdir /s /q "branding\ecoa" 2>nul
rmdir /s /q "branding\minehost" 2>nul

where node >nul 2>nul
if not errorlevel 1 (
  node tools\sync-auth.js
  node tools\check-js.js
  if errorlevel 1 ( echo Erro de sintaxe no JavaScript. Corrija antes de enviar. & pause & exit /b 1 )
  node stamp.js
)
git add -A
git commit -m "Atualiza Resenha"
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
