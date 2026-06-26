from sqlite3 import Row
import hashlib
import hmac
import os

from app.database import DATABASE_PATH, get_connection, init_db
from app.models import (
    Favorito,
    Prenda,
    PrendaCreate,
    PrendaUpdate,
    Solicitud,
    SolicitudCreate,
    User,
    UserCreate,
)


DEFAULT_USER = UserCreate(
    nombre="Floormall",
    email="demo@floormall.local",
    password="floormall-demo",
)


SEED_PRENDAS = [
    PrendaCreate(
        titulo="Camiseta Vintage 90s",
        descripcion="Camiseta estampada de los anos 90 en buen estado.",
        precio=15.50,
        talla="L",
        categoria="Camisetas",
        ubicacion="Guayaquil Centro",
        acepta_intercambio=True,
        estado="Disponible",
    ),
    PrendaCreate(
        titulo="Chaqueta de Jean",
        descripcion="Chaqueta clasica de mezclilla, poco uso.",
        precio=25.00,
        talla="M",
        categoria="Chaquetas",
        ubicacion="Urdesa",
        acepta_intercambio=False,
        estado="Disponible",
    ),
    PrendaCreate(
        titulo="Pantalon Cargo",
        descripcion="Pantalon cargo color caqui con varios bolsillos.",
        precio=18.00,
        talla="32",
        categoria="Pantalones",
        ubicacion="Alborada",
        acepta_intercambio=True,
        estado="Disponible",
    ),
]


def row_to_prenda(row: Row) -> Prenda:
    return Prenda(
        id=row["id"],
        titulo=row["titulo"],
        descripcion=row["descripcion"],
        precio=row["precio"],
        talla=row["talla"],
        categoria=row["categoria"],
        ubicacion=row["ubicacion"],
        acepta_intercambio=bool(row["acepta_intercambio"]),
        estado=row["estado"],
        imagen_url=row["imagen_url"],
        usuario_id=row["usuario_id"],
        usuario_nombre=row["usuario_nombre"],
    )


def row_to_user(row: Row) -> User:
    return User(
        id=row["id"],
        nombre=row["nombre"],
        email=row["email"],
    )


def row_to_solicitud(row: Row) -> Solicitud:
    return Solicitud(
        id=row["id"],
        prenda_id=row["prenda_id"],
        prenda_titulo=row["prenda_titulo"],
        interesado_id=row["interesado_id"],
        interesado_nombre=row["interesado_nombre"],
        propietario_id=row["propietario_id"],
        propietario_nombre=row["propietario_nombre"],
        tipo=row["tipo"],
        mensaje=row["mensaje"],
        estado=row["estado"],
        creado_en=row["creado_en"],
    )


