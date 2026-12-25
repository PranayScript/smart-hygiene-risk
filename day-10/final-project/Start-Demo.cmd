@echo off
setlocal
cd /d "%~dp0"
if exist ".venv\Scripts\python.exe" goto packages
py -3.12 -m venv .venv
if errorlevel 1 goto failed
:packages
".venv\Scripts\python.exe" -m pip install --disable-pip-version-check -r requirements.txt
if errorlevel 1 goto failed
echo Browse to http://127.0.0.1:8000 and keep this window open.
echo Press Ctrl+C here to stop.
".venv\Scripts\python.exe" -m uvicorn backend.main:app --host 127.0.0.1 --port 8000
if errorlevel 1 goto failed
exit /b 0
:failed
echo Could not start. Check Python 3.12, your internet connection and port 8000.
echo See DEPLOYMENT.md in the project folder.
pause
exit /b 1
