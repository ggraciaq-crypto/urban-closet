from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, HTTPException, status
from fastapi import File, UploadFile

from app.core.config import settings
from app.models import ImageUploadResponse, Prenda, PrendaCreate, PrendaUpdate, User
from app.repositories.prendas import (
    actualizar_prenda,
    crear_prenda,
    eliminar_prenda,
    listar_prendas,
    obtener_prenda,
)
from app.security import get_current_user

router = APIRouter(prefix="/prendas", tags=["prendas"])
ALLOWED_IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".gif"}
MAX_IMAGE_BYTES = 5 * 1024 * 1024


@router.get("", response_model=list[Prenda])
def get_prendas() -> list[Prenda]:
    return listar_prendas()


@router.post("", response_model=Prenda, status_code=status.HTTP_201_CREATED)
def post_prenda(
    prenda: PrendaCreate,
    current_user: User = Depends(get_current_user),
) -> Prenda:
    return crear_prenda(prenda, current_user.id)


@router.post(
    "/imagenes",
    response_model=ImageUploadResponse,
    status_code=status.HTTP_201_CREATED,
)
async def post_prenda_imagen(
    imagen: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
) -> ImageUploadResponse:
    extension = Path(imagen.filename or "").suffix.lower()

    if extension not in ALLOWED_IMAGE_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato de imagen no permitido",
        )

    if not imagen.content_type or not imagen.content_type.startswith("image/"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="El archivo debe ser una imagen",
        )

    content = await imagen.read()

    if len(content) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La imagen no puede superar 5MB",
        )

    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"{current_user.id}-{uuid4().hex}{extension}"
    destination = settings.upload_dir / filename
    destination.write_bytes(content)

    return ImageUploadResponse(imagen_url=f"/uploads/{filename}")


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
    current_user: User = Depends(get_current_user),
) -> Prenda:
    prenda_actual = obtener_prenda(prenda_id)

    if prenda_actual is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )

    if prenda_actual.usuario_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el usuario que publico esta prenda puede editarla",
        )

    prenda = actualizar_prenda(prenda_id, cambios, current_user.id)

    if prenda is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )

    return prenda


@router.delete("/{prenda_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_prenda(
    prenda_id: int,
    current_user: User = Depends(get_current_user),
) -> None:
    prenda_actual = obtener_prenda(prenda_id)

    if prenda_actual is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )

    if prenda_actual.usuario_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Solo el usuario que publico esta prenda puede retirarla",
        )

    eliminada = eliminar_prenda(prenda_id, current_user.id)

    if not eliminada:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Prenda no encontrada",
        )
