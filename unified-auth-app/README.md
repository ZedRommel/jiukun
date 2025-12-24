# Unified Auth Administration System

A complete **Role-Based Access Control (RBAC)** administration interface for managing users, platforms, and permissions across AI/ML platforms.

## 📋 What This Application Does

This is a **full-stack web application** that provides:

- **👥 User Management**: Create users, assign roles, manage permissions
- **🏢 Multi-Platform Support**: Manage access across different AI/ML platforms (EVAL, TRAIN, DATA)
- **🔐 Role-Based Access Control**: Admin, Developer, and Viewer roles with granular permissions
- **🔑 Secret Management**: Store and manage API keys securely
- **📊 Audit Logging**: Track all authentication and permission changes
- **🎨 Modern UI**: Professional admin dashboard built with React and Tailwind CSS

**Perfect for managing access control in AI/ML environments where different users need different levels of access to various platforms and tools.**

## 🚀 Quick Start - Run the Application

### Prerequisites

#### Python Installation
- **Download:** [python.org](https://python.org) (choose Python 3.8 or higher)
- **Verification:** Open terminal/command prompt and run:
  ```bash
  python --version
  # Should show Python 3.8.x or higher
  ```

#### Node.js Installation
- **Download:** [nodejs.org](https://nodejs.org) (LTS version recommended)
- **Verification:** Open terminal/command prompt and run:
  ```bash
  node --version
  # Should show v16.x.x or higher
  ```

### Option 1: Run Everything at Once (Recommended)

**macOS/Linux:**
```bash
# Make the script executable (run this once)
chmod +x start-dev.sh

# Run both backend and frontend
./start-dev.sh
```

**Windows:**
```cmd
REM Open Command Prompt or PowerShell in the project folder
REM Then run:
start-dev.bat
```
> **Windows Tip:** You can also double-click `start-dev.bat` in File Explorer

### Option 2: Run Services Separately (Manual Setup)

#### Backend Setup:
**macOS/Linux:**
```bash
# Navigate to backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Start the backend server
python run.py
```

**Windows:**
```cmd
REM Navigate to backend directory
cd backend

REM Install Python dependencies
pip install -r requirements.txt

REM Start the backend server
python run.py
```

#### Frontend Setup:
**macOS/Linux/Windows:**
```bash
# Install Node.js dependencies
npm install

# Start the development server
npm run dev
```

### Access the Application

Once running, open your browser and go to:
- **Application:** http://localhost:3000
- **API Documentation:** http://localhost:8000/docs

## 🔑 Default Login Credentials

- **Username:** `admin`
- **Password:** `admin123`

## 🏗️ Architecture

- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: FastAPI + SQLite
- **UI**: Professional admin dashboard with data visualization

## 📚 API Documentation

Once running, visit:
- **API Docs:** http://localhost:8000/docs
- **Alternative Docs:** http://localhost:8000/redoc

## 🗂️ Project Structure

```
unified-auth-app/
├── backend/                 # FastAPI backend
│   ├── main.py             # Main API application
│   ├── requirements.txt    # Python dependencies
│   ├── run.py             # Backend startup script
│   └── README.md          # Backend documentation
├── components/             # React components
├── services/               # API client and mock data
├── types.ts               # TypeScript interfaces
├── package.json           # Frontend dependencies
└── README.md              # This file
```

## 🎯 Features

### User Management
- ✅ Create and manage users
- ✅ Role assignment per platform
- ✅ User activation/deactivation

### Platform Management
- ✅ Multiple platform support (EVAL, TRAIN, DATA)
- ✅ Platform-specific configurations
- ✅ OAuth integration setup

### Role-Based Access Control
- ✅ Administrator, Developer, Viewer roles
- ✅ Platform-specific permissions
- ✅ Bulk role updates

### Security & Secrets
- ✅ API key management
- ✅ Platform-specific secrets
- ✅ Secure credential storage

### Audit & Monitoring
- ✅ Activity logging
- ✅ Login tracking
- ✅ Permission change history

## 🔧 Development

### Backend Only
```bash
cd backend
pip install -r requirements.txt
python run.py
```

### Frontend Only
```bash
npm install
npm run dev
```

### Database
- Uses SQLite (`backend/unified_auth.db`)
- Auto-initializes with sample data
- No migrations needed for development

## 📊 Sample Data

The application comes pre-loaded with:
- **4 sample users** (zhangsan, lisi, wangwu, alice_dev)
- **3 platforms** (Model Evaluation, Training Submission, Data Management)
- **3 roles** (Administrator, Algorithm Engineer, Observer)
- **Pre-assigned permissions** for demonstration

## 🛠️ API Endpoints

### Authentication
- `POST /api/auth/login` - User authentication
- `POST /api/auth/change-password` - Password management

### Core Data
- `GET /api/users` - User management
- `GET /api/platforms` - Platform listing
- `GET /api/roles` - Role definitions
- `GET /api/user-platform-roles` - Permission assignments

### Advanced Features
- `POST /api/users/{id}/roles` - Update user permissions
- `GET /api/users/{id}/secrets` - API key management
- `GET /api/audit-logs` - Activity monitoring

## 🐛 Troubleshooting

### Port Already in Use
If you see "port 8000/3000 already in use":
**macOS/Linux:**
```bash
# Find and kill process using port 8000
lsof -ti:8000 | xargs kill -9

# Find and kill process using port 3000
lsof -ti:3000 | xargs kill -9
```

**Windows:**
```cmd
REM Kill process using port 8000
for /f "tokens=5" %a in ('netstat -ano ^| findstr :8000') do taskkill /PID %a /F

REM Kill process using port 3000
for /f "tokens=5" %a in ('netstat -ano ^| findstr :3000') do taskkill /PID %a /F
```

### Python Command Not Found
If `python` doesn't work, try `python3`:
```bash
python3 run.py
```

### Permission Errors
**macOS/Linux:** If you get permission errors, the scripts might need execute permissions:
```bash
chmod +x start-dev.sh
chmod +x backend/run.py
```

### Database Issues
The SQLite database (`backend/unified_auth.db`) is created automatically. If you need to reset:
```bash
rm backend/unified_auth.db
```
Then restart the backend to recreate with sample data.

### Can't Access Application
- Backend should be at: http://localhost:8000
- Frontend should be at: http://localhost:3000
- Make sure both services are running (check terminal for error messages)

### Need Help?
Check the console output in your terminal for error messages and search for solutions online.
