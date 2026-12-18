# Arquitectura

## Repositorio

Un solo repositorio con dos proyectos Node (backend y frontend) y la persistencia JSON fuera de `backend/`:

```
.
├── backend/                  # API Express
│   ├── src/
│   │   ├── modules/          # auth/, materials/, challenges/, companies/, youtube/, dashboard/
│   │   │   └── <modulo>/     # *.route.js, *.service.js, *.repo.js
│   │   ├── config/           # lectura de variables de entorno
│   │   └── index.js          # arranque de Express
│   ├── package.json
│   └── Dockerfile
├── frontend/                 # SPA Vue 3 + Pinia
│   ├── src/
│   │   ├── components/
│   │   ├── views/
│   │   ├── stores/           # *.store.js
│   │   ├── services/         # api.js (wrapper fetch)
│   │   └── router/
│   ├── public/
│   ├── package.json
│   └── Dockerfile
├── data/                     # persistencia JSON: users, materials, challenges, companies, videos
├── tests/                    # TXXX-*.test.js, TXXX-*.spec.js, INT-*.spec.js, helpers/
├── docs/
├── docker-compose.yml        # desarrollo
├── docker-compose.prod.yml   # producción (Nginx)
├── .env.example
└── AGENTS.md
```

`data/` es la única fuente de datos. `tests/` agrupa los tests de backend y de cliente; `tests/helpers/` no lleva prefijo.

## Capas backend

- `src/index.js`: Express con JSON (límite 1 MB), CORS por `FRONTEND_URL`, rutas bajo `/api` y manejador común de errores.
- `src/config/`: variables de entorno (`YOUTUBE_API_KEY`, `JWT_SECRET`, `PORT`, `FRONTEND_URL`, `DATA_DIR`, `NODE_ENV`).
- `src/modules/<modulo>/`:
  - `*.route.js`: valida la entrada, llama al servicio y responde. Sin lógica de negocio.
  - `*.service.js`: reglas de negocio.
  - `*.repo.js`: única capa que lee y escribe los JSON de `data/`.
- Validación manual (funciones pequeñas por endpoint). Sin librería de validación.
- Errores: `{ "error": { "code": "NOT_FOUND", "message": "..." } }` con el código HTTP adecuado.

## Capas frontend

- `src/services/api.js`: wrapper de `fetch` con `VITE_API_URL`, `Authorization: Bearer` y manejo común de errores.
- `src/stores/`: Pinia (`auth`, `challenges`, `companies`).
- `src/views/`: login/registro, listado de retos, crear reto, ranking de un reto, detalle de reto con vídeos, empresas, detalle de empresa, dashboard admin.
- `src/components/`: piezas reutilizables.
- `src/router/`: Vue Router 4; consulta pública y rutas de admin protegidas.
- Textos de interfaz y errores visibles en catalán.

## Módulos

| Módulo | Dónde | Responsabilidad | Documento |
| --- | --- | --- | --- |
| auth | `backend/src/modules/auth/` y `frontend/src/views/login` | Registro inicial del admin, login, JWT | [auth](modulos/auth.md) |
| materials | `backend/src/modules/materials/` | Lista de materiales desde JSON | [materials](modulos/materials.md) |
| challenges | `backend/src/modules/challenges/` | Retos, búsqueda y ranking | [challenges](modulos/challenges.md) |
| companies | `backend/src/modules/companies/` | Consulta de empresas (canales) | [companies](modulos/companies.md) |
| youtube | `backend/src/modules/youtube/` | Cliente de YouTube Data API v3 | [youtube](modulos/youtube.md) |
| dashboard | `backend/src/modules/dashboard/` y `frontend/src/views/dashboard-view.vue` | Panel admin con contadores y listas | [dashboard](modulos/dashboard.md) |
| frontend | `frontend/` | Interfaz web (pública y admin) | [frontend](modulos/frontend.md) |

## API (resumen)

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/materials`
- `POST /api/challenges`, `GET /api/challenges?hashtag=`, `GET /api/challenges/:challengeId`, `POST /api/challenges/:challengeId/search`, `GET /api/challenges/:challengeId/ranking`, `GET /api/challenges/:challengeId/videos`
- `GET /api/companies?q=`, `GET /api/companies/:companyId`, `GET /api/companies/:companyId/detail`
- `GET /api/dashboard` (solo admin)

Contrato detallado en cada documento de módulo. Sin paginación; respuestas directas; fechas ISO 8601 UTC.

## Datos

| Fichero | Contenido |
| --- | --- |
| `data/users.json` | `{ userId, email, passwordHash, createdAt }` |
| `data/materials.json` | Lista de strings |
| `data/challenges.json` | `{ challengeId, hashtag, endDate, material, createdBy, createdAt, lastSearchAt, winner }` (`winner` es `null` o `{ companyId, name, handle, thumbnailUrl, totalViews, totalLikes, videoCount, savedAt }`) |
| `data/companies.json` | `{ companyId, youtubeChannelId, name, handle, thumbnailUrl, description, createdAt, updatedAt }` |
| `data/videos.json` | `{ videoId, challengeId, companyId, title, url, thumbnailUrl, isShort, publishedAt, views, likes, fetchedAt }` |

`companyId` es el `youtubeChannelId` (empresa global). El ranking se calcula al vuelo sumando los vídeos del reto.

## Entorno

Desarrollo con `docker compose up` (backend + frontend con recarga). Producción con `docker compose -f docker-compose.prod.yml up -d` (Nginx sirve el frontend y hace proxy de `/api` al backend, volumen para `data/`). Detalle en `stack.md`.
