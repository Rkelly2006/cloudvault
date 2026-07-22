@echo off
REM Double-click this file to start the backend dev server.
REM Keeps the window open if it crashes so you can read the error.

title CloudVault Backend
cd /d "%~dp0"

if not exist node_modules (
  echo Installing dependencies for the first time...
  echo This takes ~1-2 minutes.
  call npm install
)

if not exist .env (
  echo.
  echo  WARNING: backend\.env does not exist.
  echo  Copy backend\.env.example to backend\.env and fill in SUPABASE_URL,
  echo  SUPABASE_SERVICE_ROLE_KEY, and JWT_SECRET before continuing.
  echo.
  pause
)

echo.
echo Starting backend on http://localhost:5000 ...
echo Press Ctrl+C to stop.
echo.

call npm run dev

echo.
echo Backend stopped. Press any key to close.
pause >nul
