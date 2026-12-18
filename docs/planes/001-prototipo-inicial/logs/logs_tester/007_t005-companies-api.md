# 007 — Tests del módulo backend companies

- Plan: 001-prototipo-inicial
- Tarea: T005
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se creó `tests/T005-companies-api.test.js` con tests de backend (Vitest + supertest) para T005, con prefijo `T005-` en los nombres de los casos:

- `GET /api/companies` sin `q`: `200` con todas las empresas ordenadas por `name` ascendente.
- `GET /api/companies?q=`: filtro por coincidencia parcial en `name`, case-insensitive (`RECICLAT`, `cobre`, `IcLaT`), y lista vacía si no hay coincidencias.
- `GET /api/companies?q=`: el resultado filtrado también sale ordenado por `name` ascendente.
- `GET /api/companies/:companyId`: `200` con detalle y los 8 campos de empresa (`companyId`, `youtubeChannelId`, `name`, `handle`, `thumbnailUrl`, `description`, `createdAt`, `updatedAt`).
- `GET /api/companies/:companyId` inexistente: `404 NOT_FOUND` con `{ error: { code: 'NOT_FOUND', message: 'Company not found' } }`.
- `data/` real no se modifica (snapshot antes/después de listado, filtro, detalle y 404).

Se ejecutaron lint y tests en local de backend y frontend.

## Por qué

- Se usa `setupTempData()` de `tests/helpers/temp-data.js` para aislar `DATA_DIR`; ningún test escribe en `data/` real.
- Los callbacks de `describe`/`it` y auxiliares usan `function`, según CodigoBiel.
- No se tocó código de la aplicación ni archivos prohibidos (`.env`, `.opencode/agents/orquestador.md`, `opencode.jsonc`, `data/`).

## Archivos

- creado: `tests/T005-companies-api.test.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/007_t005-companies-api.md`
- leído: AGENTS.md, skill `github-24h`, `workflow.md`, `plan.md`, spec 005, `tests/helpers/temp-data.js`, `tests/T003-materials-api.test.js`, `tests/T004-auth-api.test.js`, log del tester 006, `backend/src/index.js`, `backend/src/modules/companies/{companies.route,companies.service,companies.repo}.js`, `data/companies.json`

### Archivos de test ejecutados y comandos exactos

- `tests/T005-companies-api.test.js` — backend: `npm --prefix backend run lint` y `npm --prefix backend test`
- `tests/T001-scaffold.test.js`, `tests/T002-json-store.test.js`, `tests/T003-materials-api.test.js` y `tests/T004-auth-api.test.js` — backend (regresión): incluidos en `npm --prefix backend test`
- `tests/T001-scaffold.spec.js` — frontend (regresión): `npm --prefix frontend run lint` y `npm --prefix frontend test`

## Resultado

Criterio de aceptación: **cumplido**. Todo en verde en local.

### Backend — `npm --prefix backend run lint`

VERDE: `ESLint: No issues found`.

### Backend — `npm --prefix backend test`

VERDE: `Test Files 5 passed (5)`, `Tests 35 passed (35)` (T005, T004, T003, T002 y T001).

### Frontend — `npm --prefix frontend run lint`

VERDE: `ESLint: No issues found`.

### Frontend — `npm --prefix frontend test`

VERDE: `Test Files 1 passed (1)`, `Tests 1 passed (1)` (T001).

`git status --short` tras ejecutar los tests no muestra cambios en `data/`.

## Problemas y pendientes

- Sin fallos. Pendiente la revisión del revisor y la verificación del CI por el orquestador.
- No se consultó CI ni GitHub (fuera del encargo del tester). No se ejecutó Playwright (T005 es solo backend).
