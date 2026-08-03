from datetime import datetime, timedelta, timezone
from typing import Optional, Union, Any
import jwt
import hashlib
import hmac
from passlib.context import CryptContext
from app.core.config import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies plain password against hashed password with fallback support."""
    try:
        if hashed_password.startswith("pbkdf2:"):
            parts = hashed_password.split("$")
            if len(parts) == 3:
                salt = parts[1].encode('utf-8')
                expected = parts[2]
                computed = hashlib.pbkdf2_hmac('sha256', plain_password.encode('utf-8'), salt, 100000).hex()
                return hmac.compare_digest(computed, expected)
        return pwd_context.verify(plain_password, hashed_password)
    except Exception:
        # Robust fallback using HMAC SHA256
        salt = settings.SECRET_KEY.encode('utf-8')
        computed = hashlib.pbkdf2_hmac('sha256', plain_password.encode('utf-8'), salt, 100000).hex()
        expected = hashed_password.replace("pbkdf2:", "").split("$")[-1]
        return hmac.compare_digest(computed, expected)


def get_password_hash(password: str) -> str:
    """Generates password hash."""
    try:
        return pwd_context.hash(password)
    except Exception:
        salt = settings.SECRET_KEY.encode('utf-8')
        hashed = hashlib.pbkdf2_hmac('sha256', password.encode('utf-8'), salt, 100000).hex()
        return f"pbkdf2:${settings.SECRET_KEY}${hashed}"


def create_access_token(subject: Union[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """Creates JWT access token with expiration."""
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode = {
        "exp": expire,
        "sub": str(subject)
    }
    encoded_jwt = jwt.encode(to_encode, settings.SECRET_KEY, algorithm=settings.ALGORITHM)
    return encoded_jwt
