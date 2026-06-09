@echo off
title Start React + Express Development Servers

echo =====================================
echo   Starting Backend and Frontend...
echo =====================================

REM Start Backend
start "Backend - Express" cmd /k "cd /d %~dp0backend && npm install && npm run dev"

REM Start Frontend
start "Frontend - React" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo Backend and Frontend are starting in separate windows.
echo.
pause