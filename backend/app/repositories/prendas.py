from app.database import get_connection
from app.models import Prenda, PrendaCreate, PrendaUpdate
from app.repositories.mappers import row_to_prenda


SEED_PRENDAS = [
    PrendaCreate(
        titulo="Camiseta Vintage 90s",
        descripcion="Camiseta estampada de los anos 90 en buen estado.",
        precio=15.50,
        talla="L",
        categoria="Camisetas",
        ubicacion="Guayaquil Centro",
        acepta_intercambio=True,
        estado="Disponible",
    ),
    PrendaCreate(
        titulo="Chaqueta de Jean",
        descripcion="Chaqueta clasica de mezclilla, poco uso.",
        precio=25.00,
        talla="M",
        categoria="Chaquetas",
        ubicacion="Urdesa",
        acepta_intercambio=False,
        estado="Disponible",
    ),
    PrendaCreate(
        titulo="Pantalon Cargo",
        descripcion="Pantalon cargo color caqui con varios bolsillos.",
        precio=18.00,
        talla="32",
        categoria="Pantalones",
        ubicacion="Alborada",
        acepta_intercambio=True,
        estado="Disponible",
    ),
]


def listar_prendas() -> list[Prenda]:
    with get_connection() as connection:
        rows = connection.execute(
            """
            SELECT prendas.*, usuarios.nombre AS usuario_nombre
            FROM prendas
            JOIN usuarios ON usuarios.id = prendas.usuario_id
            ORDER BY prendas.id DESC
            """,
        ).fetchall()

    return [row_to_prenda(row) for row in rows]


def obtener_prenda(prenda_id: int) -> Prenda | None:
    with get_connection() as connection:
        row = connection.execute(
            """
            SELECT prendas.*, usuarios.nombre AS usuario_nombre
            FROM prendas
            JOIN usuarios ON usuarios.id = prendas.usuario_id
            WHERE prendas.id = ?
            """,
            (prenda_id,),
        ).fetchone()

    if row is None:
        return None

    return row_to_prenda(row)


def crear_prenda(prenda: PrendaCreate, usuario_id: int) -> Prenda:
    with get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO prendas (
                titulo,
                descripcion,
                precio,
                talla,
                categoria,
                ubicacion,
                acepta_intercambio,
                estado,
                imagen_url,
                usuario_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                prenda.titulo,
                prenda.descripcion,
                prenda.precio,
                prenda.talla,
                prenda.categoria,
                prenda.ubicacion,
                int(prenda.acepta_intercambio),
                prenda.estado,
                prenda.imagen_url,
                usuario_id,
            ),
        )
        connection.commit()
        nuevo_id = cursor.lastrowid

    nueva_prenda = obtener_prenda(nuevo_id)

    if nueva_prenda is None:
        raise RuntimeError("No se pudo recuperar la prenda creada")

    return nueva_prenda


def actualizar_prenda(
    prenda_id: int,
    cambios: PrendaUpdate,
    usuario_id: int,
) -> Prenda | None:
    prenda_actual = obtener_prenda(prenda_id)

    if prenda_actual is None or prenda_actual.usuario_id != usuario_id:
        return None

    datos_actualizados = prenda_actual.dict()
    datos_actualizados.update(cambios.dict(exclude_unset=True))

    with get_connection() as connection:
        connection.execute(
            """
            UPDATE prendas
            SET
                titulo = ?,
                descripcion = ?,
                precio = ?,
                talla = ?,
                categoria = ?,
                ubicacion = ?,
                acepta_intercambio = ?,
                estado = ?,
                imagen_url = ?
            WHERE id = ?
            """,
            (
                datos_actualizados["titulo"],
                datos_actualizados["descripcion"],
                datos_actualizados["precio"],
                datos_actualizados["talla"],
                datos_actualizados["categoria"],
                datos_actualizados["ubicacion"],
                int(datos_actualizados["acepta_intercambio"]),
                datos_actualizados["estado"],
                datos_actualizados["imagen_url"],
                prenda_id,
            ),
        )
        connection.commit()

    return obtener_prenda(prenda_id)


def eliminar_prenda(prenda_id: int, usuario_id: int) -> bool:
    with get_connection() as connection:
        cursor = connection.execute(
            "DELETE FROM prendas WHERE id = ? AND usuario_id = ?",
            (prenda_id, usuario_id),
        )
        connection.commit()

    return cursor.rowcount > 0
