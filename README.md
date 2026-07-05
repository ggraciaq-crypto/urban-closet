# Urban Closet

Urban Closet es una aplicación web desarrollada para facilitar la compra, venta e intercambio de ropa de segunda mano, promoviendo el consumo responsable y la reducción del desperdicio textil mediante una plataforma moderna, intuitiva y fácil de utilizar.

# Características principales

- Registro e inicio de sesión de usuarios.
- Autenticación mediante token.
- Gestión del perfil de usuario.
- Actualización de fotografía de perfil.
- Cambio de contraseña.
- Publicación de prendas con imágenes.
- Edición y eliminación de publicaciones propias.
- Catálogo de prendas.
- Búsqueda y filtros por:
  - Nombre
  - Categoría
  - Talla
  - Estado
  - Rango de precio
- Sistema de favoritos.
- Solicitudes de compra e intercambio.
- Chat entre compradores y vendedores.
- Base de datos SQLite.
- API REST desarrollada con FastAPI.
- Interfaz desarrollada con React + Vite.
- Aplicación desplegada en Render.
- 
# Tecnologías utilizadas
## Frontend
- React
- Vite
- JavaScript
- CSS
- Fetch API

## Backend
- Python
- FastAPI
- Pydantic

## Base de datos
- SQLite

## Despliegue
- Render
  
# Instalación del Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload
```

La API estará disponible en:

http://127.0.0.1:8000

La base de datos local se crea automáticamente como:

backend/urbancloset.sqlite3

Las imágenes publicadas se almacenan en:

backend/uploads

# Instalación del Frontend

```bash
cd Frontend
npm install
npm run dev
```
La aplicación estará disponible normalmente en:

http://localhost:5173

# Endpoints principales

## Autenticación
- POST /auth/register
- POST /auth/login
- PUT /auth/perfil
- PUT /auth/password
- POST /auth/foto

## Prendas
- GET /prendas
- GET /prendas/{id}
- POST /prendas
- PATCH /prendas/{id}
- DELETE /prendas/{id}
- POST /prendas/imagenes

## Favoritos
- GET /favoritos
- POST /favoritos/{prenda_id}
- DELETE /favoritos/{prenda_id}

## Solicitudes

- POST /solicitudes
- GET /solicitudes/enviadas
- GET /solicitudes/recibidas
- PATCH /solicitudes/{id}

## Mensajes

- GET /mensajes/{solicitudId}
- POST /mensajes/{solicitudId}
- GET /mensajes/no-leidos

# Rutas principales del Frontend

- /
- /catalogo
- /publicar
- /mis-publicaciones
- /favoritos
- /solicitudes
- /mensajes
- /configuracion
- /prenda/:id

# Despliegue

Frontend:

https://urban-closet.onrender.com

Backend:

https://urban-closet-backend.onrender.com

# Objetivo del proyecto

Urban Closet busca fomentar la economía circular mediante una plataforma que permita reutilizar prendas de vestir, facilitando la compra, venta e intercambio entre usuarios, contribuyendo al cuidado del medio ambiente y reduciendo el desperdicio textil.

# Autores

Proyecto desarrollado por el Grupo 4 de Ingeniería de Software.

-Allison Lizbeth Olea Nuñez
-Alex Danilo Loaiza Gomezcuello
-Luis Antonio Orellana Mendoza
-Geovanna Mailyn Gracia Quiñonez
-Snaider Javier Ramos Gómez 
