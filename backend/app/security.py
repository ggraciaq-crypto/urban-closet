import base64
import hashlib
import hmac
import json
import os
import time

from fastapi import Header, HTTPException, status

from app.models import User
from app.repository import obtener_usuario

TOKEN_SECRET = os.environ.get("FLOORMALL_TOKEN_SECRET", "floormall-dev-secret")
TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7


def encode_part(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).decode("utf-8").rstrip("=")


def decode_part(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def sign_payload(payload: str) -> str:
    signature = hmac.new(
        TOKEN_SECRET.encode("utf-8"),
        payload.encode("utf-8"),
        hashlib.sha256,
    ).digest()
    return encode_part(signature)


def create_access_token(user: User) -> str:
    payload = {
        "sub": user.id,
        "exp": int(time.time()) + TOKEN_TTL_SECONDS,
    }
    encoded_payload = encode_part(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    signature = sign_payload(encoded_payload)
    return f"{encoded_payload}.{signature}"


def verify_access_token(token: str) -> User | None:
    try:
        encoded_payload, signature = token.split(".", 1)
        expected_signature = sign_payload(encoded_payload)

        if not hmac.compare_digest(signature, expected_signature):
            return None

        payload = json.loads(decode_part(encoded_payload))

        if payload["exp"] < int(time.time()):
            return None

        return obtener_usuario(int(payload["sub"]))
    except (KeyError, TypeError, ValueError, json.JSONDecodeError):
        return None


def get_current_user(authorization: str | None = Header(default=None)) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Debes iniciar sesion",
        )

    token = authorization.removeprefix("Bearer ").strip()
    user = verify_access_token(token)

    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Sesion invalida o expirada",
        )

    return user
