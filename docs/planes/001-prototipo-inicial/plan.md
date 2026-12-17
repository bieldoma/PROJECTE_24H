# Plan 001 — Prototipo inicial (sprint 1)

estado: en curso

## Alcance

Implementar solo el MVP de [proyecto.md](../../informacion_proyecto/proyecto.md):

1. Registro inicial del admin único y login con JWT.
2. Materiales desde `data/materials.json`.
3. Retos: crear, listar con filtro por hashtag, consultar, buscar en YouTube y ranking.
4. Empresas: listar/buscar por nombre y consultar por id.
5. Cliente YouTube Data API v3 con los límites y errores de `modulos/youtube.md`.
6. Frontend Vue 3 + Pinia + Vue Router 4 con textos y errores visibles en catalán.
7. Docker de desarrollo y producción, `.env.example`, `.gitignore` y datos iniciales en `data/`.

Queda fuera de alcance todo lo listado en "Fuera de alcance" de `proyecto.md`: búsqueda automática, dashboard, detalle de reto/empresa, guardar ganador, otras redes, BD, edición, borrado, multi-admin, paginación y rate limiting.

Planes anteriores afectados:

- Plan 000 base (`plan/000-base`, PR #1) ya fusionado en `dev`; no se modifica.
- Arquitectura base: [docs/plan.md](../../plan.md). Requisitos: [proyecto.md](../../informacion_proyecto/proyecto.md), [arquitectura.md](../../informacion_proyecto/arquitectura.md), [stack.md](../../informacion_proyecto/stack.md), [convenciones.md](../../informacion_proyecto/convenciones.md) y [modulos/](../../informacion_proyecto/modulos/).

## Archivos a crear o modificar

Raíz:
- `.github/workflows/ci.yml`, `.gitignore`, `.env.example`, `docker-compose.yml`, `docker-compose.prod.yml`
- `data/users.json`, `data/materials.json`, `data/challenges.json`, `data/companies.json`, `data/videos.json`

Backend:
- `backend/package.json`, `backend/package-lock.json`, `backend/eslint.config.js`, `backend/.prettierrc`, `backend/vitest.config.js`, `backend/Dockerfile`
- `backend/src/index.js`
- `backend/src/config/env.js`, `backend/src/config/json-store.js`, `backend/src/config/http-error.js`, `backend/src/config/error-handler.js`, `backend/src/config/validation.js`
- `backend/src/modules/auth/{auth.repo.js,auth.service.js,auth.middleware.js,auth.route.js}`
- `backend/src/modules/materials/{materials.repo.js,materials.service.js,materials.route.js}`
- `backend/src/modules/companies/{companies.repo.js,companies.service.js,companies.route.js}`
- `backend/src/modules/youtube/{youtube.client.js,youtube.service.js,videos.repo.js}`
- `backend/src/modules/challenges/{challenges.repo.js,challenges.service.js,challenges.route.js}`

Frontend:
- `frontend/package.json`, `frontend/package-lock.json`, `frontend/vite.config.js`, `frontend/vitest.config.js`, `frontend/eslint.config.js`, `frontend/.prettierrc`, `frontend/index.html`, `frontend/Dockerfile`, `frontend/nginx.conf`
- `frontend/src/main.js`, `frontend/src/App.vue`, `frontend/src/assets/main.css`
- `frontend/src/services/api.js`, `frontend/src/router/index.js`
- `frontend/src/stores/{auth.store.js,challenges.store.js,companies.store.js}`
- `frontend/src/views/{login-view.vue,challenge-list-view.vue,challenge-create-view.vue,challenge-ranking-view.vue,company-list-view.vue}`
- `frontend/src/components/{app-header.vue,challenge-card.vue,company-card.vue}`

Tests:
- `tests/T001-scaffold.test.js`, `tests/T001-scaffold.spec.js`
- `tests/T002-json-store.test.js`, `tests/T003-materials-api.test.js`, `tests/T004-auth-api.test.js`, `tests/T005-companies-api.test.js`, `tests/T006-youtube-service.test.js`, `tests/T007-challenges-api.test.js`
- `tests/T008-auth-view.spec.js`, `tests/T009-challenge-list-view.spec.js`, `tests/T010-challenge-create-view.spec.js`, `tests/T011-challenge-ranking-view.spec.js`, `tests/T012-company-list-view.spec.js`
- `tests/INT-001-flujo-principal.spec.js`
- `tests/helpers/temp-data.js`, `tests/helpers/youtube-mock.js`

Documentación al cierre:
- `docs/informacion_proyecto/memoria.md`
- `docs/informacion_proyecto/modulos/{auth,materials,challenges,companies,youtube,frontend}.md` (Estado actual)
- `docs/planes/001-prototipo-inicial/plan.md` (estado)
- `docs/planes/001-prototipo-inicial/logs/logs_<rol>/NNN_nombre.md` y diagnósticos en `fallos/`

## Tests

| Archivo | Tipo | Verifica |
| --- | --- | --- |
| `tests/T001-scaffold.test.js` | backend | App Express responde 404 con formato de error común. |
| `tests/T001-scaffold.spec.js` | frontend | `App.vue` monta con Vue Test Utils. |
| `tests/T002-json-store.test.js` | backend | JSON store y repos leen/escriben en `DATA_DIR` temporal. |
| `tests/T003-materials-api.test.js` | backend | `GET /api/materials` devuelve el array de materiales. |
| `tests/T004-auth-api.test.js` | backend | Registro único, login, JWT 24h, `/me`, bcrypt y errores 400/401/409. |
| `tests/T005-companies-api.test.js` | backend | Listado, filtro `q`, orden, detalle y 404. |
| `tests/T006-youtube-service.test.js` | backend | API v3 mockeada: 50 resultados, filtro por `createdAt`, sin duplicados, `isShort` ≤60 s, 502 y 500. |
| `tests/T007-challenges-api.test.js` | backend | Crear, listar/filtrar/detalle, búsqueda con YouTube mockeado y ranking. |
| `tests/T008-auth-view.spec.js` | frontend | Store auth, persistencia y vista login/registro con textos catalanes. |
| `tests/T009-challenge-list-view.spec.js` | frontend | Listado, filtro y botón crear solo admin. |
| `tests/T010-challenge-create-view.spec.js` | frontend | Formulario con materiales, envío y redirección. |
| `tests/T011-challenge-ranking-view.spec.js` | frontend | Ranking, botón Cercar solo admin y refresco. |
| `tests/T012-company-list-view.spec.js` | frontend | Búsqueda y listado de empresas. |
| `tests/INT-001-flujo-principal.spec.js` | cliente (Playwright MCP) | Registro/login, crear reto, listar/filtrar, ranking vacío y empresas; sin YouTube real. |

T013 no lleva test automatizado: se valida con `docker compose config` y arranque con Docker MCP.

## Tareas

En las tareas de código el orquestador encarga implementador (código y commit), tester (tests y commit) y revisor. La columna Subagente indica el responsable principal.

| ID | Descripción | Subagente | Spec | Criterio de aceptación | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | Andamiaje backend/frontend, ESLint 9 + Prettier, Vitest, compose dev, `.env.example`, `.gitignore` y CI. | implementador (tester + revisor) | [001](specs/001_andamiaje-ci-compose-dev.md) | Lint y tests en verde; CI verde; `docker compose up` levanta backend 3000 y frontend 5173 con recarga. | hecha |
| T002 | Configuración por entorno, JSON store, repositorios y datos iniciales. | implementador (tester + revisor) | [002](specs/002_config-repos-json.md) | Los repos leen/escriben JSON en `DATA_DIR`; tests usan carpeta temporal; `data/` inicial creado. | pendiente |
| T003 | Módulo backend `materials`. | implementador (tester + revisor) | [003](specs/003_materials.md) | `GET /api/materials` público devuelve la lista de `materials.json`. | pendiente |
| T004 | Módulo backend `auth`. | implementador (tester + revisor) | [004](specs/004_auth.md) | Registro único, login JWT 24h, `/me`, middleware admin y errores 400/401/409. | pendiente |
| T005 | Módulo backend `companies`. | implementador (tester + revisor) | [005](specs/005_companies.md) | Listado con `q`, orden por nombre, detalle por id y 404. | pendiente |
| T006 | Módulo backend `youtube`. | implementador (tester + revisor) | [006](specs/006_youtube.md) | Búsqueda mockeable con límites de YouTube, `isShort`, sin duplicados, `lastSearchAt`, 502 y 500. | pendiente |
| T007 | Módulo backend `challenges`. | implementador (tester + revisor) | [007](specs/007_challenges.md) | Crear/listar/detalle/búsqueda/ranking con validaciones, JWT admin y ranking agregado. | pendiente |
| T008 | Frontend base, `api.js`, router, store auth y login/registro. | implementador (tester + revisor) | [008](specs/008_frontend-base-auth.md) | Rutas y guard admin; login/registro funcionan; textos y errores en catalán. | pendiente |
| T009 | Vista listado de retos con filtro. | implementador (tester + revisor) | [009](specs/009_frontend-listado-retos.md) | Lista, filtro por hashtag, enlace a ranking y botón Crear repte solo admin. | pendiente |
| T010 | Vista crear reto. | implementador (tester + revisor) | [010](specs/010_frontend-crear-reto.md) | Formulario con material desde API, validación visible y redirección al ranking. | pendiente |
| T011 | Vista ranking de reto y botón Cercar. | implementador (tester + revisor) | [011](specs/011_frontend-ranking.md) | Ranking visible; admin busca en YouTube y refresca ranking; errores catalanes. | pendiente |
| T012 | Vista empresas. | implementador (tester + revisor) | [012](specs/012_frontend-empresas.md) | Búsqueda por nombre y listado de empresas con textos catalanes. | pendiente |
| T013 | Docker de producción con Nginx. | implementador (revisor) | [013](specs/013_docker-produccion.md) | `docker-compose.prod.yml` válido; Nginx sirve SPA y proxy `/api`; `data/` como volumen. | pendiente |
| T014 | Tests E2E de integración con Playwright MCP. | tester (revisor) | [014](specs/014_e2e-flujo-principal.md) | Flujo principal verde contra 5173/3000 con datos temporales y sin YouTube real. | pendiente |

## Modelos por rol

| Rol | Tipo | Modelo |
| --- | --- | --- |
| refinador | primary | `opencode-go/deepseek-v4.1-flash#high` |
| bootstrap | primary | `opencode-go/claude-haiku-5-5#medium` |
| orquestador | primary | `opencode-go/deepseek-v4.1-flash#max` |
| implementador | subagent | `opencode-go/hy4-flash#high` |
| tester | subagent | `opencode-go/deepseek-v4.1-flash#high` |
| revisor | subagent | `opencode-go/hy4-flash#high` |
| analista | subagent | `opencode-go/claude-haiku-5-5#high` |
| localizador | subagent | `opencode-go/hy4-flash#high` |

## Límite de intentos

Máximo 3 intentos por tarea (intento N de 3). Al tercer fallo la tarea queda bloqueada y el orquestador se detiene y avisa. Los fallos de nivel 2 pasan por analista y localizadores según `workflow.md`.

## Entorno de pruebas

- Docker MCP se usa para levantar/parar los contenedores de desarrollo.
- Backend: Node 24 en local o Docker, con `DATA_DIR` a una carpeta temporal; nunca contra `data/` real.
- YouTube: `fetch` inyectable y mockeado; nunca llamadas reales a YouTube en tests.
- Frontend: Vitest + Vue Test Utils con jsdom; E2E con Playwright MCP contra `http://localhost:5173` y backend en 3000.
