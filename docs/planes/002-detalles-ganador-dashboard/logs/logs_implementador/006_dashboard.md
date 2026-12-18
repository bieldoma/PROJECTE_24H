# 006 — Dashboard (T004)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T004
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

- Nuevo módulo `backend/src/modules/dashboard/` con `dashboard.route.js` y `dashboard.service.js`.
- `GET /api/dashboard` protegido con el `requireAdmin` existente, delegado al servicio y con el mismo `try/catch → next(error)` que las rutas del resto de módulos.
- `getDashboard()` devuelve `{ counts: { challenges, activeChallenges, finishedChallenges, companies }, activeChallenges, finishedChallenges }`. Clasifica los retos por `endDate` frente al momento actual (`<= now` es acabado) y mantiene el orden `createdAt` desc de ambas listas.
- `dashboardRouter` montado en `/api` en `backend/src/index.js`, junto a los routers existentes y antes del middleware 404.

## Por qué

- Se reutiliza `getChallenges()` de `challenges.service.js` en vez de `listChallenges()`: ya aplica la resolución perezosa del ganador de T002 y deja los retos ordenados por `createdAt` desc, de modo que cada reto devuelto tiene exactamente la forma de `getChallengeById` y no se duplica esa lógica. Al repartir esa lista ordenada en dos, ambas listas conservan el orden pedido.
- Se usa la misma condición de "acabado" que `saveWinnerIfFinished` (`Number.isFinite(endTime) && endTime <= now`) para que un reto con `endDate` inválido no se cuele en `finishedChallenges` sin ganador.
- Se usa `requireAdmin` sin crear middleware nuevo: con un único administrador, un token ausente, inválido o firmado con otro secreto da `401 UNAUTHORIZED`, que es lo que pide la spec. No hay ciclo de imports: nadie importa `dashboard.service.js` desde `challenges.service.js` ni desde `companies.service.js`.

## Archivos

- creado: `backend/src/modules/dashboard/dashboard.route.js`
- creado: `backend/src/modules/dashboard/dashboard.service.js`
- modificado: `backend/src/index.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_implementador/006_dashboard.md`
- leído: `AGENTS.md`, `docs/informacion_proyecto/workflow.md`, `.opencode/skills/github-24h/SKILL.md`, `CodigoBiel.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `specs/004_dashboard.md`, `specs/003_detalle-empresa.md`, `docs/informacion_proyecto/{convenciones.md,modulos/auth.md}`, los logs 003 y 005 de implementador, `backend/src/index.js`, `backend/src/config/{env,http-error,error-handler,json-store}.js`, los módulos `auth`, `challenges` y `companies`, `tests/helpers/temp-data.js` y `backend/vitest.config.js`.

## Resultado

- Criterio 1 (contadores y listas correctos según fechas, orden `createdAt` desc y ganador de T002 aplicado): cumplido.
- Criterio 2 (`401 UNAUTHORIZED` sin token, con token inválido y con token firmado por otro secreto): cumplido.
- Criterio 3 (`tests/T004-dashboard.test.js`): no ejecutado porque el tester aún no ha creado ese archivo. En su lugar se hizo una autocomprobación temporal con `DATA_DIR` de prueba y `supertest` (401 sin token, 401 con token inválido y con otro secreto, 200 con los cuatro contadores, dos activos y dos acabados en orden, ganador fijado y persistido en el reto acabado con vídeos, `winner: null` en el acabado sin vídeos y en los activos, y forma de reto con `hashtag`/`createdAt`/`winner`): pasó. El archivo temporal se eliminó y no se commitea.
- `cd backend && npm run lint`: sin incidencias. `cd backend && npm test`: 10 archivos y 92/92 tests en verde (T001, T002 y T003 siguen intactos).

## Problemas y pendientes

- El tester debe crear `tests/T004-dashboard.test.js` y verificar especialmente el `401` sin admin, el orden de ambas listas y que el ganador del reto acabado se fija al leer el dashboard.
- Sin cambios en `data/` ni en tareas anteriores. Sin pendientes de código para T004.
