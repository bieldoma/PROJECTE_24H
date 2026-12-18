# Plan 002 — Detalles, ganador y dashboard (sprint 2)

estado: en curso

## Alcance

Ampliar el MVP del plan 001 con las cuatro funcionalidades de sprint 2 aprobadas por el usuario:

1. **Detalle de reto**: página con los vídeos del reto (título, enlace, canal, visitas, likes) y botón "Cercar".
2. **Detalle de empresa**: página con los retos en los que participa y sus victorias.
3. **Guardar ganador**: cuando pasa la fecha de fin, se fija el ganador (primero del ranking) en el reto y se muestra.
4. **Dashboard**: resumen de retos activos/acabados y empresas (solo admin).

Queda fuera de alcance (sprint 3 o posterior): búsqueda automática/periódica, Instagram/Reels u otras redes, base de datos, edición, borrado, multi-admin, paginación, rate limiting, cron o tarea programada.

Planes anteriores afectados (no se reabren):

- Plan 000 base (`plan/000-base`, PR #1) y plan 001 (`plan/001-prototipo-inicial`, completado). Se respetan `docs/plan.md` y `docs/informacion_proyecto/`.

## Decisiones de este plan

- Ganador guardado de forma perezosa: al leer un reto cuya `endDate` ya pasó, si `winner` es `null` y hay ranking, se guarda `winner` en `challenges.json`. Una vez guardado no se recalcula. Sin cron.
- `winner`: `null` o `{ companyId, name, handle, thumbnailUrl, totalViews, totalLikes, videoCount, savedAt }`. Los retos existentes sin campo `winner` se tratan como `null`.
- Empresa = canal global: sus victorias son los retos donde `winner.companyId` coincide con su `companyId`.
- Dashboard solo para admin (`401` sin token admin). Endpoint nuevo en módulo `dashboard`.
- La vista de ranking existente se mantiene; el detalle de reto es una vista nueva en `/challenges/:challengeId/videos`.

## Archivos a crear o modificar

Backend:
- crear: `backend/src/modules/dashboard/dashboard.route.js`, `backend/src/modules/dashboard/dashboard.service.js`
- modificar: `backend/src/index.js` (montar dashboard), `backend/src/modules/challenges/challenges.route.js`, `backend/src/modules/challenges/challenges.service.js`, `backend/src/modules/challenges/challenges.repo.js` (guardar `winner`), `backend/src/modules/companies/companies.route.js`, `backend/src/modules/companies/companies.service.js`

Frontend:
- crear: `frontend/src/views/challenge-detail-view.vue`, `frontend/src/views/company-detail-view.vue`, `frontend/src/views/dashboard-view.vue`
- crear: `frontend/src/assets/{challenge-detail.css,company-detail.css,dashboard.css}`
- modificar: `frontend/src/router/index.js`, `frontend/src/stores/challenges.store.js`, `frontend/src/stores/companies.store.js`, `frontend/src/components/app-header.vue` (enlace Dashboard solo admin), `frontend/src/components/company-card.vue` (enlace al detalle), `frontend/src/views/challenge-ranking-view.vue` (enlace "Veure vídeos" y ganador si existe), `frontend/src/views/company-list-view.vue` si usa `company-card`

Datos:
- `data/challenges.json`: los retos nuevos llevan `winner: null` (los existentes se tratan como `null`).

Tests:
- `tests/T001-challenge-videos.test.js`, `tests/T002-challenge-winner.test.js`, `tests/T003-company-detail.test.js`, `tests/T004-dashboard.test.js`
- `tests/T005-challenge-detail-view.spec.js`, `tests/T006-company-detail-view.spec.js`, `tests/T007-dashboard-view.spec.js`
- `tests/INT-002-sprint2-flujo.spec.js`

Documentación al cierre:
- `docs/informacion_proyecto/memoria.md`, `docs/informacion_proyecto/modulos/{challenges,companies,frontend}.md`, `docs/informacion_proyecto/arquitectura.md` (API y árbol)
- `docs/planes/002-detalles-ganador-dashboard/plan.md` (estado), logs y diagnósticos en `fallos/`

## Tests

| Archivo | Tipo | Verifica |
| --- | --- | --- |
| `tests/T001-challenge-videos.test.js` | backend | `GET /api/challenges/:id/videos` devuelve vídeos con `companyName`, orden, lista vacía y 404. |
| `tests/T002-challenge-winner.test.js` | backend | Guarda ganador al leer reto terminado sin ganador; no recalcula; sin vídeos → `null`; reto activo → `null`. |
| `tests/T003-company-detail.test.js` | backend | `GET /api/companies/:id/detail` devuelve empresa, retos con totales y `won`, `wins` y 404. |
| `tests/T004-dashboard.test.js` | backend | `GET /api/dashboard` admin: contadores, activos, acabados; 401 sin admin. |
| `tests/T005-challenge-detail-view.spec.js` | frontend | Carga y pinta vídeos, enlaces, estado vacío, botón Cercar solo admin y errores en catalán. |
| `tests/T006-company-detail-view.spec.js` | frontend | Pinta empresa, victorias y retos; errores en catalán. |
| `tests/T007-dashboard-view.spec.js` | frontend | Pinta contadores y listas; error en catalán. |
| `tests/INT-002-sprint2-flujo.spec.js` | cliente (Playwright MCP) | Dashboard admin, detalle de reto con vídeos, ganador de reto acabado y detalle de empresa con victorias. |

## Tareas

En las tareas de código el orquestador encarga implementador (código y commit), tester (tests y commit) y revisor. La columna Subagente indica el responsable principal.

| ID | Descripción | Subagente | Spec | Criterio de aceptación | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | Backend: vídeos de un reto. | implementador (tester + revisor) | [001](specs/001_challenge-videos.md) | `GET /api/challenges/:id/videos` público con `companyName`, orden y 404. | hecha |
| T002 | Backend: guardar ganador al pasar la fecha de fin. | implementador (tester + revisor) | [002](specs/002_guardar-ganador.md) | Reto terminado guarda `winner` una vez; `GET` y ranking lo devuelven. | reabierta (intento 1 de 3) |
| T003 | Backend: detalle de empresa con retos y victorias. | implementador (tester + revisor) | [003](specs/003_detalle-empresa.md) | `GET /api/companies/:id/detail` con `challenges`, `won`, `wins` y 404. | pendiente |
| T004 | Backend: dashboard y montaje de la ruta en `index.js`. | implementador (tester + revisor) | [004](specs/004_dashboard.md) | `GET /api/dashboard` solo admin con contadores y listas. | pendiente |
| T005 | Frontend: vista detalle de reto con vídeos y ganador. | implementador (tester + revisor) | [005](specs/005_frontend-detalle-reto.md) | Ruta `/challenges/:id/videos`, vídeos, enlaces, ganador y Cercar admin. | pendiente |
| T006 | Frontend: vista detalle de empresa. | implementador (tester + revisor) | [006](specs/006_frontend-detalle-empresa.md) | Ruta `/companies/:id`, empresa, victorias y retos; enlace desde tarjeta. | pendiente |
| T007 | Frontend: vista dashboard admin. | implementador (tester + revisor) | [007](specs/007_frontend-dashboard.md) | Ruta `/dashboard` admin, contadores y listas; enlace solo admin. | pendiente |
| T008 | Tests E2E del sprint 2 con Playwright MCP. | tester (revisor) | [008](specs/008_e2e-sprint2.md) | Flujo del sprint 2 verde con datos temporales y YouTube mockeado. | pendiente |

## Modelos por rol

| Rol | Tipo | Modelo |
| --- | --- | --- |
| refinador | primary | `opencode-go/deepseek-v4.1-flash#high` |
| bootstrap | primary | `opencode-go/claude-haiku-5-5#medium` |
| orquestador | primary | `opencode-go/deepseek-v4.1-flash#max` |
| implementador | subagent | `opencode-go/hy4-flash#high` |
| tester | subagent | `opencode-go/deepseek-v4.1-flash#high` |
| revisor | subagent | `opencode-go/hy4-flash#high` |
| analista | subagent | `opencode-go/claude-haiku-5-5#high` |
| localizador | subagent | `opencode-go/hy4-flash#high` |

## Límite de intentos

Máximo 3 intentos por tarea (intento N de 3). Al tercer fallo la tarea queda bloqueada y el orquestador se detiene y avisa. Los fallos de nivel 2 pasan por analista y localizadores según `workflow.md`.

## Entorno de pruebas

- Backend: Node 24, `DATA_DIR` a carpeta temporal; YouTube mockeado.
- Frontend: Vitest + Vue Test Utils con jsdom.
- E2E: Playwright MCP contra `http://localhost:5173` y backend en 3000, con datos temporales (reto activo con vídeos y reto acabado con ganador).
