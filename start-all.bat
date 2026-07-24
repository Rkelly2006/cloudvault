@echo off
REM Launches backend + frontend + ML service, each in its own window.
REM Double-click from the project root.

cd /d "%~dp0"

start "CloudVault Backend"  cmd /k "cd backend && start-backend.bat"
timeout /t 2 /nobreak >nul
start "CloudVault ML"       cmd /k "cd ml-service && start-ml.bat"
timeout /t 2 /nobreak >nul
start "CloudVault Frontend" cmd /k "cd frontend && start-frontend.bat"

echo.
echo Three terminals are starting up. Wait ~30-60 seconds, then open:
echo   http://localhost:5173
echo.
pause
