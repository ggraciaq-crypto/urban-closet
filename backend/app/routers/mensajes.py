from fastapi import APIRouter, Depends, HTTPException, status

from app.database import get_connection
from app.models import Mensaje, MensajeCreate, MensajesNoLeidos, User
from app.security import get_current_user

router = APIRouter(prefix="/mensajes", tags=["mensajes"])


def usuario_puede_chatear(solicitud_id: int, usuario_id: int) -> bool:
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT id
            FROM solicitudes
            WHERE id = ?
            AND estado = 'Aceptada'
            AND (interesado_id = ? OR propietario_id = ?)
            """,
            (solicitud_id, usuario_id, usuario_id),
        ).fetchone()

    return row is not None


@router.get("/no-leidos", response_model=MensajesNoLeidos)
def contar_no_leidos(
    current_user: User = Depends(get_current_user),
) -> MensajesNoLeidos:
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT COUNT(*) AS total
            FROM mensajes
            JOIN solicitudes ON solicitudes.id = mensajes.solicitud_id
            WHERE mensajes.usuario_id != ?
            AND mensajes.leido = 0
            AND solicitudes.estado = 'Aceptada'
            AND (
                solicitudes.interesado_id = ?
                OR solicitudes.propietario_id = ?
            )
            """,
            (current_user.id, current_user.id, current_user.id),
        ).fetchone()

    return MensajesNoLeidos(total=row["total"])


@router.get("/{solicitud_id}", response_model=list[Mensaje])
def listar_mensajes(
    solicitud_id: int,
    current_user: User = Depends(get_current_user),
) -> list[Mensaje]:
    if not usuario_puede_chatear(solicitud_id, current_user.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo puedes ver el chat de una solicitud aceptada",
        )

    with get_connection() as connection:
        connection.execute(
            """
            UPDATE mensajes
            SET leido = 1
            WHERE solicitud_id = ?
            AND usuario_id != ?
            """,
            (solicitud_id, current_user.id),
        )
        connection.commit()

        rows = connection.execute(
            """
            SELECT
                mensajes.id,
                mensajes.solicitud_id,
                mensajes.usuario_id,
                usuarios.nombre AS usuario_nombre,
                mensajes.mensaje,
                mensajes.creado_en,
                mensajes.leido
            FROM mensajes
            JOIN usuarios ON usuarios.id = mensajes.usuario_id
            WHERE mensajes.solicitud_id = ?
            ORDER BY mensajes.creado_en ASC
            """,
            (solicitud_id,),
        ).fetchall()

    return [
        Mensaje(
            id=row["id"],
            solicitud_id=row["solicitud_id"],
            usuario_id=row["usuario_id"],
            usuario_nombre=row["usuario_nombre"],
            mensaje=row["mensaje"],
            creado_en=row["creado_en"],
            leido=bool(row["leido"]),
        )
        for row in rows
    ]


@router.post("/{solicitud_id}", response_model=Mensaje, status_code=status.HTTP_201_CREATED)
def crear_mensaje(
    solicitud_id: int,
    datos: MensajeCreate,
    current_user: User = Depends(get_current_user),
) -> Mensaje:
    if not usuario_puede_chatear(solicitud_id, current_user.id):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo puedes enviar mensajes en solicitudes aceptadas",
        )

    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO mensajes (solicitud_id, usuario_id, mensaje, leido)
            VALUES (?, ?, ?, 0)
            """,
            (solicitud_id, current_user.id, datos.mensaje),
        )
        connection.commit()

        row = connection.execute(
            """
            SELECT
                mensajes.id,
                mensajes.solicitud_id,
                mensajes.usuario_id,
                usuarios.nombre AS usuario_nombre,
                mensajes.mensaje,
                mensajes.creado_en,
                mensajes.leido
            FROM mensajes
            JOIN usuarios ON usuarios.id = mensajes.usuario_id
            WHERE mensajes.id = ?
            """,
            (cursor.lastrowid,),
        ).fetchone()

    return Mensaje(
        id=row["id"],
        solicitud_id=row["solicitud_id"],
        usuario_id=row["usuario_id"],
        usuario_nombre=row["usuario_nombre"],
        mensaje=row["mensaje"],
        creado_en=row["creado_en"],
        leido=bool(row["leido"]),
    )