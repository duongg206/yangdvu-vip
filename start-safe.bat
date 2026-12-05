@echo off
setlocal
title YangDvu VIP - Local Studio (Safe)
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Chua cai Node.js 20+.
    pause
    exit /b 1
)

if not exist "%~dp0dist\server.js" (
    echo [ERROR] Chua build dist\server.js. Hay chay: npm install ^&^& npm run build
    pause
    exit /b 1
)

if not exist "%~dp0out" mkdir "%~dp0out"

chcp 65001 >nul
start "" "http://127.0.0.1:8787"
node --permission --allow-fs-read="%~dp0*" --allow-fs-write="%~dp0out\*" "%~dp0dist\server.js" %*
set "EXIT_CODE=%ERRORLEVEL%"
if not "%EXIT_CODE%"=="0" pause
exit /b %EXIT_CODE%
