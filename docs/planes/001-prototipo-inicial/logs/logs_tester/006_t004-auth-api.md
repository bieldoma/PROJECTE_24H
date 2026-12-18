# 006 — Tests del módulo backend auth

- Plan: 001-prototipo-inicial
- Tarea: T004
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo

Se creó `tests/T004-auth-api.test.js` con tests de backend (Vitest + supertest) para T004, con prefijo `T004-` en los nombres de los casos:

- Registro: `POST /api/auth/register` responde `201` con token JWT; `users.json` contiene un usuario con UUID, email, `createdAt` ISO y `passwordHash` bcrypt (`$2...`), nunca la contraseña en texto plano; el hash valida con `bcrypt.compareSync`.
- Segundo registro: `409 ADMIN_ALREADY_EXISTS` y `users.json` sigue con un solo usuario.
- Validación: email inválido → `400 VALIDATION_ERROR`; password de 7 caracteres → `400 VALIDATION_ERROR`; no escribe usuario.
- Login incorrecto (password errónea y email inexistente): `401 INVALID_CREDENTIALS`.
- Login correcto: `200` con token JWT válido con `userId` y `email`.
- `GET /api/auth/me` con Bearer válido: `200 { userId, email }` coincidente con `users.json`.
- `/me` sin token, token malformado, firmado con otro secreto y caducado: `401 UNAUTHORIZED`.
- JWT: `exp - iat` de 24 h (`86400` s), verificable con `JWT_SECRET` y no con otro secreto.
- `data/` real no se modifica (snapshot antes/después de registro, login y `/me`).

Se ejecutaron lint y tests en local de backend y frontend.

## Por qué

- Se usa `setupTempData()` de `tests/helpers/temp-data.js` para aislar `DATA_DIR`; ningún test escribe en `data/` real.
- `bcrypt` y `jsonwebtoken` se cargan con `createRequire` desde `backend/package.json` porque los tests viven en la raíz y `backend/vitest.config.js` solo aliasa `supertest`. No se modificó la configuración.
- `JWT_SECRET` se fija en `beforeAll` y se restaura en `afterAll` porque `getJwtSecret()` lo lee en cada llamada.
- No se tocó código de la aplicación ni archivos prohibidos (`.env`, `.opencode/agents/orquestador.md`, `opencode.jsonc`, `data/`).

## Archivos

- creado: `tests/T004-auth-api.test.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/006_t004-auth-api.md`
- leído: AGENTS.md, skill `github-24h`, `workflow.md`, `stack.md`, `convenciones.md`, `plan.md`, spec 004, `tests/helpers/temp-data.js`, `tests/T003-materials-api.test.js`, `tests/T002-json-store.test.js`, log del tester 005, `backend/src/index.js`, `backend/src/config/{env,validation,error-handler,http-error}.js`, `backend/src/modules/auth/{auth.route,auth.service,auth.middleware,auth.repo}.js`, `backend/vitest.config.js`, `backend/package.json`, `backend/eslint.config.js`

### Archivos de test ejecutados y comandos exactos

- `tests/T004-auth-api.test.js` — backend: `npm run lint` y `npm test` (cwd `backend`)
- `tests/T001-scaffold.test.js`, `tests/T002-json-store.test.js` y `tests/T003-materials-api.test.js` — backend (regresión): incluidos en `npm test` (cwd `backend`)
- `tests/T001-scaffold.spec.js` — frontend (regresión): `npm run lint` y `npm test` (cwd `frontend`)

## Resultado

Criterio de aceptación: **cumplido**. Todo en verde en local.

### Backend — `npm run lint` (cwd `backend`)

VERDE: `ESLint: No issues found`.

### Backend — `npm test` (cwd `backend`)

VERDE: `Test Files 4 passed (4)`, `Tests 28 passed (28)` (T004, T003, T002 y T001).

### Frontend — `npm run lint` (cwd `frontend`)

VERDE: `ESLint: No issues found`.

### Frontend — `npm test` (cwd `frontend`)

VERDE: `Test Files 1 passed (1)`, `Tests 1 passed (1)` (T001).

`git status --short` tras ejecutar los tests no muestra cambios en `data/`.

## Problemas y pendientes

- Sin fallos. Pendiente la revisión del revisor y la verificación del CI por el orquestador.
- No se consultó CI ni GitHub (fuera del encargo del tester). No se ejecutó Playwright (T004 es solo backend).
