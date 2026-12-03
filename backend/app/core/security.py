import hashlib
import hmac
import base64
import json
from datetime import datetime, timedelta
from typing import Optional
from app.core.config import settings

try:
    from jose import jwt
except ImportError:
    jwt = None

try:
    from passlib.context import CryptContext
    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
except ImportError:
    pwd_context = None


def hash_password(password: str):
    if pwd_context:
        return pwd_context.hash(password)
    return hashlib.sha256(password.encode()).hexdigest()


def verify_password(password: str, hashed_password: str):
    if pwd_context:
        try:
            return pwd_context.verify(password, hashed_password)
        except Exception:
            pass
    return hashlib.sha256(password.encode()).hexdigest() == hashed_password


def _encode_jwt(to_encode: dict) -> str:
    if jwt:
        return jwt.encode(
            to_encode,
            settings.JWT_SECRET_KEY,
            algorithm=settings.JWT_ALGORITHM,
        )
    payload_bytes = json.dumps(to_encode).encode()
    sig = hmac.new(
        settings.JWT_SECRET_KEY.encode(),
        payload_bytes,
        hashlib.sha256,
    ).hexdigest()
    return base64.urlsafe_b64encode(payload_bytes).decode() + "." + sig


def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    to_encode.update({
        "type": "access",
        "exp": expire.timestamp() if jwt else expire.isoformat(),
    })
    return _encode_jwt(to_encode)


def create_refresh_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(
        days=settings.REFRESH_TOKEN_EXPIRE_DAYS
    )
    to_encode.update({
        "type": "refresh",
        "exp": expire.timestamp() if jwt else expire.isoformat(),
    })
    return _encode_jwt(to_encode)


def decode_token(token: str, expected_type: Optional[str] = None) -> Optional[dict]:
    if not token:
        return None
    payload = None
    try:
        if jwt:
            payload = jwt.decode(
                token,
                settings.JWT_SECRET_KEY,
                algorithms=[settings.JWT_ALGORITHM],
            )
        else:
            parts = token.split(".")
            if len(parts) == 2:
                payload_b64, sig = parts
                payload_bytes = base64.urlsafe_b64decode(payload_b64.encode())
                expected_sig = hmac.new(
                    settings.JWT_SECRET_KEY.encode(),
                    payload_bytes,
                    hashlib.sha256,
                ).hexdigest()
                if hmac.compare_digest(sig, expected_sig):
                    payload = json.loads(payload_bytes.decode())
                    if "exp" in payload:
                        exp_dt = datetime.fromisoformat(str(payload["exp"]))
                        if datetime.utcnow() > exp_dt:
                            return None
    except Exception:
        return None

    if not payload:
        return None

    token_type = payload.get("type", "access")
    if expected_type and token_type != expected_type:
        return None

    return payload


def decode_access_token(token: str) -> Optional[dict]:
    return decode_token(token, expected_type="access")
