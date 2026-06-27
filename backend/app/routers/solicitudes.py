from fastapi import APIRouter, Depends, HTTPException, status

from app.models import Solicitud, SolicitudCreate, SolicitudUpdate, User
from app.repositories.solicitudes import (
    actualizar_estado_solicitud,
    crear_solicitud,
    listar_solicitudes_enviadas,
    listar_solicitudes_recibidas,
)
from app.security import get_current_user

router = APIRouter(prefix="/solicitudes", tags=["solicitudes"])


@router.post("", response_model=Solicitud, status_code=status.HTTP_201_CREATED)
def post_solicitud(
    solicitud: SolicitudCreate,
    current_user: User = Depends(get_current_user),
) -> Solicitud:
    nueva_solicitud = crear_solicitud(solicitud, current_user.id)

    if nueva_solicitud is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes enviar esta solicitud",
        )

    return nueva_solicitud


@router.get("/enviadas", response_model=list[Solicitud])
def get_solicitudes_enviadas(
    current_user: User = Depends(get_current_user),
) -> list[Solicitud]:
    return listar_solicitudes_enviadas(current_user.id)


@router.get("/recibidas", response_model=list[Solicitud])
def get_solicitudes_recibidas(
    current_user: User = Depends(get_current_user),
) -> list[Solicitud]:
    return listar_solicitudes_recibidas(current_user.id)


@router.patch("/{solicitud_id}", response_model=Solicitud)
def patch_solicitud(
    solicitud_id: int,
    cambios: SolicitudUpdate,
    current_user: User = Depends(get_current_user),
) -> Solicitud:
    solicitud = actualizar_estado_solicitud(
        solicitud_id,
        current_user.id,
        cambios.estado,
    )

    if solicitud is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Solicitud no encontrada",
        )

    return solicitud
