#!/bin/bash

# ----------------------------------------------------
# MIET AI HELPDESK SYSTEM - BOOT LOADER (R-APP)
# ----------------------------------------------------

echo "===================================================="
echo "     MIET AI HELPDESK SYSTEM - BOOT LOADER"
echo "===================================================="

# 1. PORT CLEANUP (8000 & 5173)
echo "[*] Checking for existing processes on ports 8000 and 5173..."
if command -v fuser &> /dev/null; then
    fuser -k 8000/tcp 2>/dev/null
    fuser -k 5173/tcp 2>/dev/null
else
    # Fallback for systems without fuser
    lsof -i tcp:8000 -t | xargs -r kill -9
    lsof -i tcp:5173 -t | xargs -r kill -9
fi

# 2. BACKEND VALIDATION
echo "[*] Initializing Backend..."
if [ ! -d "backend/venv" ]; then
    echo "[!] Backend virtual environment not found. Creating..."
    cd backend
    python3 -m venv venv
    cd ..
fi

echo "[*] Checking/Installing Backend Dependencies..."
cd backend
source venv/bin/activate
pip install -q -r requirements.txt
cd ..

# Optional Knowledge Base Pre-processing
echo ""
read -p "[?] Do you want to run AI Knowledge Base Pre-processing (MIET.pdf)? (y/n): " run_pre
if [[ $run_pre == "y" || $run_pre == "Y" ]]; then
    echo "[*] Processing MIET.pdf Knowledge Base..."
    source backend/venv/bin/activate
    python3 pre_process_ai.py
fi

# 3. FRONTEND VALIDATION
echo "[*] Initializing Frontend..."
if [ ! -d "frontend/node_modules" ]; then
    echo "[!] Frontend dependencies not found. Installing..."
    cd frontend
    npm install
    cd ..
else
    echo "[*] Verifying Frontend Dependencies..."
    cd frontend
    npm install --quiet
    cd ..
fi

# 4. LAUNCH SYSTEM
echo "----------------------------------------------------"
echo "[SUCCESS] Launching servers..."
echo "----------------------------------------------------"

# Function to stop everything on exit
cleanup() {
    echo ""
    echo "[*] Stopping servers..."
    kill $(jobs -p)
    exit
}
trap cleanup SIGINT SIGTERM

# Start Backend
echo "[*] Starting Backend (Port 8000)..."
cd backend && source venv/bin/activate && python3 main.py &
BACKEND_PID=$!
cd ..

# Start Frontend
echo "[*] Starting Frontend (Port 5173)..."
cd frontend && npm run dev &
FRONTEND_PID=$!
cd ..

echo "----------------------------------------------------"
echo "[INFO] Backend at: http://localhost:8000"
echo "[INFO] Frontend at: http://localhost:5173"
echo "----------------------------------------------------"
echo "Press Ctrl+C to stop both servers."

wait

