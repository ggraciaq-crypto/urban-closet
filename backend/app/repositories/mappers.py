from sqlite3 import Row

from app.models import Favorito, Prenda, Solicitud, User


def get_value(row: Row, key: str, default=None):
    try:
        return row[key]
    except (KeyError, IndexError):
        return default


def row_to_prenda(row: Row) -> Prenda:
    return Prenda(
        id=row["id"],
        titulo=row["titulo"],
        descripcion=row["descripcion"],
        precio=row["precio"],
        talla=row["talla"],
        categoria=row["categoria"],
        ubicacion=row["ubicacion"],
        acepta_intercambio=bool(row["acepta_intercambio"]),
        estado=row["estado"],
        imagen_url=row["imagen_url"],
        usuario_id=row["usuario_id"],
        usuario_nombre=row["usuario_nombre"],
    )


def row_to_user(row: Row) -> User:
    return User(
        id=row["id"],
        nombre=row["nombre"],
        email=row["email"],
        foto_url=get_value(row, "foto_url"),
    )


def row_to_solicitud(row: Row) -> Solicitud:
    return Solicitud(
        id=row["id"],
        prenda_id=row["prenda_id"],
        prenda_titulo=row["prenda_titulo"],
        interesado_id=row["interesado_id"],
        interesado_nombre=row["interesado_nombre"],
        propietario_id=row["propietario_id"],
        propietario_nombre=row["propietario_nombre"],
        tipo=row["tipo"],
        mensaje=row["mensaje"],
        estado=row["estado"],
        creado_en=row["creado_en"],
    )


def row_to_favorito(row: Row) -> Favorito:
    return Favorito(
        id=row["favorito_id"],
        usuario_id=row["favorito_usuario_id"],
        prenda_id=row["id"],
        creado_en=row["favorito_creado_en"],
        prenda=row_to_prenda(row),
    )