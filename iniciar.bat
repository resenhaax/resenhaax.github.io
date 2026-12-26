@echo off
chcp 65001 >nul
cd /d "%~dp0"
rem Jogos abertos como administrador ignoram controles de um programa sem esse nivel
net session >nul 2>&1 && goto python
set "EU=%~f0"
powershell -NoProfile -Command "try { Start-Process -FilePath $env:EU -Verb RunAs -ErrorAction Stop } catch { exit 1 }" && exit /b
echo Sem permissao de administrador: continuando assim mesmo.

:python
set "PY=python"
where py >nul 2>nul && set "PY=py -3"
if not exist .venv\Scripts\python.exe goto criar
.venv\Scripts\python -c "" >nul 2>nul && goto pacotes
echo Ambiente quebrado, recriando...

:criar
if exist .venv rmdir /s /q .venv
%PY% -c "import sys; sys.exit(sys.version_info < (3, 10))" >nul 2>nul || goto sempython
echo Preparando pela primeira vez, aguarde...
%PY% -m venv .venv || goto falha

:pacotes
fc /b app\requirements.txt .venv\req.ok >nul 2>nul && goto menu
echo Instalando pacotes, aguarde...
.venv\Scripts\python -m pip install -q --disable-pip-version-check -r app\requirements.txt || goto falha
copy /y app\requirements.txt .venv\req.ok >nul

:menu
set "PYTHONDONTWRITEBYTECODE=1"
attrib +h .venv >nul 2>nul
rem remove os arquivos soltos de versoes antigas (agora ficam em app)
if not exist app\servidor.py goto escolha
del /q servidor.py transmissao.py requirements.txt nexo-video.exe diagnostico.py diagnostico.bat diagnostico.txt qrcode.png codificador.json >nul 2>nul
if exist web\index.html rmdir /s /q web
if exist __pycache__ rmdir /s /q __pycache__
del /q nativo\Cargo.toml nativo\Cargo.lock nativo\src\main.rs >nul 2>nul
rmdir nativo\src nativo >nul 2>nul

:escolha
choice /c IT /n /t 3 /d I /m "Iniciando em 3 segundos. Aperte T para testar o video ou I para iniciar agora."
if errorlevel 2 .venv\Scripts\python app\transmissao.py
.venv\Scripts\python app\servidor.py
pause
exit /b

:sempython
echo Instale o Python 3.10 ou mais novo em python.org, marcando "Add to PATH".
pause
exit /b

:falha
echo Falha na instalacao. Verifique a internet e veja o erro acima.
pause
