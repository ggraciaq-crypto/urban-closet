from sqlite3 import IntegrityError

from fastapi import APIRouter, HTTPException, status

from app.models import AuthSession, User, UserCreate, UserLogin
from app.repositories.users import autenticar_usuario, crear_usuario
from app.security import create_access_token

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
