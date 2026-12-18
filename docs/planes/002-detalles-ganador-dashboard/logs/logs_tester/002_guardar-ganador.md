# 002 — Tests de guardar ganador (T002)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T002
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

- Creado `tests/T002-challenge-winner.test.js` (backend, Vitest + supertest) con `DATA_DIR` temporal mediante `setupTempData`, JWT de admin con `jsonwebtoken` para el alta y `fetch` de YouTube stubbeado con `createYouTubeMockFetch` (no se llama en estos endpoints).
- Casos en verde (5): reto acabado con vídeos guarda y persiste `winner` al leer detalle (8 claves exactas, `savedAt` ISO UTC, valores agregados del primer puesto); el ranking también guarda `winner` sin cambiar su respuesta y sin alterarlo en lecturas posteriores; el listado guarda `winner`; tras modificar `videos.json` con otro líder el `winner` guardado no se recalcula; no se toca `data/` real.
- Casos en rojo (3): reto acabado sin vídeos (`winner` devuelto `undefined` en vez de `null`), reto activo (`winner` devuelto `undefined` en vez de `null`), y `POST /api/challenges` (reto nuevo sin `winner: null` en respuesta ni en JSON).
- Ejecutados los tests de T002 y toda la suite de backend. Los 8 archivos previos (77 tests, incluido `tests/T007-challenges-api.test.js`) siguen en verde.

## Comandos ejecutados

- `cd backend && npx vitest run tests/T002-challenge-winner.test.js` → 5 passed, 3 failed (exit 1)
- `cd backend && npm test` → 8 files passed, 1 file failed; 82 passed, 3 failed (exit 1)

## Archivos de test ejecutados

- `tests/T002-challenge-winner.test.js` (T002) — 8 tests (5 passed, 3 failed)
- Suite completa `npm test`: `tests/T001-scaffold.test.js`, `tests/T002-json-store.test.js`, `tests/T003-materials-api.test.js`, `tests/T004-auth-api.test.js`, `tests/T005-companies-api.test.js`, `tests/T006-youtube-service.test.js`, `tests/T007-challenges-api.test.js`, `tests/T001-challenge-videos.test.js`, `tests/T002-challenge-winner.test.js`

## Fallos

Todos fallan en la misma aserción `expect(response.body.winner).toBeNull()`: `AssertionError: expected undefined to be null`.

1. `tests/T002-challenge-winner.test.js > "T002 reto acabado sin vídeos deja winner en null y no guarda ganador"` (línea 327).
   - Reproducir: fixture con reto acabado sin campo `winner` y `videos.json` sin vídeos del reto; `GET /api/challenges/:id`.
   - Esperado por la spec: `winner` es `null`. Obtenido: campo ausente (`undefined`).
2. `tests/T002-challenge-winner.test.js > "T002 reto activo mantiene winner null y no guarda ganador"` (línea 347).
   - Reproducir: fixture con reto activo sin campo `winner`; `GET /api/challenges/:id`.
   - Esperado: `winner` es `null` («Reto activo: `winner` siempre `null`»). Obtenido: `undefined`.
3. `tests/T002-challenge-winner.test.js > "T002-POST /api/challenges crea el reto con winner null"` (línea 367).
   - Reproducir: `POST /api/challenges` con admin y cuerpo válido; inspeccionar respuesta y `challenges.json`.
   - Esperado: `winner: null` en el reto creado y persistido. Obtenido: campo ausente.

## Conflicto detectado con test anterior

La spec 002 exige `winner: null` en retos nuevos y en retos activos/sin vídeos, y que los existentes sin `winner` se traten como `null` (campo observable `null`). El implementador no materializa `winner: null` porque `tests/T007-challenges-api.test.js` (plan 001) lo impide:

- `POST /api/challenges` exige exactamente 7 claves (`Object.keys(challenge).sort()`) y que `challenges.json` sea igual a la respuesta.
- `GET /api/challenges` y `GET /api/challenges/:id` comparan con `toEqual` los retos de fixture, que no tienen `winner`.

Cualquier arreglo que añada `winner: null` en creación o normalice las respuestas rompería T007. No se ha tocado código de la aplicación ni T007; el conflicto queda para el orquestador (decidir si se actualiza T007 o se ajusta el alcance de la spec).

## Por qué

Se siguieron los patrones de `T001-challenge-videos.test.js` y `T007-challenges-api.test.js`: `createApp()`, `setupTempData`, `supertest` y fixtures propios. Los tests verifican la spec 002 tal cual (incluido `winner: null` explícito) en lugar de relajar el criterio para que pasen; por eso 3 casos quedan en rojo y se documentan aquí.

## Archivos

- creado: `tests/T002-challenge-winner.test.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/002_guardar-ganador.md`
- leído: `AGENTS.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/stack.md`, `.opencode/skills/github-24h/SKILL.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `specs/002_guardar-ganador.md`, `logs/logs_implementador/003_guardar-ganador.md`, `logs/logs_tester/001_challenge-videos.md`, `tests/T001-challenge-videos.test.js`, `tests/T007-challenges-api.test.js`, `tests/helpers/temp-data.js`, `tests/helpers/youtube-mock.js`, `backend/vitest.config.js`, `backend/package.json`, `backend/src/index.js`, `backend/src/config/json-store.js`, `backend/src/modules/challenges/challenges.{route,service,repo}.js`, `data/challenges.json`

## Resultado

- Se cumple: ganador guardado una vez en reto acabado con vídeos, devuelto por detalle/listado/ranking, sin recalcular al modificar vídeos, persistido en JSON temporal; reto activo y sin vídeos no guardan ganador.
- No se cumple: `winner: null` observable en reto activo, reto acabado sin vídeos y reto recién creado (conflicto con `tests/T007-challenges-api.test.js`).
- Criterio de aceptación 3 de la spec: no cumplido aún (3 de 8 tests de T002 fallan).

## Problemas y pendientes

- El orquestador debe resolver el conflicto spec 002 frente a T007 (actualizar T007 en una tarea con alcance aprobado o acordar con el usuario que no se materialice `winner: null`).
- Suite existente sin regresiones: 8 archivos previos, 77 tests en verde.
