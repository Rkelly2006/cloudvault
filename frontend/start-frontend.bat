@echo off
REM Double-click this file to start the frontend (Vite dev server).

title CloudVault Frontend
cd /d "%~dp0"

if not exist node_modules (
  echo Installing dependencies for the first time...
  echo This takes ~1-2 minutes.
  call npm install
)

echo.
echo Starting frontend on http://localhost:5173 ...
echo Press Ctrl+C to stop.
echo.

call npm run dev

echo.
echo Frontend stopped. Press any key to close.
pause >nul
