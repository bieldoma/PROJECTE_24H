# 004 — Revisión de dashboard (T004)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T004
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Revisé la implementación de T004 contra `specs/004_dashboard.md`, el `plan.md` del plan 002, `workflow.md`, `convenciones.md` y la skill `CodigoBiel` (incluida su referencia y `@ponytail`). Leí los logs del implementador (`006_dashboard.md`) y del tester (`005_dashboard.md`).

El shell está denegado en esta sesión, así que no pude ejecutar `git status`/`git show` sobre los commits `bccece3` (feat) y `43d9b32` (test). Revisé directamente los archivos del árbol de trabajo, que son el resultado de esos commits: `dashboard.route.js`, `dashboard.service.js`, `index.js`, `challenges.service.js`, `challenges.repo.js`, `companies.repo.js`, `auth.middleware.js`, `error-handler.js`, `json-store.js` y `tests/T004-dashboard.test.js`.

## Por qué

Verifiqué cada requisito de la spec y las suposiciones en las que se apoya el servicio:

- `getChallenges()` ordena por `createdAt` desc y pasa cada reto por `saveWinnerIfFinished` (T002), de modo que las listas del dashboard conservan el orden y la forma de `getChallengeById` con `winner`.
- `listChallenges()` y `listCompanies()` leen el JSON fresco en cada llamada (`readJson` → `JSON.parse`), así que la mutación `challenge.winner = null` de T002 no se persiste unintendedamente.
- `requireAdmin` es el middleware existente y devuelve `401 UNAUTHORIZED` vía `HttpError`; `errorHandler` da la forma `{ error: { code, message } }` que espera el test.

## Archivos

- leído: `backend/src/modules/dashboard/dashboard.route.js`, `backend/src/modules/dashboard/dashboard.service.js`, `backend/src/index.js`, `backend/src/modules/challenges/challenges.service.js`, `backend/src/modules/challenges/challenges.repo.js`, `backend/src/modules/companies/companies.repo.js`, `backend/src/modules/auth/auth.middleware.js`, `backend/src/config/error-handler.js`, `backend/src/config/json-store.js`
- leído: `tests/T004-dashboard.test.js`
- leído: `docs/planes/002-detalles-ganador-dashboard/plan.md`, `docs/planes/002-detalles-ganador-dashboard/specs/004_dashboard.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/convenciones.md`, logs `logs_implementador/006_dashboard.md` y `logs_tester/005_dashboard.md`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_revisor/004_dashboard.md`

## Resultado

**Veredicto: APROBADO.** Cumplimiento de la spec:

1. Módulo `dashboard/` con `dashboard.route.js` y `dashboard.service.js`, router montado en `/api` en `index.js` antes del middleware 404. ✅
2. `GET /api/dashboard` protegido con `requireAdmin`; sin token o token inválido/otro secreto/caducado → `401 UNAUTHORIZED`. ✅
3. Respuesta `200` con forma exacta `{ counts: { challenges, activeChallenges, finishedChallenges, companies }, activeChallenges, finishedChallenges }`. Activos = `endDate` posterior a `now`, acabados = `endDate <= now`, ambos en `createdAt` desc, con ganador de T002 aplicado y forma de `getChallengeById`. ✅
4. `tests/T004-dashboard.test.js` creado por el tester (5/5 en verde según su log; suite backend 11 archivos, 97 tests, sin regresiones). ✅

Convenciones y CodigoBiel: archivos kebab-case con sufijo de capa, sin functions flecha ni operadores ternarios en el código nuevo, comentarios en mayúsculas y en español, identificadores en inglés, encabezados de bloque coherentes, manejo de errores con `try/catch → next(error)`, sin lógica de negocio en la ruta. La ruta `/dashboard` es singular, pero la impone la spec, que prevalece sobre la convención general de rutas plurales. No hay cambios fuera de alcance ni interfaces públicas modificadas sin motivo.

Riesgos revisados: el endpoint es un GET sin entradas que validar; el permiso se delega al middleware existente (diseño de admin único del proyecto); el efecto de escritura del ganador perezoso es la decisión ya aprobada en el plan. Ninguno bloquea.

## Problemas y pendientes

Sin incumplimientos ni pendientes de código para T004. La tarea queda lista para que el orquestador consulte el CI y pase a T005. Nota informativa: esta revisión no pudo usar `git show` por permisos de shell denegados; se revisó el contenido del árbol de trabajo entregado por los commits indicados.
