@echo off
echo ========================================
echo   File Upload System - Starting...
echo ========================================
echo.

cd backend
echo [1/2] Starting Backend Server (Port 8080)...
start "Backend Server" cmd /k "node src/server.js"
timeout /t 3 /nobreak >nul

cd ..\frontend
echo [2/2] Starting Frontend Server (Port 5173)...
start "Frontend Server" cmd /k "npm run dev"

echo.
echo ========================================
echo   Servers Started!
echo ========================================
echo.
echo Backend:  http://localhost:8080
echo Frontend: http://localhost:5173
echo.
echo Press any key to open the app in your browser...
pause >nul

start http://localhost:5173

echo.
echo To stop servers, close the terminal windows.
echo.
