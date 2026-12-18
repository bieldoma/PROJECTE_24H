# 012 — Tests frontend de crear reto

- Plan: 001-prototipo-inicial
- Tarea: T010
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se creó `tests/T010-challenge-create-view.spec.js` con 3 casos (Vitest + Vue Test Utils + jsdom, `fetch` mockeado, store/router reales) con prefijo `T010-`:

- Al montar carga materiales con `GET /materials` y los muestra en el `<select>` junto a los campos hashtag y fecha (`input type="date"`).
- El envío manda `POST /challenges` con `Authorization: Bearer <token>`, cuerpo `{ hashtag, endDate, material }` y `Content-Type: application/json`, y redirige a `/challenges/:challengeId`.
- Un error `400 VALIDATION_ERROR` del backend se muestra en catalán ("Revisa les dades introduïdes.") sin navegar.

## Por qué

- Se usa el router de memoria con las rutas reales para comprobar la navegación al ranking creado.
- Se colocan token y materiales mockeados antes de montar para aislar la vista; no se tocó código de aplicación.

## Archivos

- creado: `tests/T010-challenge-create-view.spec.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/012_t010-challenge-create-view.md`
- leído: skill `github-24h`, `plan.md`, spec 010, `frontend/src/views/challenge-create-view.vue`, `frontend/src/stores/challenges.store.js`, `frontend/src/services/api.js`, `frontend/src/router/index.js`

### Archivos de test ejecutados y comandos exactos

- `tests/T010-challenge-create-view.spec.js` — frontend: `npm --prefix frontend test`
- Resto de tests frontend de la ejecución: `tests/T001-scaffold.spec.js`, `tests/T008-auth-view.spec.js`, `tests/T009-challenge-list-view.spec.js`, `tests/T011-challenge-ranking-view.spec.js`, `tests/T012-company-list-view.spec.js`
- Backend (regresión): `tests/T001-scaffold.test.js` … `tests/T007-challenges-api.test.js` con `npm --prefix backend test`
- lint/build: `npm --prefix backend run lint`, `npm --prefix frontend run lint`, `npm --prefix frontend run build`

## Resultado

Criterio de aceptación: **cumplido**.

- `npm --prefix frontend test`: `Test Files 6 passed (6)`, `Tests 33 passed (33)`.
- `npm --prefix backend test`: `Test Files 7 passed (7)`, `Tests 71 passed (71)`.
- lint y build de backend/frontend en verde.

## Problemas y pendientes

- Sin fallos. Pendiente revisión del revisor y CI (no consultado).
- No se tocó `data/` ni código de aplicación.
