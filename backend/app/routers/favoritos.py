from fastapi import APIRouter, Depends, HTTPException, status

from app.models import Favorito, User
from app.repositories.favoritos import (
    crear_favorito,
    eliminar_favorito,
    listar_favoritos,
)
from app.security import get_current_user

router = APIRouter(prefix="/favoritos", tags=["favoritos"])


@router.get("", response_model=list[Favorito])
def get_favoritos(
    current_user: User = Depends(get_current_user),
) -> list[Favorito]:
    return listar_favoritos(current_user.id)


@router.post("/{prenda_id}", response_model=Favorito, status_code=status.HTTP_201_CREATED)
def post_favorito(
    prenda_id: int,
    current_user: User = Depends(get_current_user),
) -> Favorito:
    favorito = crear_favorito(current_user.id, prenda_id)

    if favorito is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes guardar esta prenda como favorita",
        )

    return favorito


@router.delete("/{prenda_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_favorito(
    prenda_id: int,
    current_user: User = Depends(get_current_user),
) -> None:
    eliminar_favorito(current_user.id, prenda_id)
