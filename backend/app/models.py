from typing import Optional

from pydantic import BaseModel, Field


class PrendaBase(BaseModel):
    titulo: str = Field(..., min_length=3, max_length=80)
    descripcion: str = Field(..., min_length=10, max_length=500)
    precio: float = Field(..., gt=0)
    talla: str = Field(..., min_length=1, max_length=20)
    categoria: str = Field(..., min_length=2, max_length=40)
    ubicacion: str = Field(..., min_length=2, max_length=80)
    acepta_intercambio: bool = False
    estado: str = Field(default="Disponible", min_length=2, max_length=40)
    imagen_url: Optional[str] = None


class PrendaCreate(PrendaBase):
    pass


class PrendaUpdate(BaseModel):
    titulo: Optional[str] = Field(default=None, min_length=3, max_length=80)
    descripcion: Optional[str] = Field(default=None, min_length=10, max_length=500)
    precio: Optional[float] = Field(default=None, gt=0)
    talla: Optional[str] = Field(default=None, min_length=1, max_length=20)
    categoria: Optional[str] = Field(default=None, min_length=2, max_length=40)
    ubicacion: Optional[str] = Field(default=None, min_length=2, max_length=80)
    acepta_intercambio: Optional[bool] = None
    estado: Optional[str] = Field(default=None, min_length=2, max_length=40)
    imagen_url: Optional[str] = None


class Prenda(PrendaBase):
    id: int
    usuario_id: int
    usuario_nombre: str


class ImageUploadResponse(BaseModel):
    imagen_url: str


class UserBase(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=80)
    email: str = Field(..., min_length=5, max_length=120)


class UserCreate(UserBase):
    password: str = Field(..., min_length=6, max_length=80)


class UserLogin(BaseModel):
    email: str = Field(..., min_length=5, max_length=120)
    password: str = Field(..., min_length=6, max_length=80)


class User(UserBase):
    id: int
    foto_url: Optional[str] = None


class UserUpdate(BaseModel):
    nombre: str = Field(..., min_length=2, max_length=80)
    email: str = Field(..., min_length=5, max_length=120)
    foto_url: Optional[str] = None


class PasswordUpdate(BaseModel):
    password_actual: str = Field(..., min_length=6, max_length=80)
    password_nueva: str = Field(..., min_length=6, max_length=80)


class AuthSession(BaseModel):
    user: User
    token: str


class SolicitudCreate(BaseModel):
    prenda_id: int
    tipo: str = Field(..., pattern="^(compra|intercambio)$")
    mensaje: Optional[str] = Field(default=None, max_length=400)


class SolicitudUpdate(BaseModel):
    estado: str = Field(..., pattern="^(Pendiente|Aceptada|Rechazada)$")


class Solicitud(BaseModel):
    id: int
    prenda_id: int
    prenda_titulo: str
    interesado_id: int
    interesado_nombre: str
    propietario_id: int
    propietario_nombre: str
    tipo: str
    mensaje: Optional[str] = None
    estado: str
    creado_en: str


class Favorito(BaseModel):
    id: int
    usuario_id: int
    prenda_id: int
    creado_en: str
    prenda: Prenda


class MensajeCreate(BaseModel):
    mensaje: str = Field(..., min_length=1, max_length=500)


class Mensaje(BaseModel):
    id: int
    solicitud_id: int
    usuario_id: int
    usuario_nombre: str
    mensaje: str
    creado_en: str
    leido: bool = False


class MensajesNoLeidos(BaseModel):
    total: int