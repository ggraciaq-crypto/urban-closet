from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.core.config import settings
from app.database import init_db
from app.routers.auth import router as auth_router
from app.routers.prendas import router as prendas_router
from app.routers.favoritos import router as favoritos_router
from app.routers.solicitudes import router as solicitudes_router
from app.routers.mensajes import router as mensajes_router

init_db()
settings.upload_dir.mkdir(parents=True, exist_ok=True)

app = FastAPI(title="Urban Closet API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "https://urban-closet.onrender.com",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount(
    "/uploads",
    StaticFiles(directory=settings.upload_dir, check_dir=False),
    name="uploads",
)

app.include_router(auth_router)
app.include_router(prendas_router)
app.include_router(favoritos_router)
app.include_router(solicitudes_router)
app.include_router(mensajes_router)


@app.get("/")
def inicio():
    return {"message": "API Urban Closet funcionando correctamente"}