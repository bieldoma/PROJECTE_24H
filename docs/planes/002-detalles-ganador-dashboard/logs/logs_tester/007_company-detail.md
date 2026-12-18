# 007 — Tests de detalle de empresa (T006)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T006
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

- Creado `tests/T006-company-detail-view.spec.js` (frontend, Vitest + Vue Test Utils + jsdom), siguiendo el patrón de `tests/T005-challenge-detail-view.spec.js` y `tests/T012-company-list-view.spec.js`.
- Casos: ruta `company-detail` pública (`/companies/:companyId`, componente `CompanyDetailView`); pinta cabecera (nombre, handle, descripción, avatar con `thumbnailUrl`), "Victòries" y valor `wins`, enlace "Tornar a Empreses" a `/companies`; tabla de retos con hashtag enlazado a `/challenges/:id/videos`, material, fecha límite, visitas, likes, vídeos y marca "Guanyador" solo si `won`; estado vacío en catalán; errores en catalán (empresa inexistente 404 y red); tarjeta `company-card` con el nombre enlazado a `/companies/:id`.
- Ejecutados los tests de T006, toda la suite frontend y el build; todo en verde.

## Comandos ejecutados

- `cd frontend && npx vitest run tests/T006-company-detail-view.spec.js --reporter=verbose` → 1 file passed, 6 passed (exit 0)
- `cd frontend && npm test` → 8 files passed, 50 passed (exit 0)
- `cd frontend && npm run build` → built in 154ms (exit 0)

## Archivos de test ejecutados

- `tests/T006-company-detail-view.spec.js` (T006) — 6 passed
- Suite completa frontend `npm test`: `tests/T001-scaffold.spec.js`, `tests/T005-challenge-detail-view.spec.js`, `tests/T006-company-detail-view.spec.js`, `tests/T008-auth-view.spec.js`, `tests/T009-challenge-list-view.spec.js`, `tests/T010-challenge-create-view.spec.js`, `tests/T011-challenge-ranking-view.spec.js`, `tests/T012-company-list-view.spec.js`

## Por qué

Se replica el patrón de T005/T012: `createPinia`, router en memoria con `routes` reales, `fetch` stubbeado con `jsonResponse` y `apiPath`. Los datos usan la forma de `GET /api/companies/:id/detail` (T003): cabecera con `wins` y lista `challenges` con `totalViews`, `totalLikes`, `videoCount` y `won`. Se valida la ruta como pública sin `meta.requiresAdmin`. No se renombró ni tocó ningún test anterior (existe `tests/T006-youtube-service.test.js` del plan 001, intacto).

## Archivos

- creado: `tests/T006-company-detail-view.spec.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/007_company-detail.md`
- leído: `AGENTS.md`, `.opencode/skills/github-24h/SKILL.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/stack.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `specs/006_frontend-detalle-empresa.md`, `specs/003_detalle-empresa.md`, `tests/T005-challenge-detail-view.spec.js`, `tests/T012-company-list-view.spec.js`, `frontend/src/views/company-detail-view.vue`, `frontend/src/components/company-card.vue`, `frontend/src/stores/companies.store.js`, `frontend/src/services/api.js`, `frontend/src/router/index.js`, `frontend/package.json`, `logs/logs_tester/006_detalle-reto.md`

## Resultado

Criterios de aceptación 1, 2, 3 y 4 de la spec: cumplidos. `tests/T006-company-detail-view.spec.js` pasa (6/6); suite frontend completa sin regresiones (8 archivos, 50 tests); build en verde.

## Problemas y pendientes

- Ninguno. Pendiente revisión del revisor y tareas T007 en adelante.
