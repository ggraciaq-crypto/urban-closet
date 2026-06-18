from sqlite3 import Row

from app.database import DATABASE_PATH, get_connection, init_db
from app.models import Prenda, PrendaCreate, PrendaUpdate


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
    )


def seed_db() -> None:
    with get_connection() as connection:
        total = connection.execute("SELECT COUNT(*) FROM prendas").fetchone()[0]

        if total > 0:
            return

        connection.executemany(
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
                imagen_url
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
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
                )
                for prenda in SEED_PRENDAS
            ],
        )
        connection.commit()


def preparar_repositorio() -> None:
    database_exists = DATABASE_PATH.exists()
    init_db()

    if not database_exists:
        seed_db()


def listar_prendas() -> list[Prenda]:
    with get_connection() as connection:
        rows = connection.execute(
            "SELECT * FROM prendas ORDER BY id DESC",
        ).fetchall()

    return [row_to_prenda(row) for row in rows]


def obtener_prenda(prenda_id: int) -> Prenda | None:
    with get_connection() as connection:
        row = connection.execute(
            "SELECT * FROM prendas WHERE id = ?",
            (prenda_id,),
        ).fetchone()

    if row is None:
        return None

    return row_to_prenda(row)


def crear_prenda(prenda: PrendaCreate) -> Prenda:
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
                imagen_url
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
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
            ),
        )
        connection.commit()
        nuevo_id = cursor.lastrowid

    nueva_prenda = obtener_prenda(nuevo_id)

    if nueva_prenda is None:
        raise RuntimeError("No se pudo recuperar la prenda creada")

    return nueva_prenda


def actualizar_prenda(prenda_id: int, cambios: PrendaUpdate) -> Prenda | None:
    prenda_actual = obtener_prenda(prenda_id)

    if prenda_actual is None:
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


def eliminar_prenda(prenda_id: int) -> bool:
    with get_connection() as connection:
        cursor = connection.execute(
            "DELETE FROM prendas WHERE id = ?",
            (prenda_id,),
        )
        connection.commit()

    return cursor.rowcount > 0


preparar_repositorio()
