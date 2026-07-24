@echo off
REM Double-click this file to start the ML microservice (FastAPI / uvicorn).
REM Keeps the window open if it crashes so you can read the error.

title CloudVault ML Service
cd /d "%~dp0"

if not exist ".venv" (
  echo Creating Python virtual environment (first run)...
  python -m venv .venv
)

REM Install dependencies if uvicorn isn't importable yet.
call ".venv\Scripts\python.exe" -c "import uvicorn" 2>nul
if errorlevel 1 (
  echo Installing Python dependencies... this takes a minute.
  call ".venv\Scripts\python.exe" -m pip install -r requirements.txt
)

if not exist .env (
  echo.
  echo  NOTE: ml-service\.env not found. The service runs, but API-key auth is
  echo  effectively disabled. Copy ml-service\.env.example to .env to set a key
  echo  matching ML_SERVICE_API_KEY in backend\.env.
  echo.
)

echo.
echo Starting ML service on http://localhost:8000 ...
echo Press Ctrl+C to stop.
echo.

call ".venv\Scripts\python.exe" -m uvicorn app.main:app --port 8000

echo.
echo ML service stopped. Press any key to close.
pause >nul
