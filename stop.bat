@echo off

color c
REM ============================================================================
REM Traffic Violog System - Stop All Servers
REM ============================================================================

echo.
echo ============================================================================
echo   Stopping Traffic Violog Development Servers...
echo ============================================================================
echo.

REM Kill Laravel process
echo Stopping Laravel Server...
taskkill /FI "WINDOWTITLE eq Traffic Violog - Laravel Server" /T /F 2>NUL
if %ERRORLEVEL% EQU 0 (
    echo ✓ Laravel Server stopped
) else (
    echo ⚠ Laravel Server not found (may have been stopped already)
)

REM Kill npm process
echo Stopping React Dev Server...
taskkill /FI "WINDOWTITLE eq Traffic Violog - React Dev Server" /T /F 2>NUL
if %ERRORLEVEL% EQU 0 (
    echo ✓ React Dev Server stopped
) else (
    echo ⚠ React Dev Server not found (may have been stopped already)
)

REM Alternative method - kill by process name
taskkill /IM php.exe /F 2>NUL >NUL
taskkill /IM node.exe /F 2>NUL >NUL

echo.
echo ============================================================================
echo   All servers stopped!
echo ============================================================================
echo.

pause