def row_to_favorito(row: Row) -> Favorito:
    return Favorito(
        id=row["favorito_id"],
        usuario_id=row["favorito_usuario_id"],
        prenda_id=row["id"],
        creado_en=row["favorito_creado_en"],
        prenda=row_to_prenda(row),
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


def seed_db() -> None:
    demo_user = obtener_usuario_demo()

    with get_connection() as connection:
        total = connection.execute("SELECT COUNT(*) FROM prendas").fetchone()[0]

        if total > 0:
            return

        connection.executemany(
            """
            INSERT INTO prendas (
                titulo,
                descripcion,
                precio,
                talla,
                categoria,
                ubicacion,
                acepta_intercambio,
                estado,
                imagen_url,
                usuario_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
                (
                    prenda.titulo,
                    prenda.descripcion,
                    prenda.precio,
                    prenda.talla,
                    prenda.categoria,
                    prenda.ubicacion,
                    int(prenda.acepta_intercambio),
                    prenda.estado,
                    prenda.imagen_url,
                    demo_user.id,
                )
                for prenda in SEED_PRENDAS
            ],
        )
        connection.commit()


def asignar_prendas_sin_usuario() -> None:
    demo_user = obtener_usuario_demo()

    with get_connection() as connection:
        connection.execute(
            "UPDATE prendas SET usuario_id = ? WHERE usuario_id IS NULL",
            (demo_user.id,),
        )
        connection.commit()


def preparar_repositorio() -> None:
    database_exists = DATABASE_PATH.exists()
    init_db()

    if not database_exists:
        seed_db()

    asignar_prendas_sin_usuario()


def listar_prendas() -> list[Prenda]:
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT prendas.*, usuarios.nombre AS usuario_nombre
            FROM prendas
            JOIN usuarios ON usuarios.id = prendas.usuario_id
            ORDER BY prendas.id DESC
            """,
        ).fetchall()

    return [row_to_prenda(row) for row in rows]


def obtener_prenda(prenda_id: int) -> Prenda | None:
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT prendas.*, usuarios.nombre AS usuario_nombre
            FROM prendas
            JOIN usuarios ON usuarios.id = prendas.usuario_id
            WHERE prendas.id = ?
            """,
            (prenda_id,),
        ).fetchone()

    if row is None:
        return None

    return row_to_prenda(row)


def crear_prenda(prenda: PrendaCreate, usuario_id: int) -> Prenda:
    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO prendas (
                titulo,
                descripcion,
                precio,
                talla,
                categoria,
                ubicacion,
                acepta_intercambio,
                estado,
                imagen_url,
                usuario_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                prenda.titulo,
                prenda.descripcion,
                prenda.precio,
                prenda.talla,
                prenda.categoria,
                prenda.ubicacion,
                int(prenda.acepta_intercambio),
                prenda.estado,
                prenda.imagen_url,
                usuario_id,
            ),
        )
        connection.commit()
        nuevo_id = cursor.lastrowid

    nueva_prenda = obtener_prenda(nuevo_id)

    if nueva_prenda is None:
        raise RuntimeError("No se pudo recuperar la prenda creada")

    return nueva_prenda


def actualizar_prenda(
    prenda_id: int,
    cambios: PrendaUpdate,
    usuario_id: int,
) -> Prenda | None:
    prenda_actual = obtener_prenda(prenda_id)

    if prenda_actual is None or prenda_actual.usuario_id != usuario_id:
        return None

    datos_actualizados = prenda_actual.dict()
    datos_actualizados.update(cambios.dict(exclude_unset=True))

    with get_connection() as connection:
        connection.execute(
            """
            UPDATE prendas
            SET
                titulo = ?,
                descripcion = ?,
                precio = ?,
                talla = ?,
                categoria = ?,
                ubicacion = ?,
                acepta_intercambio = ?,
                estado = ?,
                imagen_url = ?
            WHERE id = ?
            """,
            (
                datos_actualizados["titulo"],
                datos_actualizados["descripcion"],
                datos_actualizados["precio"],
                datos_actualizados["talla"],
                datos_actualizados["categoria"],
                datos_actualizados["ubicacion"],
                int(datos_actualizados["acepta_intercambio"]),
                datos_actualizados["estado"],
                datos_actualizados["imagen_url"],
                prenda_id,
            ),
        )
        connection.commit()

    return obtener_prenda(prenda_id)


def eliminar_prenda(prenda_id: int, usuario_id: int) -> bool:
    with get_connection() as connection:
        cursor = connection.execute(
            "DELETE FROM prendas WHERE id = ? AND usuario_id = ?",
            (prenda_id, usuario_id),
        )
        connection.commit()

    return cursor.rowcount > 0


def crear_solicitud(solicitud: SolicitudCreate, interesado_id: int) -> Solicitud | None:
    prenda = obtener_prenda(solicitud.prenda_id)

    if prenda is None or prenda.usuario_id == interesado_id:
        return None

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO solicitudes (
                prenda_id,
                interesado_id,
                propietario_id,
                tipo,
                mensaje
            )
            VALUES (?, ?, ?, ?, ?)
            """,
            (
                solicitud.prenda_id,
                interesado_id,
                prenda.usuario_id,
                solicitud.tipo,
                solicitud.mensaje,
            ),
        )
        connection.commit()

    return obtener_solicitud(cursor.lastrowid)


