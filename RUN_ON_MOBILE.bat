@echo off
title IET DAVV Mobile Access Launcher
cd /d "%~dp0"
echo ========================================================
echo   Starting IET DAVV Server for Mobile Access...
echo ========================================================
echo.
echo [1/2] Checking Local Dev Server...
start "" /b npm.cmd run dev
timeout /t 3 /nobreak >nul
echo.
echo [2/2] Connecting Cloudflare Secure Mobile Tunnel...
echo.
echo ========================================================
echo  Open the "https://....trycloudflare.com" link below
echo  on ANY Mobile Phone (Works on 4G/5G, Wi-Fi, anywhere!)
echo  Press Ctrl + C to stop the tunnel.
echo ========================================================
echo.
cloudflared.exe tunnel --url http://localhost:5173
pause
