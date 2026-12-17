# 004 — Revisión de T004 (módulo backend `auth`)

- Plan: 001-prototipo-inicial
- Tarea: T004
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se revisó

Los commits `8ef3bf7` (feat, implementador) y `fc687a1` (test, tester) de T004, confrontados con la spec `004_auth.md`, el plan 001, `convenciones.md`, `workflow.md`, la skill `CodigoBiel`, el documento del módulo `auth.md` y los logs del implementador (005) y del tester (006). Se leyó directamente el estado final de todos los archivos del cambio.

Nota de método: el shell está denegado para este rol, igual que en las revisiones 001, 002 y 003, así que no se ejecutaron `git show`, `git diff` ni `git status`. La revisión se hizo leyendo los archivos, equivalente para comprobar la spec. No se ejecutaron tests: compete al tester, que los registró en verde en su log 006. Tampoco se consultó CI, según el encargo.

## Comprobaciones

Requisitos de la spec 004 (todos presentes):

- `auth.service.js`: `registerAdmin(email, password)` valida con `validateCredentials` → `isValidEmail`/`isValidPassword` (mínimo 8), lanza `400 VALIDATION_ERROR`; comprueba `listUsers().length > 0` → `409 ADMIN_ALREADY_EXISTS` (impide un segundo admin); crea `{ userId: randomUUID(), email, passwordHash: bcrypt.hashSync(password, 10), createdAt: new Date().toISOString() }` ISO UTC y guarda vía `createUser()`; devuelve `signToken(user)`. Cumplido.
- `auth.service.js`: `login(email, password)` valida, busca con `findUserByEmail`, comprueba `bcrypt.compareSync` y lanza `401 INVALID_CREDENTIALS` con el mismo mensaje para email ausente y contraseña errónea; si coincide devuelve token. Cumplido.
- `signToken`: `jwt.sign({ userId, email }, getJwtSecret(), { expiresIn: '24h' })`. `getJwtSecret()` lee `process.env.JWT_SECRET` en cada llamada. Cumplido.
- `auth.middleware.js`: `requireAdmin` exige cabecera `Authorization: Bearer <token>` (comprobación de tipo y prefijo), hace `jwt.verify` en `try/catch`, adjunta el payload a `req.user` y responde `401 UNAUTHORIZED` si falta cabecera, el token es inválido o ha caducado. Cumplido.
- `auth.route.js`: `POST /auth/register` → `201 { token }`, `POST /auth/login` → `200 { token }`, `GET /auth/me` con `requireAdmin` → `200 { userId, email }`. Las rutas solo declaran el endpoint y delegan; el `try/catch` envía errores al manejador común con `next(error)`. Cumplido.
- `validation.js`: se añadió `isValidPassword` (≥ 8, `typeof string`) junto a `isValidEmail`, regla compartida por registro y login, con `MIN_PASSWORD_LENGTH = 8`. Cumplido.
- `index.js`: `app.use('/api', authRouter)` montado tras `express.json`/`cors` y antes del 404 y de `errorHandler`, sin cambiar el comportamiento previo. URL pública resultante `/api/auth/*`. Cumplido.
- Cadena de error completa verificada por lectura: `route` → `service` → `HttpError` → `next(error)` → `errorHandler` → JSON `{ error: { code, message } }` con el status; errores no controlados → `500 INTERNAL_ERROR` sin exponer trazas al cliente. Cumplido.
- Mensajes técnicos de error en inglés (`Invalid email or password`, `Administrator already exists`, `Invalid credentials`, `Missing authorization token`, `Invalid or expired token`). Cumplido y coherente con `convenciones.md`.

Criterios de aceptación: (1) primer registro `201`, segundo `409` — test `T004-segundo registro...` ✅; (2) validación `400`, login incorrecto `401`, login correcto `200` ✅; (3) `/me` con token válido `200`, sin token/malformado/otro secreto/caducado `401` ✅; (4) JWT `exp - iat === 86400` (24 h) y `passwordHash` con prefijo `$2` verificable con `bcrypt.compareSync` ✅; (5) `tests/T004-auth-api.test.js` pasa con `DATA_DIR` temporal según el log del tester (`Test Files 4 passed`, `Tests 28 passed`, incluye T001–T003 de regresión) ✅. Cumplidos.

