@echo off
title Push & Deploy to GitHub
cd /d "%~dp0"
echo ========================================================
echo   Pushing latest changes to GitHub & Deploying...
echo ========================================================
echo.
git add .
set /p msg="Enter commit message (or press Enter for default): "
if "%msg%"=="" set msg=Update IET DAVV Portal
git commit -m "%msg%"
git push origin main
echo.
echo ========================================================
echo   Pushed to GitHub successfully!
echo   GitHub Actions is now deploying your live site!
echo ========================================================
pause
