import hashlib
import hmac
import os

from app.database import get_connection
from app.models import User, UserCreate
from app.repositories.mappers import row_to_user


DEFAULT_USER = UserCreate(
    nombre="Floormall",
    email="demo@floormall.local",
    password="floormall-demo",
)


def hash_password(password: str, salt: bytes | None = None) -> str:
    password_salt = salt or os.urandom(16)
    password_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        password_salt,
        120000,
    )
    return f"{password_salt.hex()}:{password_hash.hex()}"


def verify_password(password: str, stored_hash: str) -> bool:
    salt_hex, hash_hex = stored_hash.split(":", 1)
    candidate_hash = hash_password(password, bytes.fromhex(salt_hex))
    return hmac.compare_digest(candidate_hash, f"{salt_hex}:{hash_hex}")


def obtener_usuario(usuario_id: int) -> User | None:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT id, nombre, email FROM usuarios WHERE id = ?",
            (usuario_id,),
        ).fetchone()

    if row is None:
        return None

    return row_to_user(row)


def obtener_usuario_por_email(email: str) -> User | None:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT id, nombre, email FROM usuarios WHERE lower(email) = lower(?)",
            (email,),
        ).fetchone()

    if row is None:
        return None

    return row_to_user(row)


def crear_usuario(usuario: UserCreate) -> User:
    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO usuarios (nombre, email, password_hash)
            VALUES (?, lower(?), ?)
            """,
            (
                usuario.nombre,
                usuario.email,
                hash_password(usuario.password),
            ),
        )
        connection.commit()

    nuevo_usuario = obtener_usuario(cursor.lastrowid)

    if nuevo_usuario is None:
        raise RuntimeError("No se pudo recuperar el usuario creado")

    return nuevo_usuario


def autenticar_usuario(email: str, password: str) -> User | None:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM usuarios WHERE lower(email) = lower(?)",
            (email,),
        ).fetchone()

    if row is None or not verify_password(password, row["password_hash"]):
        return None

    return row_to_user(row)


def obtener_usuario_demo() -> User:
    user = obtener_usuario_por_email(DEFAULT_USER.email)

    if user is not None:
        return user

    return crear_usuario(DEFAULT_USER)
