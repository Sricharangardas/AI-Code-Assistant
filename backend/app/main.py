from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional
import os
import time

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

# Basic per-client throttling to limit accidental or abusive Gemini usage.
# Keep this service at one instance while these counters are process-local.
RATE_LIMIT_WINDOW_SECONDS = int(os.getenv("RATE_LIMIT_WINDOW_SECONDS", "60"))
RATE_LIMITS = {
    "/api/v1/auth/register": int(os.getenv("REGISTER_RATE_LIMIT", "5")),
    "/api/v1/auth/login": int(os.getenv("LOGIN_RATE_LIMIT", "10")),
    "/api/v1/chat": int(os.getenv("AI_RATE_LIMIT", "10")),
    "/api/v1/generate-docs": int(os.getenv("AI_RATE_LIMIT", "10")),
    "/api/v1/generate-tests": int(os.getenv("AI_RATE_LIMIT", "10")),
    "/api/v1/ingest": int(os.getenv("INGEST_RATE_LIMIT", "5")),
}
_request_times: dict[tuple[str, str], list[float]] = {}


@app.middleware("http")
async def limit_sensitive_requests(request, call_next):
    limit = RATE_LIMITS.get(request.url.path)
    if limit is None or request.method != "POST":
        return await call_next(request)

    client_ip = request.client.host if request.client else "unknown"
    key = (client_ip, request.url.path)
    now = time.monotonic()
    recent = [
        timestamp
        for timestamp in _request_times.get(key, [])
        if now - timestamp < RATE_LIMIT_WINDOW_SECONDS
    ]
    if len(recent) >= limit:
        retry_after = max(1, int(RATE_LIMIT_WINDOW_SECONDS - (now - recent[0])))
        return JSONResponse(
            status_code=429,
            content={"detail": "Too many requests. Please try again shortly."},
            headers={"Retry-After": str(retry_after)},
        )

    recent.append(now)
    _request_times[key] = recent
    if len(_request_times) > 10_000:
        for stale_key in [
            item_key
            for item_key, times in _request_times.items()
            if not times or now - times[-1] >= RATE_LIMIT_WINDOW_SECONDS
        ]:
            _request_times.pop(stale_key, None)
    return await call_next(request)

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
