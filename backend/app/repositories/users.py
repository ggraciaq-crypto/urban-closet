import hashlib
import hmac
import os
from sqlite3 import IntegrityError

from app.database import get_connection
from app.models import PasswordUpdate, User, UserCreate, UserUpdate
from app.repositories.mappers import row_to_user


DEFAULT_USER = UserCreate(
    nombre="Urban Closet",
    email="demo@urbancloset.local",
    password="urbancloset-demo",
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
            "SELECT id, nombre, email, foto_url FROM usuarios WHERE id = ?",
            (usuario_id,),
        ).fetchone()

    if row is None:
        return None

    return row_to_user(row)


def obtener_usuario_por_email(email: str) -> User | None:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT id, nombre, email, foto_url FROM usuarios WHERE lower(email) = lower(?)",
            (email,),
        ).fetchone()

    if row is None:
        return None

    return row_to_user(row)


def crear_usuario(usuario: UserCreate) -> User:
    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO usuarios (nombre, email, password_hash, foto_url)
            VALUES (?, lower(?), ?, NULL)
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


def actualizar_usuario(usuario_id: int, datos: UserUpdate) -> User:
    try:
        with get_connection() as connection:
            connection.execute(
                """
                UPDATE usuarios
                SET nombre = ?,
                    email = lower(?),
                    foto_url = ?
                WHERE id = ?
                """,
                (
                    datos.nombre,
                    datos.email,
                    datos.foto_url,
                    usuario_id,
                ),
            )
            connection.commit()
    except IntegrityError:
        raise

    usuario = obtener_usuario(usuario_id)

    if usuario is None:
        raise RuntimeError("No se pudo recuperar el usuario actualizado")

    return usuario


def cambiar_password(usuario_id: int, datos: PasswordUpdate) -> bool:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT password_hash FROM usuarios WHERE id = ?",
            (usuario_id,),
        ).fetchone()

        if row is None:
            return False

        if not verify_password(datos.password_actual, row["password_hash"]):
            return False

        connection.execute(
            """
            UPDATE usuarios
            SET password_hash = ?
            WHERE id = ?
            """,
            (hash_password(datos.password_nueva), usuario_id),
        )

        connection.commit()

    return True


def obtener_usuario_demo() -> User:
    user = obtener_usuario_por_email(DEFAULT_USER.email)

    if user is not None:
        return user

    return crear_usuario(DEFAULT_USER)