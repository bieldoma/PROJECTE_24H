# 014 — Docker de producción con Nginx

- Plan: 001-prototipo-inicial
- Tarea: T013
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Creé `backend/Dockerfile` sobre `node:24-alpine`: instala solo dependencias de producción con `npm ci --omit=dev`, copia `package.json`, `package-lock.json` y `src`, define `NODE_ENV=production`, expone 3000 y arranca con `node src/index.js`. No copia `data/` ni `.env`.

Creé `frontend/Dockerfile` con dos etapas: la de build usa `node:24-alpine`, `npm ci`, `ARG VITE_API_URL=/api` y `npm run build`; la final usa `nginx:alpine`, coloca `dist` en `/usr/share/nginx/html` e instala `nginx.conf` como configuración por defecto. Creé `frontend/nginx.conf`, que sirve la SPA con `try_files $uri $uri/ /index.html` y proxy de `/api/` a `http://backend:3000` conservando el prefijo.

Creé `docker-compose.prod.yml` con `backend` (build `./backend`, `env_file: .env`, `DATA_DIR=/data`, `PORT=3000`, volumen `./data:/data`, solo `expose: 3000`) y `frontend` (build `./frontend`, publica `80:80`, `depends_on: backend`), ambos en la red `app`. No modifiqué `docker-compose.yml` de T001.

## Por qué

En el Dockerfile del frontend copio `index.html`, `vite.config.js` y `src` en lugar de `COPY . .`: así no se cuelan en la imagen el `node_modules` ni el `dist` del equipo, que están polarizados para Windows y romperían el build dentro de Alpine. `VITE_API_URL` se declara como `ARG` y se exporta con `ENV` porque Vite lo sustituye al compilar, no en tiempo de ejecución. En Nginx, `proxy_pass` va sin barra final para que conserve `/api/`, que es exactamente el prefijo donde el backend monta sus routers; con barra final Nginx recortaría el prefijo. Usé una red bridge dedicada en lugar de `internal: true`: el backend necesita salida a internet para la API de YouTube, y `internal: true` se la cortaría. Los secretos no aparecen en el compose: llegan por `env_file: .env`, que `environment` sobrescribe solo en `DATA_DIR`, `PORT` y `NODE_ENV`.

## Archivos

- creado: `backend/Dockerfile`
- creado: `frontend/Dockerfile`
- creado: `frontend/nginx.conf`
- creado: `docker-compose.prod.yml`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/014_docker-produccion.md`
- leído: spec 013, `AGENTS.md`, `workflow.md`, `CodigoBiel.md`, skills `github-24h` y `codigo-biel`, módulo `frontend`, `docker-compose.yml`, `backend/package.json`, `frontend/package.json`, `frontend/vite.config.js`, `frontend/index.html`, `frontend/src/services/api.js`, `backend/src/index.js`, `backend/src/config/env.js`, `backend/src/config/error-handler.js`, `backend/src/modules/youtube/youtube.service.js`, `.env.example`, `.gitignore` y el log 013.

## Resultado

Criterio 1: cumplido. `docker compose -f docker-compose.prod.yml config` termina sin errores y muestra los dos servicios en la red `app`, el volumen `./data:/data`, el puerto `80:80` y `expose: 3000` del backend. Criterios 2 y 3: no comprobados en esta tarea; no levanté contenedores porque el encargo solo pedía validar la configuración. Criterio 4: pendiente del revisor; ni `data/` ni `.env` se copian en las imágenes.

Verificación local: `npm --prefix backend run lint` en verde; `npm --prefix frontend run lint` en verde; `npm --prefix frontend test` en verde (1 archivo, 1 test); `npm --prefix frontend run build` en verde (48 módulos). `npm --prefix backend test` falla 1 de 71 tests: `T002-datos iniciales de data/ existen y son JSON válido` espera `data/users.json` vacío y ya contiene un administrador; el fichero estaba modificado antes de empezar y no lo toqué. Es el aviso conocido, ajeno a este cambio.

## Problemas y pendientes

- El tester o el orquestador deben decidir qué hacer con el administrador real en `data/users.json`: el test T002 sigue fallando por ese dato previo.
- Queda levantar los contenedores y comprobar que Nginx sirve la SPA, que `/api` llega al backend y que `data/` persiste (criterios 2 y 3).
- No se actualizó el «Estado actual» de los módulos ni el estado de T013 en `plan.md`: corresponde al orquestador.
- No se incluyeron en el commit los cambios ajenos ya presentes en `.opencode/agents/orquestador.md`, `opencode.jsonc`, `data/challenges.json` y `data/users.json`.
- No toqué `.env`, `docker-compose.yml`, la CI ni ningún archivo de código de backend o frontend.
