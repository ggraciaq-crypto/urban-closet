from fastapi import APIRouter, Header, HTTPException, status

from app.models import Favorito
from app.repository import (
    crear_favorito,
    eliminar_favorito,
    listar_favoritos,
    obtener_usuario,
)

router = APIRouter(prefix="/favoritos", tags=["favoritos"])


def get_current_user_id(current_user_id: int = Header(alias="X-User-Id")) -> int:
    if obtener_usuario(current_user_id) is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Debes iniciar sesion",
        )

    return current_user_id


@router.get("", response_model=list[Favorito])
def get_favoritos(
    current_user_id: int = Header(alias="X-User-Id"),
) -> list[Favorito]:
    get_current_user_id(current_user_id)
    return listar_favoritos(current_user_id)


@router.post("/{prenda_id}", response_model=Favorito, status_code=status.HTTP_201_CREATED)
def post_favorito(
    prenda_id: int,
    current_user_id: int = Header(alias="X-User-Id"),
) -> Favorito:
    get_current_user_id(current_user_id)
    favorito = crear_favorito(current_user_id, prenda_id)

    if favorito is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No puedes guardar esta prenda como favorita",
        )

    return favorito


@router.delete("/{prenda_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_favorito(
    prenda_id: int,
    current_user_id: int = Header(alias="X-User-Id"),
) -> None:
    get_current_user_id(current_user_id)
    eliminar_favorito(current_user_id, prenda_id)
