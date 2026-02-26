@echo off
setlocal
title [GrabOn] Frontend Dashboard — React/Vite
color 0B

:: Professional console styling characters
set "PREFIX= [CLIENT] "
set "SEP======================================================================="

echo.
echo %SEP%
echo           GrabOn ROAS Intelligence Platform — Frontend Dashboard
echo %SEP%
echo.

:: Navigate to the Frontend folder
cd /d "%~dp0Frontend"

:: Check for .env file
if not exist ".env" (
    color 0E
    echo ⚠️  [WARNING] Frontend\.env not found!
    echo    Make sure you created it with VITE_API_URL=http://localhost:8000
    echo.
    color 0B
)

:: Check for node_modules
echo %PREFIX% Checking Node.js dependencies...
if not exist "node_modules" (
    color 0E
    echo ⏳  [SETUP] 'node_modules' not found. Running npm install...
    call npm install
    if errorlevel 1 (
        color 0C
        echo ❌  [ERROR] npm install failed!
        echo    Is Node.js 18+ installed and in your PATH?
        pause
        exit /b 1
    )
    echo ✅  [SUCCESS] Dependencies installed successfully.
    color 0B
) else (
    echo ✅  [OK] Dependencies found.
)

echo.
echo %SEP%
echo  🖥️  Dashboard URL :  http://localhost:5173
echo  🔗  API Backend   :  http://localhost:8000
echo                      (Ensure backend.bat is running separately!)
echo %SEP%
echo.

echo 🚀  [STARTING] Launching Vite development server on port 5173...
echo 🛑  [STOP] Press Ctrl+C at any time to shut down the server.
echo.

:: Start Vite
call npm run dev -- --port 5173

echo.
color 0C
echo 🛑  [STOPPED] Frontend server has shut down.
pause
