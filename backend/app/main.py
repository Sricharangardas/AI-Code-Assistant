from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import os

# Load .env from the project root (one level up from backend/)
from dotenv import load_dotenv
load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '..', '..', '.env'))

app = FastAPI(
    title="AI Code Assistant RAG Core API",
    description="Engineered for full codebase understanding using ChromaDB & Gemini",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QueryRequest(BaseModel):
    prompt: str
    project_id: str
    top_k: Optional[int] = 5

@app.get("/health")
def health_check():
    return {
        "status": "online",
        "engine": "ChromaDB + Gemini",
        "version": "1.0.0"
    }

# Import the new API router
from .routes import router as api_router
app.include_router(api_router)

# Import auth routes (login/register)
from .auth_routes import router as auth_router
app.include_router(auth_router)
