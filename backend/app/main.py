from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.repositories.bootstrap import preparar_repositorio
from app.routers import auth, favoritos, prendas, solicitudes


@asynccontextmanager
async def lifespan(app: FastAPI):
    preparar_repositorio()
    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    yield


app = FastAPI(
    title=settings.app_title,
    description=settings.app_description,
    version=settings.app_version,
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount(
    "/uploads",
    StaticFiles(directory=settings.upload_dir, check_dir=False),
    name="uploads",
)

app.include_router(auth.router)
app.include_router(favoritos.router)
app.include_router(prendas.router)
app.include_router(solicitudes.router)


@app.get("/test")
def test_endpoint() -> dict[str, str]:
    return {"message": "API funcionando correctamente"}
