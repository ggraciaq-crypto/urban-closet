from app.database import DATABASE_PATH, get_connection, init_db
from app.repositories.prendas import SEED_PRENDAS
from app.repositories.users import obtener_usuario_demo


def seed_db() -> None:
    demo_user = obtener_usuario_demo()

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
                imagen_url,
                usuario_id
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
                    demo_user.id,
                )
                for prenda in SEED_PRENDAS
            ],
        )
        connection.commit()


def asignar_prendas_sin_usuario() -> None:
    demo_user = obtener_usuario_demo()

    with get_connection() as connection:
        connection.execute(
            "UPDATE prendas SET usuario_id = ? WHERE usuario_id IS NULL",
            (demo_user.id,),
        )
        connection.commit()


def preparar_repositorio() -> None:
    database_exists = DATABASE_PATH.exists()
    init_db()

    if not database_exists:
        seed_db()

    asignar_prendas_sin_usuario()
