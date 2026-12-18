# 006 — Tests de detalle de reto (T005)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T005
- Agente: tester (opencode-go/deepseek-v4.1-flash@high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

- Creado `tests/T005-challenge-detail-view.spec.js` (frontend, Vitest + Vue Test Utils + jsdom), siguiendo el patrón de `tests/T011-challenge-ranking-view.spec.js`.
- Casos: ruta `challenge-detail` pública (`/challenges/:challengeId/videos`); cabecera con hashtag, material y fecha límite; tabla de vídeos con enlace en nueva pestaña (`target="_blank"`, `rel="noopener noreferrer"`), canal enlazado a `/companies/:id`, visitas, likes y marca Short; cartel de guanyador con nombre, visitas, likes y enlace a empresa; estado vacío en catalán; botón "Cercar" solo con sesión admin; "Cercar" llama a POST search y recarga reto y vídeos con resumen en catalán; errores en catalán (reto inexistente 404, búsqueda 502, red); cambios de `challenge-ranking-view.vue` (enlace "Veure vídeos" y cartel de guanyador).
- Ejecutados los tests de T005, toda la suite frontend y el build; todo en verde.

## Comandos ejecutados

- `cd frontend && npx vitest run tests/T005-challenge-detail-view.spec.js --reporter=verbose` → 1 file passed, 11 passed (exit 0)
- `cd frontend && npm test` → 7 files passed, 44 passed (exit 0)
- `cd frontend && npm run build` → built in 143ms (exit 0)

## Archivos de test ejecutados

- `tests/T005-challenge-detail-view.spec.js` (T005) — 11 passed
- Suite completa frontend `npm test`: `tests/T001-scaffold.spec.js`, `tests/T008-auth-view.spec.js`, `tests/T009-challenge-list-view.spec.js`, `tests/T010-challenge-create-view.spec.js`, `tests/T011-challenge-ranking-view.spec.js`, `tests/T012-company-list-view.spec.js`, `tests/T005-challenge-detail-view.spec.js`

## Por qué

Se replica el patrón de T011: `createPinia`, router en memoria con `routes` reales, `fetch` stubbeado con `jsonResponse` y `apiPath`. Los datos de prueba usan la forma de `getChallengeVideos` (T001) y de `winner` (T002). La comprobación de ruta valida `path`, componente y ausencia de `meta.requiresAdmin` (pública). Los avisos de Vue Router "No match found for location with path /companies/co1" son esperados: las rutas de empresa detalle son de T006 y no afectan a los asserts.

## Archivos

- creado: `tests/T005-challenge-detail-view.spec.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/006_detalle-reto.md`
- leído: `AGENTS.md`, `.opencode/skills/github-24h/SKILL.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/stack.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `specs/005_frontend-detalle-reto.md`, `tests/T011-challenge-ranking-view.spec.js`, `tests/T009-challenge-list-view.spec.js`, `frontend/src/views/challenge-detail-view.vue`, `frontend/src/views/challenge-ranking-view.vue`, `frontend/src/stores/challenges.store.js`, `frontend/src/stores/auth.store.js`, `frontend/src/services/api.js`, `frontend/src/router/index.js`, `frontend/package.json`, `frontend/vitest.config.js`, `backend/src/modules/challenges/challenges.route.js`, `backend/src/modules/challenges/challenges.service.js`, `logs/logs_tester/005_dashboard.md`

## Resultado

Criterios de aceptación 1, 2, 3 y 4 de la spec: cumplidos. `tests/T005-challenge-detail-view.spec.js` pasa (11/11); suite frontend completa sin regresiones (7 archivos, 44 tests); build en verde.

## Problemas y pendientes

- Avisos no bloqueantes de Vue Router por enlaces a `/companies/:id` (ruta de T006 aún no creada).
- Pendiente: revisión del revisor y tareas T006 en adelante.
