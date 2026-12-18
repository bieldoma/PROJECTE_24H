# 002 — Configuración, repositorios JSON y datos iniciales

Tarea: T002. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Centralizar la configuración por entorno, el acceso a los JSON de `data/` y los repositorios que serán la única capa que toque disco.

## Requisitos

- `backend/src/config/env.js`: lee `PORT` (3000), `NODE_ENV` (`development`), `FRONTEND_URL` (`http://localhost:5173`), `JWT_SECRET`, `YOUTUBE_API_KEY` y `DATA_DIR` (por defecto `data/` de la raíz del repo, resuelto desde el módulo). `DATA_DIR` se lee en cada llamada para permitir tests.
- `backend/src/config/json-store.js`: `readJson(nombre, valorPorDefecto)` y `writeJson(nombre, datos)` usando `DATA_DIR`; crea la carpeta si falta; no escribe fuera de `DATA_DIR`.
- `backend/src/config/http-error.js`: clase `HttpError` con `status`, `code`, `message`.
- `backend/src/config/error-handler.js`: middleware que devuelve `{ error: { code, message } }`; errores no controlados responden 500 `INTERNAL_ERROR` sin filtrar detalles.
- `backend/src/config/validation.js`: helpers manuales (email válido, texto no vacío, fecha `YYYY-MM-DD` válida).
- Repositorios (funciones mínimas):
  - `auth.repo.js`: listar usuarios, buscar por email/id, crear.
  - `materials.repo.js`: leer lista de materiales.
  - `challenges.repo.js`: listar, buscar por id, crear, actualizar `lastSearchAt`.
  - `companies.repo.js`: listar, buscar por id, upsert (devuelve si era nueva).
  - `videos.repo.js`: listar por reto, buscar por `videoId`+`challengeId`, crear, actualizar visitas/likes/`fetchedAt`.
- `data/users.json`, `data/challenges.json`, `data/companies.json` y `data/videos.json` empiezan como `[]`. `data/materials.json` contiene la lista inicial de ejemplo `["aluminio", "plástico", "vidrio", "cartón", "madera", "metal"]`.
- `tests/helpers/temp-data.js`: crea una carpeta temporal, escribe JSON de prueba, fija `DATA_DIR` y limpia al terminar. Ningún test escribe en `data/` real.
- `backend/src/index.js` usa la configuración y el manejador común de errores.

## Criterios de aceptación

1. Los repositorios leen y escriben JSON en `DATA_DIR` temporal.
2. `tests/T002-json-store.test.js` pasa sin modificar `data/`.
3. Los archivos iniciales de `data/` existen y son JSON válido.
