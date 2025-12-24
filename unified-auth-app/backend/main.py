from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import sqlite3
import json

app = FastAPI(title="Unified Auth API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Frontend dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
DATABASE_URL = "unified_auth.db"

def get_db_connection():
    conn = sqlite3.connect(DATABASE_URL)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Users table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            user_id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            is_active BOOLEAN DEFAULT 1,
            created_at TEXT NOT NULL
        )
    ''')

    # Platforms table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS platforms (
            platform_id INTEGER PRIMARY KEY AUTOINCREMENT,
            platform_code TEXT UNIQUE NOT NULL,
            platform_name TEXT NOT NULL,
            description TEXT,
            client_id TEXT,
            client_secret TEXT,
            callback_url TEXT,
            status TEXT DEFAULT 'active'
        )
    ''')

    # Roles table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS roles (
            role_id INTEGER PRIMARY KEY AUTOINCREMENT,
            role_code TEXT UNIQUE NOT NULL,
            role_name TEXT NOT NULL
        )
    ''')

    # User Platform Roles table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_platform_roles (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            platform_id INTEGER NOT NULL,
            role_id INTEGER NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (user_id),
            FOREIGN KEY (platform_id) REFERENCES platforms (platform_id),
            FOREIGN KEY (role_id) REFERENCES roles (role_id),
            UNIQUE(user_id, platform_id)
        )
    ''')

    # User Secrets table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_secrets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            platform_id INTEGER,
            key_name TEXT NOT NULL,
            key_value TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (user_id),
            FOREIGN KEY (platform_id) REFERENCES platforms (platform_id)
        )
    ''')

    # Audit Logs table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS audit_logs (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL,
            username TEXT NOT NULL,
            action TEXT NOT NULL,
            platform_code TEXT NOT NULL,
            timestamp TEXT NOT NULL,
            ip_address TEXT NOT NULL,
            status TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users (user_id)
        )
    ''')

    # Insert default roles
    cursor.execute("INSERT OR IGNORE INTO roles (role_code, role_name) VALUES (?, ?)", ("admin", "Administrator"))
    cursor.execute("INSERT OR IGNORE INTO roles (role_code, role_name) VALUES (?, ?)", ("dev", "Algorithm Engineer"))
    cursor.execute("INSERT OR IGNORE INTO roles (role_code, role_name) VALUES (?, ?)", ("viewer", "Observer"))

    # Insert sample platforms
    cursor.execute('''
        INSERT OR IGNORE INTO platforms (platform_code, platform_name, description, client_id, client_secret, callback_url, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', ("EVAL", "Model Evaluation", "System for evaluating model performance metrics", "cli_eval_998877", "sec_live_x8s7d6f5g4h3j2k1", "https://eval.ai-corp.com/auth/callback", "active"))

    cursor.execute('''
        INSERT OR IGNORE INTO platforms (platform_code, platform_name, description, client_id, client_secret, callback_url, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', ("TRAIN", "Training Submission", "Cluster job submission for model training", "cli_train_112233", "sec_live_m5n6b7v8c9x0z1", "https://train.internal/login/oauth2/code/unified-auth", "development"))

    cursor.execute('''
        INSERT OR IGNORE INTO platforms (platform_code, platform_name, description, client_id, client_secret, callback_url, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    ''', ("DATA", "Data Management", "Dataset synchronization and versioning", "cli_data_445566", "sec_live_q1w2e3r4t5y6u7", "http://localhost:3000/api/auth/callback", "active"))

    # Insert sample users
    cursor.execute('''
        INSERT OR IGNORE INTO users (user_id, username, email, is_active, created_at)
        VALUES (?, ?, ?, ?, ?)
    ''', ("u-1001", "zhangsan", "zhangsan@ai-corp.com", 1, "2023-10-01T10:00:00Z"))

    cursor.execute('''
        INSERT OR IGNORE INTO users (user_id, username, email, is_active, created_at)
        VALUES (?, ?, ?, ?, ?)
    ''', ("u-1002", "lisi", "lisi@ai-corp.com", 1, "2023-10-05T14:30:00Z"))

    cursor.execute('''
        INSERT OR IGNORE INTO users (user_id, username, email, is_active, created_at)
        VALUES (?, ?, ?, ?, ?)
    ''', ("u-1003", "wangwu", "wangwu@ai-corp.com", 0, "2023-11-12T09:15:00Z"))

    cursor.execute('''
        INSERT OR IGNORE INTO users (user_id, username, email, is_active, created_at)
        VALUES (?, ?, ?, ?, ?)
    ''', ("u-1004", "alice_dev", "alice@ai-corp.com", 1, "2023-12-01T11:00:00Z"))

    # Insert sample user-platform-roles
    cursor.execute("INSERT OR IGNORE INTO user_platform_roles (user_id, platform_id, role_id) VALUES (?, ?, ?)", ("u-1001", 1, 1))  # zhangsan admin on EVAL
    cursor.execute("INSERT OR IGNORE INTO user_platform_roles (user_id, platform_id, role_id) VALUES (?, ?, ?)", ("u-1001", 3, 3))  # zhangsan viewer on DATA
    cursor.execute("INSERT OR IGNORE INTO user_platform_roles (user_id, platform_id, role_id) VALUES (?, ?, ?)", ("u-1002", 2, 2))  # lisi dev on TRAIN
    cursor.execute("INSERT OR IGNORE INTO user_platform_roles (user_id, platform_id, role_id) VALUES (?, ?, ?)", ("u-1002", 1, 2))  # lisi dev on EVAL
    cursor.execute("INSERT OR IGNORE INTO user_platform_roles (user_id, platform_id, role_id) VALUES (?, ?, ?)", ("u-1004", 1, 1))  # alice admin on EVAL
    cursor.execute("INSERT OR IGNORE INTO user_platform_roles (user_id, platform_id, role_id) VALUES (?, ?, ?)", ("u-1004", 2, 1))  # alice admin on TRAIN
    cursor.execute("INSERT OR IGNORE INTO user_platform_roles (user_id, platform_id, role_id) VALUES (?, ?, ?)", ("u-1004", 3, 1))  # alice admin on DATA

    conn.commit()
    conn.close()

# Pydantic models
class User(BaseModel):
    user_id: str
    username: str
    email: str
    is_active: bool
    created_at: str

class Platform(BaseModel):
    platform_id: int
    platform_code: str
    platform_name: str
    description: str
    client_id: Optional[str] = None
    client_secret: Optional[str] = None
    callback_url: Optional[str] = None
    status: Optional[str] = "active"

class Role(BaseModel):
    role_id: int
    role_code: str
    role_name: str

class UserPlatformRole(BaseModel):
    id: int
    user_id: str
    platform_id: int
    role_id: int

class UserSecret(BaseModel):
    id: int
    user_id: str
    platform_id: Optional[int] = None
    key_name: str
    key_value: str

class AuditLog(BaseModel):
    id: int
    user_id: str
    username: str
    action: str
    platform_code: str
    timestamp: str
    ip_address: str
    status: str

class LoginRequest(BaseModel):
    username: str
    password: str

class RoleUpdate(BaseModel):
    platform_id: int
    role_id: Optional[int] = None

class CreateUserRequest(BaseModel):
    username: str
    email: str

class CreateSecretRequest(BaseModel):
    user_id: str
    platform_id: Optional[int] = None
    key_name: str
    key_value: str

# Initialize database on startup
@app.on_event("startup")
async def startup_event():
    init_db()

# Auth endpoints
@app.post("/api/auth/login")
async def login(request: LoginRequest):
    # Simple hardcoded authentication for demo
    if request.username == "admin" and request.password == "admin123":
        return {"success": True, "message": "Login successful"}
    else:
        raise HTTPException(status_code=401, detail="Invalid credentials")

@app.post("/api/auth/change-password")
async def change_password(data: dict):
    # For demo purposes, just return success
    return {"success": True, "message": "Password changed"}

# User endpoints
@app.get("/api/users", response_model=List[User])
async def get_users():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM users ORDER BY created_at DESC")
    rows = cursor.fetchall()
    conn.close()

    users = []
    for row in rows:
        users.append(User(
            user_id=row['user_id'],
            username=row['username'],
            email=row['email'],
            is_active=bool(row['is_active']),
            created_at=row['created_at']
        ))
    return users

@app.post("/api/users", response_model=User)
async def create_user(request: CreateUserRequest):
    import uuid
    user_id = f"u-{int(uuid.uuid4().hex[:6], 16)}"

    conn = get_db_connection()
    cursor = conn.cursor()

    # Check if username or email already exists
    cursor.execute("SELECT COUNT(*) FROM users WHERE username = ? OR email = ?", (request.username, request.email))
    if cursor.fetchone()[0] > 0:
        conn.close()
        raise HTTPException(status_code=400, detail="Username or email already exists")

    created_at = datetime.utcnow().isoformat() + "Z"

    cursor.execute('''
        INSERT INTO users (user_id, username, email, is_active, created_at)
        VALUES (?, ?, ?, ?, ?)
    ''', (user_id, request.username, request.email, True, created_at))

    conn.commit()
    conn.close()

    return User(
        user_id=user_id,
        username=request.username,
        email=request.email,
        is_active=True,
        created_at=created_at
    )

# Platform endpoints
@app.get("/api/platforms", response_model=List[Platform])
async def get_platforms():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM platforms ORDER BY platform_id")
    rows = cursor.fetchall()
    conn.close()

    platforms = []
    for row in rows:
        platforms.append(Platform(
            platform_id=row['platform_id'],
            platform_code=row['platform_code'],
            platform_name=row['platform_name'],
            description=row['description'],
            client_id=row['client_id'],
            client_secret=row['client_secret'],
            callback_url=row['callback_url'],
            status=row['status']
        ))
    return platforms

# Role endpoints
@app.get("/api/roles", response_model=List[Role])
async def get_roles():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM roles ORDER BY role_id")
    rows = cursor.fetchall()
    conn.close()

    roles = []
    for row in rows:
        roles.append(Role(
            role_id=row['role_id'],
            role_code=row['role_code'],
            role_name=row['role_name']
        ))
    return roles

@app.post("/api/roles", response_model=Role)
async def create_role(request: dict):
    role_code = request.get('role_code', '').strip().lower()
    role_name = request.get('role_name', '').strip()

    if not role_code or not role_name:
        raise HTTPException(status_code=400, detail="Both role_code and role_name are required")

    if not role_code.replace('_', '').replace('-', '').isalnum():
        raise HTTPException(status_code=400, detail="Role code can only contain letters, numbers, underscores, and hyphens")

    conn = get_db_connection()
    cursor = conn.cursor()

    # Check if role_code already exists
    cursor.execute("SELECT COUNT(*) FROM roles WHERE role_code = ?", (role_code,))
    if cursor.fetchone()[0] > 0:
        conn.close()
        raise HTTPException(status_code=400, detail="Role code already exists")

    cursor.execute('''
        INSERT INTO roles (role_code, role_name)
        VALUES (?, ?)
    ''', (role_code, role_name))

    role_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return Role(
        role_id=role_id,
        role_code=role_code,
        role_name=role_name
    )

# User Platform Roles endpoints
@app.get("/api/user-platform-roles", response_model=List[UserPlatformRole])
async def get_user_platform_roles():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM user_platform_roles ORDER BY id")
    rows = cursor.fetchall()
    conn.close()

    roles = []
    for row in rows:
        roles.append(UserPlatformRole(
            id=row['id'],
            user_id=row['user_id'],
            platform_id=row['platform_id'],
            role_id=row['role_id']
        ))
    return roles

@app.post("/api/users/{user_id}/roles")
async def update_user_roles(user_id: str, updates: List[RoleUpdate]):
    conn = get_db_connection()
    cursor = conn.cursor()

    for update in updates:
        # Remove existing role for this user-platform combination
        cursor.execute('''
            DELETE FROM user_platform_roles
            WHERE user_id = ? AND platform_id = ?
        ''', (user_id, update.platform_id))

        # Add new role if specified
        if update.role_id is not None:
            cursor.execute('''
                INSERT INTO user_platform_roles (user_id, platform_id, role_id)
                VALUES (?, ?, ?)
            ''', (user_id, update.platform_id, update.role_id))

    conn.commit()
    conn.close()

    # Return updated roles
    return await get_user_platform_roles()

# Secret management endpoints
@app.get("/api/users/{user_id}/secrets", response_model=List[UserSecret])
async def get_user_secrets(user_id: str):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM user_secrets WHERE user_id = ? ORDER BY id", (user_id,))
    rows = cursor.fetchall()
    conn.close()

    secrets = []
    for row in rows:
        secrets.append(UserSecret(
            id=row['id'],
            user_id=row['user_id'],
            platform_id=row['platform_id'],
            key_name=row['key_name'],
            key_value=row['key_value']
        ))
    return secrets

@app.post("/api/users/{user_id}/secrets", response_model=UserSecret)
async def add_user_secret(user_id: str, request: CreateSecretRequest):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute('''
        INSERT INTO user_secrets (user_id, platform_id, key_name, key_value)
        VALUES (?, ?, ?, ?)
    ''', (user_id, request.platform_id, request.key_name, request.key_value))

    secret_id = cursor.lastrowid
    conn.commit()
    conn.close()

    return UserSecret(
        id=secret_id,
        user_id=user_id,
        platform_id=request.platform_id,
        key_name=request.key_name,
        key_value=request.key_value
    )

@app.delete("/api/secrets/{secret_id}")
async def delete_secret(secret_id: int):
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("DELETE FROM user_secrets WHERE id = ?", (secret_id,))
    conn.commit()
    conn.close()

    return {"success": True, "message": "Secret deleted"}

# Audit log endpoints
@app.get("/api/audit-logs", response_model=List[AuditLog])
async def get_audit_logs():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100")
    rows = cursor.fetchall()
    conn.close()

    logs = []
    for row in rows:
        logs.append(AuditLog(
            id=row['id'],
            user_id=row['user_id'],
            username=row['username'],
            action=row['action'],
            platform_code=row['platform_code'],
            timestamp=row['timestamp'],
            ip_address=row['ip_address'],
            status=row['status']
        ))
    return logs

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
