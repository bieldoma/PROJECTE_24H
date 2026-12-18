# 008 — Tests de vista dashboard (T007)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T007
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

- Creado `tests/T007-dashboard-view.spec.js` (frontend, Vitest + Vue Test Utils + jsdom), siguiendo el patrón de `tests/T005-challenge-detail-view.spec.js` y `tests/T006-company-detail-view.spec.js`.
- Casos: ruta `dashboard` admin (`/dashboard`, componente `DashboardView`, `meta.requiresAdmin: true`); pinta las 4 tarjetas de contadores (Reptes, Actius, Acabats, Empreses) y ambas listas con hashtag enlazado a `/challenges/:id/videos`, material, fecha límite y ganador solo si existe; estados vacíos en catalán; error 401 ("Cal iniciar sessió.") y error de red en catalán; enlace "Panell" en `app-header` solo con sesión admin.
- Ejecutados los tests de T007, toda la suite frontend y el build; todo en verde.

## Comandos ejecutados

- `cd frontend && npx vitest run tests/T007-dashboard-view.spec.js --reporter=verbose` → 1 file passed, 6 passed (exit 0)
- `cd frontend && npm test` → 9 files passed, 56 passed (exit 0)
- `cd frontend && npm run build` → built in 165ms (exit 0)

## Archivos de test ejecutados

- `tests/T007-dashboard-view.spec.js` (T007) — 6 passed
- Suite completa frontend `npm test`: `tests/T001-scaffold.spec.js`, `tests/T005-challenge-detail-view.spec.js`, `tests/T006-company-detail-view.spec.js`, `tests/T007-dashboard-view.spec.js`, `tests/T008-auth-view.spec.js`, `tests/T009-challenge-list-view.spec.js`, `tests/T010-challenge-create-view.spec.js`, `tests/T011-challenge-ranking-view.spec.js`, `tests/T012-company-list-view.spec.js`

## Por qué

Se replica el patrón de T005/T006: `createPinia`, router en memoria con `routes` reales, `fetch` stubbeado con `jsonResponse` y `apiPath`. Los datos usan la forma de `GET /api/dashboard` (T004): `counts`, `activeChallenges` y `finishedChallenges` con `winner` opcional. La vista se monta directamente y se usa token en `localStorage` para las pruebas admin; el caso 401 monta la vista en `/challenges` para no chocar con el guard del router. No se renombró ni tocó ningún test anterior (existe `tests/T007-challenges-api.test.js` del plan 001, intacto).

## Archivos

- creado: `tests/T007-dashboard-view.spec.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/008_dashboard.md`
- leído: `AGENTS.md`, `.opencode/skills/github-24h/SKILL.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/stack.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `specs/007_frontend-dashboard.md`, `tests/T004-dashboard.test.js`, `tests/T005-challenge-detail-view.spec.js`, `tests/T006-company-detail-view.spec.js`, `tests/T008-auth-view.spec.js`, `frontend/src/views/dashboard-view.vue`, `frontend/src/stores/challenges.store.js`, `frontend/src/stores/auth.store.js`, `frontend/src/components/app-header.vue`, `frontend/src/services/api.js`, `frontend/src/router/index.js`, `frontend/package.json`, `frontend/vitest.config.js`, `logs/logs_tester/007_company-detail.md`

## Resultado

Criterios de aceptación 1, 2, 3 y 4 de la spec: cumplidos. `tests/T007-dashboard-view.spec.js` pasa (6/6); suite frontend completa sin regresiones (9 archivos, 56 tests); build en verde.

## Problemas y pendientes

- Ninguno. Pendiente revisión del revisor y tests de integración / tarea T008.
