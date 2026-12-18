# 005 — Módulo backend auth

- Plan: 001-prototipo-inicial
- Tarea: T004
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo

Se añadió `auth.service.js` con `registerAdmin`, `login` y la firma del JWT: valida credenciales con los helpers existentes, impide un segundo admin comprobando `listUsers()`, guarda `userId` UUID, `email`, `passwordHash` bcrypt y `createdAt` ISO UTC mediante `createUser()`, y firma `{ userId, email }` con `JWT_SECRET` y caducidad `24h`. Se añadió `auth.middleware.js` con `requireAdmin`, que exige `Authorization: Bearer <token>`, verifica el JWT con `jwt.verify`, adjunta el payload a `req.user` y responde `401 UNAUTHORIZED` si la cabecera falta, el token es inválido o ha caducado. Se añadió `auth.route.js` con `POST /auth/register`, `POST /auth/login` y `GET /auth/me`, que delegan en el servicio y pasan errores al manejador común con `next(error)`. Se amplió `config/validation.js` con `isValidPassword` (mínimo 8 caracteres), regla compartida por registro y login. Se montó `authRouter` en `backend/src/index.js` bajo `/api`, antes del 404 y del manejador de errores.

## Por qué

- Se usan `auth.repo.js`, `env.js`, `http-error.js`, `error-handler.js`, `isValidEmail` y `json-store.js` tal cual de T002: no hubo que cambiar ninguna firma ni tocar la persistencia, que ya resuelve `DATA_DIR` en cada llamada.
- `isValidPassword` vive en `config/validation.js` junto a `isValidEmail` porque registro y login comparten la misma regla; duplicarla en dos servicios rompería la centralización de validaciones.
- Se usa bcrypt en modo síncrono (`hashSync`/`compareSync`): con un único admin el registro ocurre una vez y mantiene las rutas tan simples como `materials.route.js`, con `try/catch` y `next(error)`.
- El middleware adjunta directamente el payload verificado en vez de releer `users.json`: el JWT ya contiene `userId` y `email`, que es exactamente lo que devuelve `/me`.
- Los mensajes de error son técnicos y están en inglés, como pide la spec; el error de login no distingue entre email desconocido y contraseña incorrecta para no revelar qué falló.
- No se creó `tests/T004-auth-api.test.js`: lo asigna la spec al tester y el encargo lo prohíbe para este rol.
- No se tocaron `.env`, `.opencode/agents/orquestador.md` ni `opencode.jsonc`; estos dos últimos ya estaban modificados antes de esta tarea y se excluyeron del commit. Tampoco se consultó el CI ni se usó `gh`, según el encargo.

## Archivos

- creado: `backend/src/modules/auth/auth.service.js`
- creado: `backend/src/modules/auth/auth.middleware.js`
- creado: `backend/src/modules/auth/auth.route.js`
- modificado: `backend/src/config/validation.js`
- modificado: `backend/src/index.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/005_auth.md`
- leído: spec 004, plan 001, `workflow.md`, `AGENTS.md`, `convenciones.md`, documento del módulo `auth`, `auth.repo.js`, `validation.js`, `env.js`, `http-error.js`, `error-handler.js`, `json-store.js`, `backend/src/index.js`, `materials.route.js`, `materials.service.js`, `backend/package.json`, `backend/eslint.config.js`, `backend/vitest.config.js`, `tests/T002-json-store.test.js`, `tests/T003-materials-api.test.js` y el log 004 del implementador

## Resultado

Criterios de aceptación de la spec: cumplidos en lo que compete a este agente.

1. Primer registro `201 { token }`; segundo registro `409 ADMIN_ALREADY_EXISTS` sin crear un segundo usuario.
2. Registro y login con datos inválidos `400 VALIDATION_ERROR`; login con contraseña incorrecta o email desconocido `401 INVALID_CREDENTIALS`; login correcto `200 { token }`.
3. `/me` con token válido `200 { userId, email }`; sin cabecera, con token inválido y con token caducado `401 UNAUTHORIZED`.
4. El JWT decodificado contiene `userId` y `email` y `exp - iat === 86400` (24 h); `users.json` guarda un UUID, el hash bcrypt de la contraseña y `createdAt` en ISO UTC.
5. `tests/T004-auth-api.test.js` aún no existe en la rama: lo creará el tester, por lo que no se pudo ejecutar. En su lugar se hizo una autocomprobación con `supertest` desde `backend/.tmp-t004-check.mjs`, eliminado en el mismo comando, con `DATA_DIR` en una carpeta temporal del sistema y `JWT_SECRET` local: verificó los cinco puntos anteriores y que `data/` real no se tocó. Resultado: `T004 autocomprobacion: OK`.

Comandos ejecutados:

- `npm --prefix backend run lint` → sin avisos ni errores (exit 0).
- `npm --prefix backend test` → `Test Files 3 passed (3)`, `Tests 16 passed (16)` (T001, T002 y T003).
- `npm --prefix frontend run lint` → sin avisos ni errores (exit 0).
- `npm --prefix frontend test` → `Test Files 1 passed (1)`, `Tests 1 passed (1)` (T001).
- `node .tmp-t004-check.mjs` (temporal, eliminado) → `T004 autocomprobacion: OK`.
- `git status --short` → solo los archivos de esta tarea más las dos modificaciones preexistentes prohibidas, que no se incluyen en el commit.

Convenciones: identificadores en inglés, comentarios en español en mayúsculas, sin funciones flecha ni operadores ternarios en el código nuevo.

## Problemas y pendientes

- Pendiente: el tester debe crear `tests/T004-auth-api.test.js` contra los tres endpoints, el revisor comprobar el commit y el orquestador verificar el CI tras el push.
- No se comprobó el módulo en Docker ni con el `data/` real; las comprobaciones usaron `DATA_DIR` temporal.
- El middleware confía en que el payload del JWT contiene `userId` y `email`; eso se cumple para los tokens que emite este módulo y no se valida contra un usuario borrado, porque el prototipo no prevé borrado de administradores.
