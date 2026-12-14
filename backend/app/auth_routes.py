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
import os
import sqlite3
from pathlib import Path
from contextlib import contextmanager

from .auth import create_jwt_token

router = APIRouter(prefix="/api/v1/auth", tags=["Authentication"])

# Keep accounts on the same persistent volume as Chroma in hosted deployments.
_database_path = os.getenv("AUTH_DB_PATH", "./auth.db")
if _database_path != ":memory:":
    Path(_database_path).parent.mkdir(parents=True, exist_ok=True)


@contextmanager
def _connect():
    connection = sqlite3.connect(_database_path, timeout=10)
    connection.row_factory = sqlite3.Row
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def _initialize_user_store() -> None:
    with _connect() as connection:
        connection.execute(
            """CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                name TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                role TEXT NOT NULL,
                password_hash TEXT NOT NULL
            )"""
        )


_initialize_user_store()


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


def _find_user(email: str):
    with _connect() as connection:
        row = connection.execute(
            "SELECT id, name, email, role, password_hash FROM users WHERE email = ?",
            (email,),
        ).fetchone()
    return dict(row) if row else None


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
    user_id = "usr_" + uuid.uuid4().hex[:12]
    role = req.role or "Developer"
    password_hash = _hash_password(req.password)
    try:
        with _connect() as connection:
            connection.execute(
                "INSERT INTO users (id, name, email, role, password_hash) VALUES (?, ?, ?, ?, ?)",
                (user_id, req.name, req.email, role, password_hash),
            )
    except sqlite3.IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        ) from exc
    token = create_jwt_token(user_id, req.email)
    return AuthResponse(
        token=token,
        user={
            "id": user_id,
            "name": req.name,
            "email": req.email,
            "role": role,
        },
    )


# ── POST /login ─────────────────────────────────────────────
@router.post("/login", response_model=AuthResponse)
def login(req: LoginRequest):
    stored = _find_user(req.email)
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
