import os
from dataclasses import dataclass
from pathlib import Path


DEFAULT_CORS_ORIGINS = (
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
)
DEFAULT_TOKEN_SECRET = "floormall-dev-secret"
DEFAULT_TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7


def parse_csv_env(value: str | None, default: tuple[str, ...]) -> tuple[str, ...]:
    if not value:
        return default

    items = tuple(item.strip() for item in value.split(",") if item.strip())
    return items or default


def parse_positive_int_env(name: str, default: int) -> int:
    raw_value = os.environ.get(name)

    if raw_value is None:
        return default

    try:
        value = int(raw_value)
    except ValueError as exc:
        raise ValueError(f"{name} debe ser un numero entero") from exc

    if value <= 0:
        raise ValueError(f"{name} debe ser mayor a cero")

    return value


@dataclass(frozen=True)
class Settings:
    app_title: str
    app_description: str
    app_version: str
    environment: str
    cors_origins: tuple[str, ...]
    token_secret: str
    token_ttl_seconds: int
    upload_dir: Path


def load_settings() -> Settings:
    environment = os.environ.get("FLOORMALL_ENV", "development")
    token_secret = os.environ.get("FLOORMALL_TOKEN_SECRET")

    if environment == "production" and not token_secret:
        raise RuntimeError("FLOORMALL_TOKEN_SECRET es obligatorio en produccion")

    return Settings(
        app_title=os.environ.get("FLOORMALL_APP_TITLE", "Floormall API"),
        app_description=os.environ.get(
            "FLOORMALL_APP_DESCRIPTION",
            "Backend para el marketplace de ropa de segunda mano Floormall",
        ),
        app_version=os.environ.get("FLOORMALL_APP_VERSION", "1.0.0"),
        environment=environment,
        cors_origins=parse_csv_env(
            os.environ.get("FLOORMALL_CORS_ORIGINS"),
            DEFAULT_CORS_ORIGINS,
        ),
        token_secret=token_secret or DEFAULT_TOKEN_SECRET,
        token_ttl_seconds=parse_positive_int_env(
            "FLOORMALL_TOKEN_TTL_SECONDS",
            DEFAULT_TOKEN_TTL_SECONDS,
        ),
        upload_dir=Path(
            os.environ.get(
                "FLOORMALL_UPLOAD_DIR",
                Path(__file__).resolve().parent.parent.parent / "uploads",
            )
        ),
    )


settings = load_settings()