Alcance: los archivos del cambio son exactamente los previstos en el plan para T004 (`auth.{service,middleware,route,repo}.js` — este último de T002 sin cambios —, `validation.js`, `index.js`, el test y los dos logs). No se añadieron capas, dependencias, opciones ni funcionalidad extra. Se reutilizaron `auth.repo.js`, `env.js`, `http-error.js`, `error-handler.js`, `json-store.js`, `isValidEmail` y `json-store` tal cual, sin cambiar firmas ni tocar la persistencia. Según los logs del implementador y del tester, no se tocaron `.env`, `.opencode/agents/orquestador.md` ni `opencode.jsonc` (estos dos últimos ya estaban modificados antes de la tarea y se excluyeron del commit). Por lectura directa se confirmó que `data/users.json` sigue en `[]` y que el test toma snapshot antes/después de `data/` real sin escribir en ella. Cumplido.

Convenciones y estándar: documentación y comentarios en español ✅, identificadores en inglés y camelCase ✅, sufijos `.route.js`/`.service.js`/`.middleware.js`/`.repo.js` ✅, rutas `/api/auth/*` ✅, archivo de test con prefijo `T004-` ✅, helper sin prefijo en `tests/helpers/` ✅, fechas ISO 8601 UTC ✅. Sin funciones flecha ni operadores ternarios en ningún archivo del cambio (verificado por búsqueda dirigida: única coincidencia `=>` ninguna, `catch (error)` es manejo de errores permitido) ✅. `const`/`let` correctos ✅. Encabezados de bloque en mayúsculas y comentarios explicativos en mayúsculas según `CodigoBiel` §6.1 y §6.2 ✅. Logs de implementador (005) y tester (006) presentes con el formato de `workflow.md` ✅.

## Resultado

**Veredicto: APROBADO CON NOTAS.**

La spec 004 está completa en los dos commits, no hay ampliación de alcance y no hay incumplimientos bloqueantes. Notas menores que no requieren corrección para que T005 arranque:

- `auth.service.js` línea 51: `login` reutiliza `validateCredentials`, por lo que una contraseña de menos de 8 caracteres devuelve `400 VALIDATION_ERROR` en vez de `401 INVALID_CREDENTIALS`. La spec pide «validar `{ email, password }`» en login, así que es defensible; conviene recordarlo para T008 si la vista de login ha de distinguir ambos códigos.
- `auth.middleware.js` línea 22 / `auth.route.js` línea 32: `/me` confía en que el payload del JWT traiga `userId` y `email`; un token firmado con el secreto correcto pero sin esas claim devolvería `200 {}` en lugar de `401`. El propio log del implementador lo documenta como limitación aceptada del prototipo (solo este módulo emite tokens y no hay borrado de admin). No bloquea T004; valorar en T007/T008 si se refuerza la validación de claims.
- Convención menor ya vista en T003: los `message` de error siguen en inglés (`convenciones.md`: mensajes técnicos de la API en inglés). Recordar para T008 que los errores **visibles al usuario** deben mostrarse en catalán en la capa de interfaz.
- `bcrypt.hashSync`/`compareSync` son síncronos; justificado en el log porque solo hay un registro único. Sin impacto para el prototipo.

## Problemas y pendientes

- No se pudo verificar con git la lista exacta de archivos versionados ni el historial de commits porque el shell está denegado al revisor; la comprobación de archivos prohibidos se apoya en los logs del implementador y del tester más la lectura del estado actual de `data/users.json` (`[]`).
- El workflow (`workflow.md` línea 76) exige que cada log va en el mismo commit que la acción que documenta; este encargo prohíbe hacer commit al revisor, así que el orquestador debe incorporar este log.
- Las comprobaciones cubrieron `DATA_DIR` temporal, no Docker ni el `data/` real, según los logs. Pendiente de confirmación por el orquestador: CI en verde tras el push de los dos commits de T004.
