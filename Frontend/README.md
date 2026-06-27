# Floormall Frontend

Interfaz React/Vite para publicar y explorar prendas de segunda mano.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run lint
```

## Configuracion

El frontend consume la API definida en `VITE_API_URL`.

```bash
cp .env.example .env.local
```

Si no existe esa variable, usa `http://127.0.0.1:8000` como valor local por defecto.
