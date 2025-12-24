#!/bin/bash

# Start the full Unified Auth application (backend + frontend)

echo "🚀 Starting Unified Auth Application"
echo "===================================="

# Function to check if port is in use
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "❌ Port $1 is already in use. Please stop the service using that port first."
        exit 1
    fi
}

# Check if ports are available
check_port 8000
check_port 3000

echo "✅ Ports 8000 (backend) and 3000 (frontend) are available"

# Start backend in background
echo "🔧 Starting FastAPI backend on port 8000..."
cd backend
python run.py &
BACKEND_PID=$!
cd ..

# Wait a bit for backend to start
sleep 3

# Start frontend in background
echo "🎨 Starting React frontend on port 3000..."
npm run dev &
FRONTEND_PID=$!

# Wait a bit for frontend to start
sleep 3

echo ""
echo "🎉 Application started successfully!"
echo "===================================="
echo "📡 Backend API:     http://localhost:8000"
echo "🌐 Frontend:        http://localhost:3000"
echo "📚 API Docs:        http://localhost:8000/docs"
echo ""
echo "🛑 To stop both services, press Ctrl+C or run:"
echo "   kill $BACKEND_PID $FRONTEND_PID"
echo ""
echo "Default login credentials:"
echo "Username: admin"
echo "Password: admin123"
echo ""

# Wait for Ctrl+C
trap "echo '🛑 Stopping services...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait
