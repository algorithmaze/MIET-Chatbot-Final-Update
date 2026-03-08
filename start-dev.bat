@echo off
title MIET AI Chatbot - Simple Runner
echo ====================================================
echo      MIET AI HELPDESK SYSTEM - QUICK START
echo ====================================================

:: 1. Cleanup old processes
echo [*] Stopping any existing servers...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000') do taskkill /F /PID %%a /T 2>nul
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :5173') do taskkill /F /PID %%a /T 2>nul

:: 2. Start Backend
echo [*] Starting Backend API (Port 8000)...
if exist "backend\venv\Scripts\activate.bat" (
    start "MIET_BACKEND" cmd /k "cd backend && call venv\Scripts\activate && python main.py"
) else (
    echo [ERROR] Backend virtual environment not found! Run 'npm run setup' first.
)

:: 3. Start Frontend
echo [*] Starting Frontend UI (Port 5173)...
if exist "frontend\node_modules" (
    start "MIET_FRONTEND" cmd /k "cd frontend && npm run dev"
) else (
    echo [ERROR] Frontend dependencies not found! Run 'npm run setup' first.
)

echo.
echo ----------------------------------------------------
echo [SUCCESS] Launch commands sent!
echo Check the new windows for status.
echo ----------------------------------------------------
echo  - Frontend: http://localhost:5173
echo  - Backend:  http://localhost:8000/status
echo ----------------------------------------------------
timeout /t 5

