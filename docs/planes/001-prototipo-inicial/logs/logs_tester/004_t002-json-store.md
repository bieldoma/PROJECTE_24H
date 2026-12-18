# 004 — Tests de configuración, repositorios JSON y datos iniciales

- Plan: 001-prototipo-inicial
- Tarea: T002
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo

Se creó `tests/T002-json-store.test.js` con tests de backend (Vitest) para T002, con prefijo `T002-` en los nombres de los casos:

- `json-store`: `writeJson`/`readJson` sobre `DATA_DIR` temporal, valor por defecto si falta el archivo, creación de carpeta anidada ausente y rechazo de nombres con `..` para no escribir fuera de `DATA_DIR`.
- `env`: valores por defecto de `PORT`, `NODE_ENV`, `FRONTEND_URL`, `JWT_SECRET`, `YOUTUBE_API_KEY` y `DATA_DIR`; `getDataDir` se lee en cada llamada.
- Repositorios: `auth.repo` (listar, buscar por email/id, crear), `materials.repo` (listar), `challenges.repo` (listar, buscar, crear, `updateLastSearchAt`), `companies.repo` (listar, buscar, upsert con `isNew`), `videos.repo` (listar por reto, buscar por `videoId`+`challengeId`, crear, actualizar visitas/likes/`fetchedAt`), todo contra `DATA_DIR` temporal con `tests/helpers/temp-data.js`.
- Comprobación de que los repos no modifican los archivos de `data/` real (snapshot antes/después).
- `data/` inicial: los cinco archivos existen, son JSON válido, cuatro son `[]` y `materials.json` contiene `["aluminio","plástico","vidrio","cartón","madera","metal"]`.

Se ejecutaron lint y tests en local de backend y frontend.

## Por qué

- Se usa `setupTempData()` de `tests/helpers/temp-data.js` para aislar `DATA_DIR`; ningún test escribe en `data/` real.
- Las aserciones comprueban tanto el retorno de las funciones como el contenido escrito en disco dentro de la carpeta temporal.
- No se tocó código de la aplicación ni archivos prohibidos (`.env`, `.opencode/agents/orquestador.md`, `opencode.jsonc`).

## Archivos

- creado: `tests/T002-json-store.test.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/004_t002-json-store.md`
- leído: AGENTS.md, skill `github-24h`, `workflow.md`, `stack.md`, `plan.md`, spec 002, `tests/T001-scaffold.test.js`, `tests/helpers/temp-data.js`, `backend/src/config/{env,json-store,http-error,error-handler,validation}.js`, `backend/src/modules/{auth/auth.repo,materials/materials.repo,challenges/challenges.repo,companies/companies.repo,youtube/videos.repo}.js`, `backend/src/index.js`, `backend/vitest.config.js`, `backend/package.json`, `backend/eslint.config.js`, `data/*.json`, log del implementador 003

### Archivos de test ejecutados y comandos exactos

- `tests/T002-json-store.test.js` — backend: `npm run lint` y `npm test` (cwd `backend`)
- `tests/T001-scaffold.test.js` — backend (regresión): incluido en `npm test` (cwd `backend`)
- `tests/T001-scaffold.spec.js` — frontend (regresión): `npm run lint` y `npm run test` (cwd `frontend`)

## Resultado

Criterio de aceptación: **cumplido**. Todo en verde en local.

### Backend — `npm run lint` (cwd `backend`)

VERDE: `ESLint: No issues found`.

### Backend — `npm test` (cwd `backend`)

VERDE: `Test Files 2 passed (2)`, `Tests 11 passed (11)` (T002 y T001).

### Frontend — `npm run lint` (cwd `frontend`)

VERDE: `ESLint: No issues found`.

### Frontend — `npm run test` (cwd `frontend`)

VERDE: `Test Files 1 passed (1)`, `Tests 1 passed (1)` (T001).

`git status --short` tras ejecutar los tests no muestra cambios en `data/`.

## Problemas y pendientes

- Sin fallos. Pendiente la revisión del revisor y la verificación del CI por el orquestador.
- No se consultó CI ni GitHub (fuera del encargo del tester). No se ejecutó Playwright (T002 es solo backend).
