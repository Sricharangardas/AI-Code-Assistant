import jwt
import os
import datetime
import secrets
from fastapi import HTTPException, Security, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

APP_ENV = os.getenv("APP_ENV", "development").lower()
ALLOW_ANONYMOUS_AUTH = os.getenv("ALLOW_ANONYMOUS_AUTH", "false").lower() == "true"
SECRET_KEY = os.getenv("JWT_SECRET_KEY")
if not SECRET_KEY:
    if APP_ENV == "production":
        raise RuntimeError("JWT_SECRET_KEY must be set when APP_ENV=production")
    SECRET_KEY = secrets.token_urlsafe(32)
ALGORITHM = "HS256"
security = HTTPBearer(auto_error=False)

def create_jwt_token(user_id: str, email: str) -> str:
    """
    Generates a signed JWT payload with a 24-hour expiration token.
    """
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.datetime.utcnow() + datetime.timedelta(hours=24),
        "iat": datetime.datetime.utcnow()
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(credentials: HTTPAuthorizationCredentials = Security(security)):
    """
    Verifies Bearer token and permits anonymous requests only when explicitly enabled.
    """
    if not credentials or not credentials.credentials:
        if ALLOW_ANONYMOUS_AUTH and APP_ENV != "production":
            return {"id": "local-user", "email": "local@localhost"}
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Authentication required")

    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return {"id": payload["sub"], "email": payload["email"]}
    except jwt.ExpiredSignatureError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="JWT token has expired") from exc
    except jwt.InvalidTokenError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid JWT credentials") from exc
