@echo off
setlocal
title [GrabOn] Backend API Server — FastAPI
color 0A

:: Professional console styling characters
set "PREFIX= [SERVER] "
set "SEP======================================================================="

echo.
echo %SEP%
echo           GrabOn ROAS Intelligence Platform — Backend Server
echo %SEP%
echo.

:: Navigate to the Backend folder
cd /d "%~dp0Backend"

:: Check for .env file
if not exist ".env" (
    color 0E
    echo ⚠️  [WARNING] Backend\.env not found!
    echo    Please create Backend\.env and add your CLAUDE_API_KEY.
    echo    Otherwise, the Narrative AI generation will fail.
    echo.
    color 0A
)

:: Check for Virtual Environment
echo %PREFIX% Checking Python virtual environment...
if not exist "venv\Scripts\activate.bat" (
    color 0E
    echo ⏳  [SETUP] Virtual environment 'venv' not found. Creating it now...
    python -m venv venv
    if errorlevel 1 (
        color 0C
        echo ❌  [ERROR] Failed to create virtual environment!
        echo    Is Python 3.11+ installed and in your PATH?
        pause
        exit /b 1
    )
    echo ✅  [SUCCESS] Virtual environment created.
    echo.
    
    echo ⏳  [SETUP] Installing dependencies from requirements.txt...
    call venv\Scripts\activate.bat
    pip install -r requirements.txt
    if errorlevel 1 (
        color 0C
        echo ❌  [ERROR] Failed to install dependencies!
        pause
        exit /b 1
    )
    echo ✅  [SUCCESS] Dependencies installed successfully.
    color 0A
) else (
    echo ✅  [OK] Virtual environment found.
    call venv\Scripts\activate.bat
)

echo.
echo %SEP%
echo  🌐 API Base URL :  http://localhost:8000
echo  📚 Swagger UI   :  http://localhost:8000/docs
echo  🩺 Health Check :  http://localhost:8000/api/health
echo %SEP%
echo.

echo 🚀  [STARTING] Launching Uvicorn ASGI server on port 8000...
echo 🛑  [STOP] Press Ctrl+C at any time to shut down the server.
echo.

:: Start Uvicorn
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload

echo.
color 0C
echo 🛑  [STOPPED] Backend server has shut down.
pause
