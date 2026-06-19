from fastapi import APIRouter, Header, HTTPException, status

from app.models import Prenda, PrendaCreate, PrendaUpdate
from app.repository import (
    actualizar_prenda,
    crear_prenda,
    eliminar_prenda,
    listar_prendas,
    obtener_prenda,
    obtener_usuario,
)

router = APIRouter(prefix="/prendas", tags=["prendas"])


def get_current_user_id(x_user_id: int | None = Header(default=None)) -> int:
    if x_user_id is None or obtener_usuario(x_user_id) is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Debes iniciar sesion",
        )

    return x_user_id


@router.get("", response_model=list[Prenda])
def get_prendas() -> list[Prenda]:
    return listar_prendas()


@router.post("", response_model=Prenda, status_code=status.HTTP_201_CREATED)
def post_prenda(
    prenda: PrendaCreate,
    current_user_id: int = Header(alias="X-User-Id"),
) -> Prenda:
    if obtener_usuario(current_user_id) is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Debes iniciar sesion",
        )

    return crear_prenda(prenda, current_user_id)


@router.get("/{prenda_id}", response_model=Prenda)
def get_prenda(prenda_id: int) -> Prenda:
    prenda = obtener_prenda(prenda_id)

    if prenda is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )

    return prenda


@router.patch("/{prenda_id}", response_model=Prenda)
def patch_prenda(
    prenda_id: int,
    cambios: PrendaUpdate,
    current_user_id: int = Header(alias="X-User-Id"),
) -> Prenda:
    prenda_actual = obtener_prenda(prenda_id)

    if prenda_actual is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )

    if obtener_usuario(current_user_id) is None or prenda_actual.usuario_id != current_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el usuario que publico esta prenda puede editarla",
        )

    prenda = actualizar_prenda(prenda_id, cambios, current_user_id)

    if prenda is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )

    return prenda


@router.delete("/{prenda_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prenda(
    prenda_id: int,
    current_user_id: int = Header(alias="X-User-Id"),
) -> None:
    prenda_actual = obtener_prenda(prenda_id)

    if prenda_actual is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )

    if obtener_usuario(current_user_id) is None or prenda_actual.usuario_id != current_user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el usuario que publico esta prenda puede retirarla",
        )

    eliminada = eliminar_prenda(prenda_id, current_user_id)

    if not eliminada:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )
