# 013 — Docker de producción con Nginx

Tarea: T013. Subagente principal: implementador; revisor.

## Objetivo

Empaquetar backend y frontend para producción con Nginx sirviendo la SPA y haciendo proxy de `/api`.

## Requisitos

- `backend/Dockerfile`: `node:24-alpine`, instala dependencias de producción con `npm ci --omit=dev`, copia `src`, expone 3000 y arranca con `node src/index.js`. No copia `data/` ni `.env`.
- `frontend/Dockerfile`: etapa de build `node:24-alpine` con `npm ci`, `ARG VITE_API_URL=/api` y `npm run build`; etapa final `nginx:alpine` con `dist` en `/usr/share/nginx/html` y `nginx.conf`.
- `frontend/nginx.conf`: sirve la SPA con `try_files $uri $uri/ /index.html` y hace proxy de `/api/` a `http://backend:3000` conservando el prefijo.
- `docker-compose.prod.yml`:
  - `backend`: build `./backend`, `env_file: .env`, `DATA_DIR=/data`, `PORT=3000`, volumen `./data:/data`, expone 3000 en la red interna.
  - `frontend`: build `./frontend`, publica `80:80`, depende de `backend`.
  - Sin secretos escritos en el compose.
- Los archivos de `data/` se montan como volumen; no se copian dentro de la imagen.
- El compose de desarrollo de T001 se mantiene sin cambios funcionales.

## Criterios de aceptación

1. `docker compose -f docker-compose.prod.yml config` es válido.
2. La app arranca con `docker compose -f docker-compose.prod.yml up -d` y Nginx sirve el frontend.
3. Las peticiones del frontend a `/api` llegan al backend y `data/` persiste en el volumen.
4. El revisor confirma que no hay secretos ni `data/` dentro de las imágenes.
