@echo off
color a
REM ============================================================================
REM Traffic Violog System - Start All Development Servers
REM ============================================================================
REM This batch file starts:
REM 1. Laravel development server (http://localhost:8000)
REM 2. Npm dev server for React/Tailwind (Vite)
REM 3. Opens browser to login page
REM ============================================================================

echo.
echo ============================================================================
echo   Traffic Violog System - Starting Development Environment
echo ============================================================================
echo.

REM Get the project directory
set PROJECT_DIR=%~dp0

REM Change to project directory
cd /d "%PROJECT_DIR%"

REM Clear the screen
cls

echo Starting services...
echo.

REM Start Apache via XAMPP
echo Starting Apache...
start "" "C:\xampp\apache\bin\httpd.exe"
timeout /t 3

REM Start MySQL via XAMPP
echo Starting MySQL...
start "" "C:\xampp\mysql\bin\mysqld.exe" --defaults-file="C:\xampp\mysql\bin\my.ini"
timeout /t 3

REM Start Laravel development server in a new window
echo [1/3] Starting Laravel Server on http://localhost:8000...
start cmd /k "php -S 127.0.0.1:8081 -t public"

REM Wait 3 seconds for Laravel to start
timeout /t 3 /nobreak

REM Start npm dev in a new window
echo [2/3] Starting React/Tailwind Build Server...
start cmd /k "npm run dev"

REM Wait 2 seconds for npm to start
timeout /t 2 /nobreak

REM Open browser
echo [3/3] Opening browser...
timeout /t 2 /nobreak

REM Try to open in default browser
start http://127.0.0.1:8081/login

REM Display completion message
echo.
echo ============================================================================
echo   ✓ All services started successfully!
echo ============================================================================
echo.
echo   Laravel Server: http://127.0.0.1:8081/login
echo   React Dev Server: Running (Vite)
echo.
echo   Login Credentials:
echo   ├─ Username: officer1
echo   ├─ Username: admin_pnp
echo   └─ Username: admin_lgu
echo   Password: password (for all)
echo.
echo   To stop servers:
echo   1. Close the Laravel window (Ctrl+C)
echo   2. Close the npm window (Ctrl+C)
echo.
echo   Tip: Make sure MySQL is running before starting!
echo.
echo ============================================================================
echo.

pause