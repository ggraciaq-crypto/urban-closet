from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import auth, favoritos, prendas, solicitudes


app = FastAPI(
    title="Floormall API",
    description="Backend para el marketplace de ropa de segunda mano Floormall",
    version="1.0.0",
)

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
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
