# Interfaz de Usuario - Urban Closet

Frontend desarrollado con **React** y **Vite** para la plataforma **Urban Closet**, un marketplace de ropa de segunda mano que permite a los usuarios comprar, vender e intercambiar prendas de forma sencilla, promoviendo el consumo responsable y la reducción del desperdicio textil.

---

## Funcionalidades

- Registro e inicio de sesión de usuarios.
- Catálogo de prendas.
- Búsqueda y filtros por nombre, categoría, talla, estado y rango de precio.
- Publicación de nuevas prendas con imágenes.
- Edición y eliminación de publicaciones propias.
- Sistema de favoritos.
- Envío y gestión de solicitudes de compra e intercambio.
- Chat entre compradores y vendedores.
- Gestión del perfil de usuario.
- Actualización de fotografía de perfil.
- Cambio de contraseña.
- Consumo de la API desarrollada con FastAPI.

---

## Tecnologías utilizadas

- React
- Vite
- JavaScript
- CSS
- Fetch API

---

## Instalación

Ejecuta los siguientes comandos para instalar las dependencias e iniciar el servidor de desarrollo:

```bash
npm install
npm run dev
```

La aplicación estará disponible normalmente en:

```
http://localhost:5173
```

---

## Compilar para producción

```bash
npm run build
```

---

## Revisar el código

```bash
npm run lint
```

---

## Configuración

El frontend consume la API definida mediante la variable de entorno:

```env
VITE_API_URL
```

Para trabajar en desarrollo local, crea el archivo `.env.local` a partir de `.env.example`:

```bash
cp .env.example .env.local
```

Luego configura la URL del backend local:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Cuando la aplicación se despliegue en producción, la variable debe apuntar al backend publicado en Render:

```env
VITE_API_URL=https://urban-closet-backend.onrender.com
```

---

## Despliegue

Frontend:

https://urban-closet.onrender.com

Backend (API):

https://urban-closet-backend.onrender.com
