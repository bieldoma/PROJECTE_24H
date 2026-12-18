# Stack

Versiones fijadas en la base. La versión exacta (parche) la fija `package-lock.json` al crear cada proyecto en el primer plan de cambio.

## Backend (`backend/`)

| Pieza | Elección |
| --- | --- |
| Runtime | Node.js 24 LTS |
| Framework | Express 5 |
| Paquetes | npm (incluido en Node 24) |
| Módulos | ESM (`"type": "module"`, `import`/`export`) |
| Lenguaje | JavaScript (sin TypeScript) |
| Capas | rutas → servicios → repositorios |
| Datos | JSON en `data/` (sin base de datos) |
| Validación | manual |
| Auth | JWT (`jsonwebtoken`) + `bcrypt` |
| CORS | `cors`, origen `FRONTEND_URL` |
| YouTube | `fetch` nativo de Node contra YouTube Data API v3 |
| Logs | `console` (info/warn/error), en inglés |
| Lint | ESLint 9 flat config + Prettier |
| Tests | Vitest + supertest |
| Puerto | 3000 (`PORT`) |

## Frontend (`frontend/`)

| Pieza | Elección |
| --- | --- |
| Framework | Vue 3 (última estable), Composition API + `<script setup>` |
| Build | Vite (última estable) |
| Estado | Pinia |
| Router | Vue Router 4 |
| Estilos | CSS propio |
| API | wrapper propio sobre `fetch` |
| Lint | ESLint 9 + Prettier |
| Tests | Vitest (+ `@vue/test-utils` si la spec lo pide) y Playwright MCP para E2E |
| Puerto dev | 5173 |

## Comandos

| Dónde | Comando | Qué hace |
| --- | --- | --- |
| raíz | `docker compose up` | Desarrollo: backend + frontend con recarga |
| raíz | `docker compose -f docker-compose.prod.yml up -d` | Producción: backend + Nginx con el frontend |
| backend | `npm install` | Instala dependencias |
| backend | `npm run dev` | API con recarga (`node --watch src/index.js`) |
| backend | `npm test` | Vitest (una pasada) |
| backend | `npm run lint` | ESLint |
| frontend | `npm install` | Instala dependencias |
| frontend | `npm run dev` | Vite en http://localhost:5173 |
| frontend | `npm run build` | Build de producción |
| frontend | `npm run test` | Vitest (una pasada) |
| frontend | `npm run lint` | ESLint |

## Entorno

- Desarrollo: Windows + Docker Desktop (Docker Compose v2). Node 24 instalado directamente (sin nvm) para usar npm en local si hace falta.
- Producción: Linux con Docker Engine + Docker Compose v2. La subida al servidor la hace el usuario.
- Imágenes: `backend/Dockerfile` con base `node:24-alpine`; `frontend/Dockerfile` compila con `node:24-alpine` y sirve con `nginx:alpine` (en producción, proxy de `/api` al backend).
- `data/` se monta como volumen en ambos compose.

## Variables de entorno

Documentadas en `.env.example` (raíz). El `.env` real está en `.gitignore` y nunca va a git; en Docker se pasa por entorno del compose.

| Variable | Dónde | Propósito |
| --- | --- | --- |
| `YOUTUBE_API_KEY` | backend | Clave de YouTube Data API v3 |
| `JWT_SECRET` | backend | Firma de los JWT |
| `PORT` | backend | Puerto del API (por defecto 3000) |
| `FRONTEND_URL` | backend | Origen permitido por CORS |
| `DATA_DIR` | backend | Carpeta de los JSON (por defecto `data/` en la raíz) |
| `NODE_ENV` | backend | `development` / `production` / `test` |
| `VITE_API_URL` | frontend | URL base de la API |
