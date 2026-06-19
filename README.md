# Floormall

Marketplace de ropa de segunda mano construido con FastAPI y React.

## Estado actual

- Backend FastAPI con endpoints CRUD para prendas.
- Validacion de datos con modelos Pydantic.
- Persistencia local con SQLite.
- Frontend React/Vite con catalogo, busqueda, filtros, formulario de publicacion, detalle, edicion y retiro de prendas.

## Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

La API queda disponible en `http://127.0.0.1:8000`.

La base de datos local se crea automaticamente en `backend/floormall.sqlite3`.
Ese archivo esta ignorado por Git porque contiene datos de desarrollo.

Endpoints principales:

- `GET /test`
- `GET /prendas`
- `GET /prendas/{id}`
- `POST /prendas`
- `PATCH /prendas/{id}`
- `DELETE /prendas/{id}`

## Frontend

```bash
cd Frontend
npm install
npm run dev
```

La aplicacion queda disponible normalmente en `http://localhost:5173`.

## Proximos pasos sugeridos

- Implementar usuarios, login y publicaciones por vendedor.
- Mejorar carga y gestion de imagenes.
- Agregar favoritos y contacto con vendedor.
- Preparar despliegue con variables de entorno.
