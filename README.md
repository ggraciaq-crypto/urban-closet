# Floormall

Marketplace de ropa de segunda mano construido con FastAPI y React.

## Estado actual

- Backend FastAPI con endpoints CRUD para prendas.
- Registro e inicio de sesion de usuarios.
- Validacion de datos con modelos Pydantic.
- Persistencia local con SQLite.
- Frontend React/Vite con catalogo, busqueda, filtros, sesion de usuario, favoritos, formulario de publicacion, subida/preview de imagen, detalle, edicion, retiro de prendas propias y solicitudes de interes.
- Interfaz separada en pantallas principales para catalogo, publicacion, favoritos, solicitudes, cuenta y detalle de prenda.

## Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

La API queda disponible en `http://127.0.0.1:8000`.

La base de datos local se crea automaticamente en `backend/floormall.sqlite3`.
Ese archivo esta ignorado por Git porque contiene datos de desarrollo.

Las imagenes subidas se sirven desde `/uploads` y se guardan por defecto en
`backend/uploads`. Puedes cambiar esa ruta con `FLOORMALL_UPLOAD_DIR`.

Endpoints principales:

- `GET /test`
- `POST /auth/register`
- `POST /auth/login`
- `GET /prendas`
- `GET /prendas/{id}`
- `POST /prendas`
- `POST /prendas/imagenes`
- `PATCH /prendas/{id}`
- `DELETE /prendas/{id}`
- `POST /solicitudes`
- `GET /solicitudes/enviadas`
- `GET /solicitudes/recibidas`
- `PATCH /solicitudes/{id}`
- `GET /favoritos`
- `POST /favoritos/{prenda_id}`
- `DELETE /favoritos/{prenda_id}`

Las operaciones protegidas requieren el header `Authorization` con el token
devuelto por `POST /auth/login` o `POST /auth/register`:

```txt
Authorization: Bearer <token>
```

## Frontend

```bash
cd Frontend
npm install
npm run dev
```

La aplicacion queda disponible normalmente en `http://localhost:5173`.

La navegacion del frontend usa rutas internas con History API:

- `/catalogo`
- `/publicar`
- `/favoritos`
- `/solicitudes`
- `/cuenta`
- `/prenda/:id`

## Proximos pasos sugeridos

- Preparar despliegue con variables de entorno.
