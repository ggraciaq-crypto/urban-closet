from fastapi import APIRouter, HTTPException, status

from app.models import Prenda, PrendaCreate, PrendaUpdate
from app.repository import (
    actualizar_prenda,
    crear_prenda,
    eliminar_prenda,
    listar_prendas,
    obtener_prenda,
)

router = APIRouter(prefix="/prendas", tags=["prendas"])


@router.get("", response_model=list[Prenda])
def get_prendas() -> list[Prenda]:
    return listar_prendas()


@router.post("", response_model=Prenda, status_code=status.HTTP_201_CREATED)
def post_prenda(prenda: PrendaCreate) -> Prenda:
    return crear_prenda(prenda)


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
def patch_prenda(prenda_id: int, cambios: PrendaUpdate) -> Prenda:
    prenda = actualizar_prenda(prenda_id, cambios)

    if prenda is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )

    return prenda


@router.delete("/{prenda_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prenda(prenda_id: int) -> None:
    eliminada = eliminar_prenda(prenda_id)

    if not eliminada:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )
