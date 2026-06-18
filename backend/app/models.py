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
