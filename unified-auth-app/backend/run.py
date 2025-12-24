#!/usr/bin/env python3
"""
Simple script to run the FastAPI backend server.
"""
import uvicorn

if __name__ == "__main__":
    print("🚀 Starting Unified Auth Backend...")
    print("📡 API will be available at: http://localhost:8000")
    print("📚 API documentation at: http://localhost:8000/docs")
    print("🔄 CORS enabled for: http://localhost:3000")

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
