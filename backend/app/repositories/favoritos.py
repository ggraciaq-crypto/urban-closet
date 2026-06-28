from app.database import get_connection
from app.models import Favorito
from app.repositories.mappers import row_to_favorito
from app.repositories.prendas import obtener_prenda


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
