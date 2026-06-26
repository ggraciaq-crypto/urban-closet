# Floormall

Marketplace de ropa de segunda mano construido con FastAPI y React.

## Estado actual

- Backend FastAPI con endpoints CRUD para prendas.
- Registro e inicio de sesion de usuarios.
- Validacion de datos con modelos Pydantic.
- Persistencia local con SQLite.
- Frontend React/Vite con catalogo, busqueda, filtros, sesion de usuario, favoritos, formulario de publicacion, preview de imagen por URL, detalle, edicion, retiro de prendas propias y solicitudes de interes.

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
- `POST /auth/register`
- `POST /auth/login`
- `GET /prendas`
- `GET /prendas/{id}`
- `POST /prendas`
- `PATCH /prendas/{id}`
- `DELETE /prendas/{id}`
- `POST /solicitudes`
- `GET /solicitudes/enviadas`
- `GET /solicitudes/recibidas`
- `PATCH /solicitudes/{id}`
- `GET /favoritos`
- `POST /favoritos/{prenda_id}`
- `DELETE /favoritos/{prenda_id}`

Las operaciones de crear, editar y retirar prendas requieren el header `X-User-Id`
con el id del usuario autenticado. Es una autenticacion simple para desarrollo
local; mas adelante deberia reemplazarse por tokens de sesion o JWT.

## Frontend

```bash
cd Frontend
npm install
npm run dev
```

La aplicacion queda disponible normalmente en `http://localhost:5173`.

## Proximos pasos sugeridos

- Implementar subida real de imagenes.
- Reemplazar `X-User-Id` por autenticacion con tokens.
- Preparar despliegue con variables de entorno.
