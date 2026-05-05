from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Creación de la aplicación
app = FastAPI(
    title="Floormall API",
    description="Backend para Floormall",
    version="1.0.0"
)

# Configuración de CORS para permitir la conexión desde el frontend de React (Vite)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins, #Permite las direcciones que pusiste en la lista origins.
    allow_credentials=True, # Permitirá más adelante trabajar con autenticación, tokens o sesiones.
    allow_methods=["*"], # Permite todos los métodos HTTP
    allow_headers=["*"], # Permite enviar encabezados
)
# Endpoint de prueba
@app.get("/test")
def test_endpoint():
    return {"message": "API funcionando correctamente"}

# Datos temporales en memoria para prendas
prendas_db = [
    {
        "id": 1,
        "titulo": "Camiseta Vintage 90s",
        "descripcion": "Camiseta estampada de los años 90 en buen estado.",
        "precio": 15.50,
        "talla": "L",
        "categoria": "Camisetas",
        "ubicacion": "Guayaquil Centro",
        "acepta_intercambio": True
    },
    {
        "id": 2,
        "titulo": "Chaqueta de Jean",
        "descripcion": "Chaqueta clásica de mezclilla, poco uso.",
        "precio": 25.00,
        "talla": "M",
        "categoria": "Chaquetas",
        "ubicacion": "Urdesa",
        "acepta_intercambio": False
    },
    {
        "id": 3,
        "titulo": "Pantalón Cargo",
        "descripcion": "Pantalón cargo color caqui con varios bolsillos.",
        "precio": 18.00,
        "talla": "32",
        "categoria": "Pantalones",
        "ubicacion": "Alborada",
        "acepta_intercambio": True
    }
]
# Endpoint de prueba de prendas
@app.get("/prendas")
def obtener_prendas():
    """
    Retorna la lista de todas las prendas disponibles en el marketplace.
    """
    return prendas_db
