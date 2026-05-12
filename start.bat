@echo off
title File Upload System

echo Installing backend dependencies...
cd /d "%~dp0backend"
call npm install

echo Starting Backend...
start "Backend" cmd /k "npm start"

echo Installing frontend dependencies...
cd /d "%~dp0frontend"
call npm install

echo Starting Frontend...
start "Frontend" cmd /k "npm run dev"

echo Waiting for frontend to be ready...
timeout /t 10 /nobreak >nul

echo Opening in Chrome...
start chrome http://localhost:5173
