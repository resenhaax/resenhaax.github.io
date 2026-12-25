@echo off
rem Jogos abertos como administrador ignoram controles de um programa sem esse nivel
net session >nul 2>&1 || (powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs" & exit /b)
chcp 65001 >nul
cd /d "%~dp0"
where python >nul 2>nul || (echo Instale o Python 3.10+ em python.org marcando "Add to PATH" & pause & exit /b)
if not exist .venv python -m venv .venv
fc /b requirements.txt .venv\req.ok >nul 2>nul && goto rodar
.venv\Scripts\python -m pip install -q -r requirements.txt || (echo Falha na instalacao. Verifique a internet. & pause & exit /b)
copy /y requirements.txt .venv\req.ok >nul
:rodar
.venv\Scripts\python servidor.py
pause
