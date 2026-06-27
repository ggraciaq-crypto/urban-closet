from app.database import get_connection
from app.models import Solicitud, SolicitudCreate
from app.repositories.mappers import row_to_solicitud
from app.repositories.prendas import obtener_prenda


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
