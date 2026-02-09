@echo off
setlocal
cd /d "%~dp0"
title E.L.I.T.H OS - Launcher

echo ========================================================
echo   E.L.I.T.H - Elite Local Intelligence Tactical Hub
echo   System Version: 1.0.0-ALPHA
echo ========================================================
echo.

:: 1. Check for Ollama (AI Engine)
echo [*] Checking Local Intelligence Engine (Ollama)...
tasklist /FI "IMAGENAME eq ollama.exe" 2>NUL | find /I /N "ollama.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo [OK] AI Engine is active.
) else (
    echo [!] AI Engine not detected. Attempting to start...
    start /min "E.L.I.T.H AI Core" ollama serve
    echo [OK] AI Engine start signal sent. Waiting for initialization...
    timeout /t 5 /nobreak >nul
)

:: 2. Start the System
echo [*] Initializing System Interface...
echo.
call npm run dev

:: Pause on exit if it crashes
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [!] System crashed or closed with error code %ERRORLEVEL%.
    pause
)
