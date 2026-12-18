# 005 — Tests de dashboard (T004)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T004
- Agente: tester (opencode-go/deepseek-v4.1-flash@high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

- Creado `tests/T004-dashboard.test.js` (backend, Vitest + supertest) con `DATA_DIR` temporal mediante `setupTempData` y `fetch` de YouTube stubbeado con `createYouTubeMockFetch`.
- Casos: `GET /api/dashboard` con token admin devuelve `counts` y listas con claves exactas, activos y acabados ordenados por `createdAt` desc, cada reto con forma de `getChallengeById` (incluye `winner`), ganador guardado se devuelve sin recalcular, ganador de T002 se calcula y persiste en `challenges.json` solo para reto acabado sin ganador, reto activo mantiene `winner` null sin persistir; datos vacíos devuelven contadores a cero y listas vacías; `401 UNAUTHORIZED` sin token, con token malformado, firmado con otro secreto o caducado; no modifica `data/` real.
- Ejecutados los tests de T004 y toda la suite de backend; todo en verde.

## Comandos ejecutados

- `cd backend && npx vitest run tests/T004-dashboard.test.js --reporter=verbose` → 1 file passed, 5 passed (exit 0)
- `cd backend && npm test -- --reporter=verbose` → 11 files passed, 97 passed (exit 0)

## Archivos de test ejecutados

- `tests/T004-dashboard.test.js` (T004) — 5 passed
- Suite completa `npm test`: `tests/T001-scaffold.test.js`, `tests/T002-json-store.test.js`, `tests/T003-materials-api.test.js`, `tests/T004-auth-api.test.js`, `tests/T005-companies-api.test.js`, `tests/T006-youtube-service.test.js`, `tests/T007-challenges-api.test.js`, `tests/T001-challenge-videos.test.js`, `tests/T002-challenge-winner.test.js`, `tests/T003-company-detail.test.js`, `tests/T004-dashboard.test.js`

## Por qué

Se siguió el patrón de `tests/T002-challenge-winner.test.js` y `tests/T003-company-detail.test.js`: `createApp()`, `setupTempData`, `supertest`, JWT firmado con `JWT_SECRET` de test y fixtures propios. Se verifican fechas con 2099 (activos) y 2020 (acabados) para no depender del reloj. "Token no admin" se comprueba con token firmado con otro secreto, ya que el middleware `requireAdmin` solo valida el JWT del admin único.

## Archivos

- creado: `tests/T004-dashboard.test.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/005_dashboard.md`
- leído: `AGENTS.md`, `.opencode/skills/github-24h/SKILL.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/stack.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `specs/004_dashboard.md`, `tests/T002-challenge-winner.test.js`, `tests/T003-company-detail.test.js`, `tests/helpers/temp-data.js`, `tests/helpers/youtube-mock.js`, `backend/vitest.config.js`, `backend/package.json`, `backend/src/index.js`, `backend/src/modules/dashboard/dashboard.{route,service}.js`, `backend/src/modules/auth/auth.middleware.js`, `backend/src/modules/auth/auth.service.js`, `backend/src/config/env.js`, `backend/src/config/error-handler.js`, `backend/src/modules/challenges/challenges.service.js`, `logs/logs_tester/004_detalle-empresa.md`

## Resultado

Criterios de aceptación 1, 2 y 3 de la spec: cumplidos. Respuesta `200` con contadores, activos y acabados correctos; `401 UNAUTHORIZED` sin token o con token inválido/no admin; `tests/T004-dashboard.test.js` pasa (5/5). Suite backend completa sin regresiones (11 archivos, 97 tests).

## Problemas y pendientes

- Nota: al ejecutar Vitest se reescribe `.vitest/json/output.json` (archivo versionado); no se incluye en el commit.
- Pendiente: revisión del revisor y tareas T005 en adelante.
