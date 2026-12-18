# 005 — Tests del módulo backend materials

- Plan: 001-prototipo-inicial
- Tarea: T003
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo

Se creó `tests/T003-materials-api.test.js` con tests de backend (Vitest + supertest) para T003, con prefijo `T003-` en los nombres de los casos:

- `GET /api/materials` responde `200` con un array de strings leído de `materials.json` en `DATA_DIR` temporal.
- Reescribir `materials.json` en la carpeta temporal cambia la respuesta de la siguiente petición (sin caché).
- `POST /api/materials` responde `404` con el formato de error común (`NOT_FOUND`) en JSON: no hay endpoints de escritura.
- Un `materials.json` corrupto responde `500` con el formato de error común (`INTERNAL_ERROR`), es decir, el error delegado llega al manejador común.
- Comprobación de que las peticiones no modifican los archivos de `data/` real (snapshot antes/después).

Se ejecutaron lint y tests en local de backend y frontend.

## Por qué

- Se usa `setupTempData()` de `tests/helpers/temp-data.js` para aislar `DATA_DIR`; ningún test escribe en `data/` real.
- En el caso de JSON corrupto se silencia `console.error` con `vi.spyOn` para no ensuciar la salida, ya que el manejador común registra el error inesperado.
- Se usó `supertest` contra `createApp()`, igual que T001, sin abrir puerto.
- No se tocó código de la aplicación ni archivos prohibidos (`.env`, `.opencode/agents/orquestador.md`, `opencode.jsonc`, `data/`).

## Archivos

- creado: `tests/T003-materials-api.test.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/005_t003-materials-api.md`
- leído: AGENTS.md, skill `github-24h`, `workflow.md`, `stack.md`, `plan.md`, spec 003, log del implementador 004, log del tester 004, `tests/T001-scaffold.test.js`, `tests/T002-json-store.test.js`, `tests/helpers/temp-data.js`, `backend/src/index.js`, `backend/src/modules/materials/{materials.route,materials.service,materials.repo}.js`, `backend/src/config/{error-handler,json-store}.js`, `backend/vitest.config.js`, `backend/package.json`

### Archivos de test ejecutados y comandos exactos

- `tests/T003-materials-api.test.js` — backend: `npm run lint` y `npm test` (cwd `backend`)
- `tests/T001-scaffold.test.js` y `tests/T002-json-store.test.js` — backend (regresión): incluidos en `npm test` (cwd `backend`)
- `tests/T001-scaffold.spec.js` — frontend (regresión): `npm run lint` y `npm test` (cwd `frontend`)

## Resultado

Criterio de aceptación: **cumplido**. Todo en verde en local.

### Backend — `npm run lint` (cwd `backend`)

VERDE: `ESLint: No issues found`.

### Backend — `npm test` (cwd `backend`)

VERDE: `Test Files 3 passed (3)`, `Tests 16 passed (16)` (T003, T002 y T001).

### Frontend — `npm run lint` (cwd `frontend`)

VERDE: `ESLint: No issues found`.

### Frontend — `npm test` (cwd `frontend`)

VERDE: `Test Files 1 passed (1)`, `Tests 1 passed (1)` (T001).

`git status --short` tras ejecutar los tests no muestra cambios en `data/`.

## Problemas y pendientes

- Sin fallos. Pendiente la revisión del revisor y la verificación del CI por el orquestador.
- No se consultó CI ni GitHub (fuera del encargo del tester). No se ejecutó Playwright (T003 es solo backend).
