from pathlib import Path
import sqlite3
import os


DATABASE_PATH = Path(
    os.environ.get(
        "FLOORMALL_DATABASE_PATH",
        Path(__file__).resolve().parent.parent / "floormall.sqlite3",
    )
)


def get_connection() -> sqlite3.Connection:
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def init_db() -> None:
    with get_connection() as connection:
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS usuarios (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nombre TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS prendas (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                titulo TEXT NOT NULL,
                descripcion TEXT NOT NULL,
                precio REAL NOT NULL,
                talla TEXT NOT NULL,
                categoria TEXT NOT NULL,
                ubicacion TEXT NOT NULL,
                acepta_intercambio INTEGER NOT NULL DEFAULT 0,
                estado TEXT NOT NULL DEFAULT 'Disponible',
                imagen_url TEXT,
                usuario_id INTEGER,
                FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS solicitudes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                prenda_id INTEGER NOT NULL,
                interesado_id INTEGER NOT NULL,
                propietario_id INTEGER NOT NULL,
                tipo TEXT NOT NULL,
                mensaje TEXT,
                estado TEXT NOT NULL DEFAULT 'Pendiente',
                creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (prenda_id) REFERENCES prendas (id),
                FOREIGN KEY (interesado_id) REFERENCES usuarios (id),
                FOREIGN KEY (propietario_id) REFERENCES usuarios (id)
            )
            """
        )
        connection.execute(
            """
            CREATE TABLE IF NOT EXISTS favoritos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                usuario_id INTEGER NOT NULL,
                prenda_id INTEGER NOT NULL,
                creado_en TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
                UNIQUE(usuario_id, prenda_id),
                FOREIGN KEY (usuario_id) REFERENCES usuarios (id),
                FOREIGN KEY (prenda_id) REFERENCES prendas (id)
            )
            """
        )
        columns = connection.execute("PRAGMA table_info(prendas)").fetchall()
        column_names = {column["name"] for column in columns}

        if "usuario_id" not in column_names:
            connection.execute("ALTER TABLE prendas ADD COLUMN usuario_id INTEGER")

        if "vendedor_id" in column_names:
            connection.execute(
                """
                UPDATE prendas
                SET usuario_id = vendedor_id
                WHERE usuario_id IS NULL AND vendedor_id IS NOT NULL
                """
            )

        connection.commit()
