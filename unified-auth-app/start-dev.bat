@echo off
REM Start the full Unified Auth application (backend + frontend)

echo 🚀 Starting Unified Auth Application
echo ====================================

REM Check if ports are in use (simple check)
netstat -an | find "8000" >nul 2>&1
if %errorlevel%==0 (
    echo ❌ Port 8000 is already in use. Please stop the service using that port first.
    pause
    exit /b 1
)

netstat -an | find "3000" >nul 2>&1
if %errorlevel%==0 (
    echo ❌ Port 3000 is already in use. Please stop the service using that port first.
    pause
    exit /b 1
)

echo ✅ Ports 8000 (backend) and 3000 (frontend) are available

REM Start backend
echo 🔧 Starting FastAPI backend on port 8000...
cd backend
start "Backend" python run.py
cd ..

REM Wait a bit for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend
echo 🎨 Starting React frontend on port 3000...
start "Frontend" npm run dev

REM Wait a bit for frontend to start
timeout /t 3 /nobreak >nul

echo.
echo 🎉 Application started successfully!
echo ====================================
echo 📡 Backend API:     http://localhost:8000
echo 🌐 Frontend:        http://localhost:3000
echo 📚 API Docs:        http://localhost:8000/docs
echo.
echo Default login credentials:
echo Username: admin
echo Password: admin123
echo.
echo Press any key to exit...
pause >nul
