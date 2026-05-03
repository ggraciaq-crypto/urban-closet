from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Floormall API",
    description="Backend para marketplace de ropa usada (Mall del Piso)",
    version="1.0.0"
)

# Configuración de CORS para permitir la conexión desde el frontend de React (Vite)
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

@app.get("/test")
def test_endpoint():
    return {"message": "API funcionando correctamente"}