def obtener_solicitud(solicitud_id: int) -> Solicitud | None:
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT
                solicitudes.*,
                prendas.titulo AS prenda_titulo,
                interesado.nombre AS interesado_nombre,
                propietario.nombre AS propietario_nombre
            FROM solicitudes
            JOIN prendas ON prendas.id = solicitudes.prenda_id
            JOIN usuarios AS interesado ON interesado.id = solicitudes.interesado_id
            JOIN usuarios AS propietario ON propietario.id = solicitudes.propietario_id
            WHERE solicitudes.id = ?
            """,
            (solicitud_id,),
        ).fetchone()

    if row is None:
        return None

    return row_to_solicitud(row)


def listar_solicitudes_enviadas(usuario_id: int) -> list[Solicitud]:
    return listar_solicitudes("solicitudes.interesado_id = ?", usuario_id)


def listar_solicitudes_recibidas(usuario_id: int) -> list[Solicitud]:
    return listar_solicitudes("solicitudes.propietario_id = ?", usuario_id)


def listar_solicitudes(where_clause: str, usuario_id: int) -> list[Solicitud]:
    with get_connection() as connection:
        rows = connection.execute(
            f"""
            SELECT
                solicitudes.*,
                prendas.titulo AS prenda_titulo,
                interesado.nombre AS interesado_nombre,
                propietario.nombre AS propietario_nombre
            FROM solicitudes
            JOIN prendas ON prendas.id = solicitudes.prenda_id
            JOIN usuarios AS interesado ON interesado.id = solicitudes.interesado_id
            JOIN usuarios AS propietario ON propietario.id = solicitudes.propietario_id
            WHERE {where_clause}
            ORDER BY solicitudes.id DESC
            """,
            (usuario_id,),
        ).fetchall()

    return [row_to_solicitud(row) for row in rows]


def actualizar_estado_solicitud(
    solicitud_id: int,
    propietario_id: int,
    estado: str,
) -> Solicitud | None:
    with get_connection() as connection:
        cursor = connection.execute(
            """
            UPDATE solicitudes
            SET estado = ?
            WHERE id = ? AND propietario_id = ?
            """,
            (estado, solicitud_id, propietario_id),
        )
        connection.commit()

    if cursor.rowcount == 0:
        return None

    return obtener_solicitud(solicitud_id)


def listar_favoritos(usuario_id: int) -> list[Favorito]:
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT
                favoritos.id AS favorito_id,
                favoritos.usuario_id AS favorito_usuario_id,
                favoritos.creado_en AS favorito_creado_en,
                prendas.*,
                usuarios.nombre AS usuario_nombre
            FROM favoritos
            JOIN prendas ON prendas.id = favoritos.prenda_id
            JOIN usuarios ON usuarios.id = prendas.usuario_id
            WHERE favoritos.usuario_id = ?
            ORDER BY favoritos.id DESC
            """,
            (usuario_id,),
        ).fetchall()

    return [row_to_favorito(row) for row in rows]


def crear_favorito(usuario_id: int, prenda_id: int) -> Favorito | None:
    prenda = obtener_prenda(prenda_id)

    if prenda is None or prenda.usuario_id == usuario_id:
        return None

    with get_connection() as connection:
        connection.execute(
            """
            INSERT OR IGNORE INTO favoritos (usuario_id, prenda_id)
            VALUES (?, ?)
            """,
            (usuario_id, prenda_id),
        )
        connection.commit()

    return obtener_favorito(usuario_id, prenda_id)


def obtener_favorito(usuario_id: int, prenda_id: int) -> Favorito | None:
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT
                favoritos.id AS favorito_id,
                favoritos.usuario_id AS favorito_usuario_id,
                favoritos.creado_en AS favorito_creado_en,
                prendas.*,
                usuarios.nombre AS usuario_nombre
            FROM favoritos
            JOIN prendas ON prendas.id = favoritos.prenda_id
            JOIN usuarios ON usuarios.id = prendas.usuario_id
            WHERE favoritos.usuario_id = ? AND favoritos.prenda_id = ?
            """,
            (usuario_id, prenda_id),
        ).fetchone()

    if row is None:
        return None

    return row_to_favorito(row)


def eliminar_favorito(usuario_id: int, prenda_id: int) -> bool:
    with get_connection() as connection:
        cursor = connection.execute(
            "DELETE FROM favoritos WHERE usuario_id = ? AND prenda_id = ?",
            (usuario_id, prenda_id),
        )
        connection.commit()

    return cursor.rowcount > 0


preparar_repositorio()
