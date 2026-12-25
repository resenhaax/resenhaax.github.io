@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist .venv\Scripts\python.exe (echo Abra o iniciar.bat uma vez antes. & pause & exit /b)
.venv\Scripts\python diagnostico.py
pause
