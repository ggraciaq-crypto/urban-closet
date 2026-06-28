from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.routers import auth, favoritos, prendas, solicitudes


app = FastAPI(
    title=settings.app_title,
    description=settings.app_description,
    version=settings.app_version,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(favoritos.router)
app.include_router(prendas.router)
app.include_router(solicitudes.router)


@app.get("/test")
def test_endpoint() -> dict[str, str]:
    return {"message": "API funcionando correctamente"}
