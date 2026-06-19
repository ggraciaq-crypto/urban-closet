from sqlite3 import IntegrityError

from fastapi import APIRouter, HTTPException, status

from app.models import User, UserCreate, UserLogin
from app.repository import autenticar_usuario, crear_usuario

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/register", response_model=User, status_code=status.HTTP_201_CREATED)
def register_user(usuario: UserCreate) -> User:
    try:
        return crear_usuario(usuario)
    except IntegrityError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Ya existe un usuario con ese email",
        ) from exc


@router.post("/login", response_model=User)
def login_user(credentials: UserLogin) -> User:
    usuario = autenticar_usuario(credentials.email, credentials.password)

    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email o contrasena incorrectos",
        )

    return usuario
