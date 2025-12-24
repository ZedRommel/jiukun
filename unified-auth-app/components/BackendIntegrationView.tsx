import React, { useState } from 'react';
import { Terminal, Copy, Check, FileJson, Server, Database } from 'lucide-react';

export const BackendIntegrationView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'fastapi' | 'models' | 'json'>('fastapi');
  const [copied, setCopied] = useState(false);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const fastApiCode = `from fastapi import FastAPI, HTTPException, Body
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

app = FastAPI(title="Unified Auth API")

# --- Pydantic Models (Matching Frontend) ---

class User(BaseModel):
    user_id: str
    username: str
    email: str
    is_active: bool
    created_at: datetime

class Platform(BaseModel):
    platform_id: int
    platform_code: str
    platform_name: str
    description: str

class RoleUpdate(BaseModel):
    platform_id: int
    role_id: Optional[int] = None

# --- Endpoints ---

@app.get("/api/users", response_model=List[User])
async def get_users():
    # Connect to your SQL database here
    return db.query(UserModel).all()

@app.get("/api/platforms", response_model=List[Platform])
async def get_platforms():
    return db.query(PlatformModel).all()

@app.post("/api/users/{user_id}/roles")
async def update_user_roles(user_id: str, updates: List[RoleUpdate]):
    """
    Receives list of updates: [{"platform_id": 1, "role_id": 2}, ...]
    If role_id is None, remove access.
    """
    for update in updates:
        # 1. Delete existing role for user_id + platform_id
        # 2. Insert new role if update.role_id is not None
        pass
    return {"status": "success", "user_id": user_id}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)`;

  const modelsCode = `from sqlalchemy import Column, Integer, String, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import declarative_base

Base = declarative_base()

class User(Base):
    __tablename__ = 'users'
    user_id = Column(String, primary_key=True)
    username = Column(String, nullable=False)
    email = Column(String, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime)

class Platform(Base):
    __tablename__ = 'platforms'
    platform_id = Column(Integer, primary_key=True)
    platform_code = Column(String(10), unique=True) # EVAL, TRAIN, DATA
    platform_name = Column(String)
    description = Column(String)

class UserPlatformRole(Base):
    __tablename__ = 'user_platform_roles'
    id = Column(Integer, primary_key=True)
    user_id = Column(String, ForeignKey('users.user_id'))
    platform_id = Column(Integer, ForeignKey('platforms.platform_id'))
    role_id = Column(Integer, ForeignKey('roles.role_id'))`;

  const jsonStructure = `{
  "user": {
    "user_id": "u-1001",
    "username": "zhangsan",
    "email": "zhangsan@ai-corp.com",
    "is_active": true
  },
  "role_update_payload": [
    {
      "platform_id": 1,
      "role_id": 2
    },
    {
      "platform_id": 3,
      "role_id": null
    }
  ]
}`;

  const renderCodeBlock = (code: string) => (
    <div className="relative group">
      <div className="absolute right-4 top-4 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => handleCopy(code)}
          className="p-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 flex items-center text-xs font-mono"
        >
          {copied ? <Check className="w-4 h-4 mr-1 text-green-400" /> : <Copy className="w-4 h-4 mr-1" />}
          {copied ? 'Copied!' : 'Copy Code'}
        </button>
      </div>
      <pre className="bg-slate-900 text-slate-300 p-6 rounded-xl overflow-x-auto text-sm font-mono leading-relaxed border border-slate-700 shadow-inner">
        <code>{code}</code>
      </pre>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Terminal className="w-8 h-8 text-indigo-600" />
            Backend Integration
          </h1>
          <p className="text-slate-500 mt-1">
            Connect this dashboard to your Python backend.
          </p>
        </div>
        <div className="flex space-x-1 bg-slate-100 p-1 rounded-lg">
          {(['fastapi', 'models', 'json'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeTab === tab
                  ? 'bg-white text-indigo-600 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {tab === 'fastapi' && 'FastAPI Service'}
              {tab === 'models' && 'SQLAlchemy Models'}
              {tab === 'json' && 'JSON Contract'}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Info Sidebar */}
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
            <h3 className="font-bold text-lg mb-2">Python Ready</h3>
            <p className="text-indigo-100 text-sm mb-4">
              The frontend is decoupled via a service layer. Replace <code>ApiClient</code> with real <code>fetch</code> calls to connect.
            </p>
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs bg-white/10 p-2 rounded">
                <Server className="w-4 h-4" />
                <span>REST API Compatible</span>
              </div>
              <div className="flex items-center gap-2 text-xs bg-white/10 p-2 rounded">
                <Database className="w-4 h-4" />
                <span>RDBMS Agnostic</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <h3 className="font-semibold text-slate-900 mb-4">Recommended Stack</h3>
            <ul className="space-y-3">
              <li className="flex items-center text-sm text-slate-600">
                <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
                <strong>FastAPI</strong> for high-performance Async I/O
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <div className="w-2 h-2 rounded-full bg-blue-500 mr-2"></div>
                <strong>SQLAlchemy</strong> for ORM
              </li>
              <li className="flex items-center text-sm text-slate-600">
                <div className="w-2 h-2 rounded-full bg-yellow-500 mr-2"></div>
                <strong>Pydantic</strong> for data validation
              </li>
            </ul>
          </div>
        </div>

        {/* Code Area */}
        <div className="lg:col-span-2">
          {activeTab === 'fastapi' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">main.py</h3>
                <span className="text-xs text-slate-500 font-mono">Python 3.9+</span>
              </div>
              {renderCodeBlock(fastApiCode)}
              <p className="text-sm text-slate-500">
                This code outlines the endpoints required by the <code>UsersView</code> and <code>DashboardView</code> components.
              </p>
            </div>
          )}

          {activeTab === 'models' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">models.py</h3>
                <span className="text-xs text-slate-500 font-mono">SQLAlchemy</span>
              </div>
              {renderCodeBlock(modelsCode)}
              <p className="text-sm text-slate-500">
                These models map directly to the database schema needed to store users, platforms, and their roles.
              </p>
            </div>
          )}

          {activeTab === 'json' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900">Data Structures</h3>
                <span className="text-xs text-slate-500 font-mono">JSON</span>
              </div>
              {renderCodeBlock(jsonStructure)}
              <p className="text-sm text-slate-500">
                The expected payload format for POST requests to update user roles.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};