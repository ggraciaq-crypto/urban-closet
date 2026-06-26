from fastapi import APIRouter, Header, HTTPException, status

from app.models import Solicitud, SolicitudCreate, SolicitudUpdate
from app.repository import (
    actualizar_estado_solicitud,
    crear_solicitud,
    listar_solicitudes_enviadas,
    listar_solicitudes_recibidas,
    obtener_usuario,
)

router = APIRouter(prefix="/solicitudes", tags=["solicitudes"])


def get_current_user_id(current_user_id: int = Header(alias="X-User-Id")) -> int:
    if obtener_usuario(current_user_id) is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Debes iniciar sesion",
        )

    return current_user_id


@router.post("", response_model=Solicitud, status_code=status.HTTP_201_CREATED)
def post_solicitud(
    solicitud: SolicitudCreate,
    current_user_id: int = Header(alias="X-User-Id"),
) -> Solicitud:
    get_current_user_id(current_user_id)
    nueva_solicitud = crear_solicitud(solicitud, current_user_id)

    if nueva_solicitud is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes enviar esta solicitud",
        )

    return nueva_solicitud


@router.get("/enviadas", response_model=list[Solicitud])
def get_solicitudes_enviadas(
    current_user_id: int = Header(alias="X-User-Id"),
) -> list[Solicitud]:
    get_current_user_id(current_user_id)
    return listar_solicitudes_enviadas(current_user_id)


@router.get("/recibidas", response_model=list[Solicitud])
def get_solicitudes_recibidas(
    current_user_id: int = Header(alias="X-User-Id"),
) -> list[Solicitud]:
    get_current_user_id(current_user_id)
    return listar_solicitudes_recibidas(current_user_id)


@router.patch("/{solicitud_id}", response_model=Solicitud)
def patch_solicitud(
    solicitud_id: int,
    cambios: SolicitudUpdate,
    current_user_id: int = Header(alias="X-User-Id"),
) -> Solicitud:
    get_current_user_id(current_user_id)
    solicitud = actualizar_estado_solicitud(
        solicitud_id,
        current_user_id,
        cambios.estado,
    )

    if solicitud is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Solicitud no encontrada",
        )

    return solicitud
