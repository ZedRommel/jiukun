# Unified Auth Backend

Simple FastAPI backend for the Unified Auth frontend application.

## Quick Start

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the backend:**
   ```bash
   python run.py
   ```

3. **Access the API:**
   - API: http://localhost:8000
   - Documentation: http://localhost:8000/docs
   - Alternative docs: http://localhost:8000/redoc

## API Endpoints

### Authentication
- `POST /api/auth/login` - Login with username/password
- `POST /api/auth/change-password` - Change admin password

### Users
- `GET /api/users` - List all users
- `POST /api/users` - Create new user

### Platforms
- `GET /api/platforms` - List all platforms

### Roles
- `GET /api/roles` - List all roles

### User-Platform-Roles
- `GET /api/user-platform-roles` - Get all role assignments
- `POST /api/users/{user_id}/roles` - Update user roles

### Secrets
- `GET /api/users/{user_id}/secrets` - Get user secrets
- `POST /api/users/{user_id}/secrets` - Add user secret
- `DELETE /api/secrets/{secret_id}` - Delete secret

### Audit Logs
- `GET /api/audit-logs` - Get audit logs

## Database

Uses SQLite database (`unified_auth.db`) with sample data pre-populated.

## Default Credentials

- Username: `admin`
- Password: `admin123`

## CORS

Configured to accept requests from `http://localhost:3000` (frontend dev server).
