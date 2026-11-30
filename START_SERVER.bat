@echo off
title IET DAVV Student Portal Server
cd /d "%~dp0"
echo ========================================================
echo   Starting IET DAVV Student Portal Server...
echo ========================================================
echo.
echo Browser will open automatically at: http://localhost:5173/
echo Press Ctrl + C anytime in this window to stop the server.
echo.
timeout /t 2 /nobreak >nul
start http://localhost:5173/
call npm.cmd run dev
pause
