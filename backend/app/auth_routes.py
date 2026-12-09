"""
Authentication endpoints – login, register, and token refresh.

Uses a simple in-memory user store for development.
In production, swap with a proper database (PostgreSQL, MongoDB, etc.).
"""

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr
from typing import Optional
import hashlib
import hmac
import secrets
import uuid

from .auth import create_jwt_token

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])

# ── In-memory user store (dev only) ─────────────────────────
# Format: { email: { id, name, email, role, password_hash } }
_users: dict = {}


def _hash_password(password: str) -> str:
    """Hash passwords with a random salt and a deliberately slow KDF."""
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 310_000)
    return f"{salt.hex()}:{digest.hex()}"


def _verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt_hex, digest_hex = stored_hash.split(":", 1)
        salt = bytes.fromhex(salt_hex)
        expected = bytes.fromhex(digest_hex)
    except (ValueError, TypeError):
        return False
    actual = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 310_000)
    return hmac.compare_digest(actual, expected)


# ── Request / Response models ───────────────────────────────
class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    role: Optional[str] = "Developer"


class LoginRequest(BaseModel):
    email: str
    password: str


class AuthResponse(BaseModel):
    token: str
    user: dict


# ── POST /register ──────────────────────────────────────────
@router.post("/register", response_model=AuthResponse)
def register(req: RegisterRequest):
    if req.email in _users:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )
    user_id = "usr_" + uuid.uuid4().hex[:12]
    _users[req.email] = {
        "id": user_id,
        "name": req.name,
        "email": req.email,
        "role": req.role or "Developer",
        "password_hash": _hash_password(req.password),
    }
    token = create_jwt_token(user_id, req.email)
    return AuthResponse(
        token=token,
        user={
            "id": user_id,
            "name": req.name,
            "email": req.email,
            "role": req.role or "Developer",
        },
    )


# ── POST /login ─────────────────────────────────────────────
@router.post("/login", response_model=AuthResponse)
def login(req: LoginRequest):
    stored = _users.get(req.email)
    if not stored or not _verify_password(req.password, stored["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )
    token = create_jwt_token(stored["id"], stored["email"])
    return AuthResponse(
        token=token,
        user={
            "id": stored["id"],
            "name": stored["name"],
            "email": stored["email"],
            "role": stored["role"],
        },
    )
