from sqlite3 import IntegrityError
from pathlib import Path
from uuid import uuid4
from fastapi import File, UploadFile
from app.core.config import settings
from app.models import ImageUploadResponse

from fastapi import APIRouter, Depends, HTTPException, status

from app.models import (
    AuthSession,
    PasswordUpdate,
    User,
    UserCreate,
    UserLogin,
    UserUpdate,
)
from app.repositories.users import (
    actualizar_usuario,
    autenticar_usuario,
    cambiar_password,
    crear_usuario,
)
from app.security import create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])


def create_session(user: User) -> AuthSession:
    return AuthSession(user=user, token=create_access_token(user))


@router.post("/register", response_model=AuthSession, status_code=status.HTTP_201_CREATED)
def register_user(usuario: UserCreate) -> AuthSession:
    try:
        return create_session(crear_usuario(usuario))
    except IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario con ese email",
        ) from exc


@router.post("/login", response_model=AuthSession)
def login_user(credentials: UserLogin) -> AuthSession:
    usuario = autenticar_usuario(credentials.email, credentials.password)

    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email o contrasena incorrectos",
        )

    return create_session(usuario)


@router.put("/perfil", response_model=AuthSession)
def update_profile(
    datos: UserUpdate,
    current_user: User = Depends(get_current_user),
) -> AuthSession:
    try:
        usuario_actualizado = actualizar_usuario(current_user.id, datos)
        return create_session(usuario_actualizado)
    except IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario con ese email",
        ) from exc


@router.put("/password", status_code=status.HTTP_204_NO_CONTENT)
def update_password(
    datos: PasswordUpdate,
    current_user: User = Depends(get_current_user),
) -> None:
    actualizado = cambiar_password(current_user.id, datos)

    if not actualizado:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La contraseña actual no es correcta",
        )
    
@router.post("/foto", response_model=ImageUploadResponse, status_code=status.HTTP_201_CREATED)
async def upload_profile_photo(
    foto: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
) -> ImageUploadResponse:
    extension = Path(foto.filename or "").suffix.lower()

    if extension not in {".jpg", ".jpeg", ".png", ".webp"}:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Formato de imagen no permitido",
        )

    content = await foto.read()

    if len(content) > 3 * 1024 * 1024:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="La imagen no puede superar 3MB",
        )

    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    filename = f"perfil-{current_user.id}-{uuid4().hex}{extension}"
    destination = settings.upload_dir / filename
    destination.write_bytes(content)

    return ImageUploadResponse(imagen_url=f"/uploads/{filename}")