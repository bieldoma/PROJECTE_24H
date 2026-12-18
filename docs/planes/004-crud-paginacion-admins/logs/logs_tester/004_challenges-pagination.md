# 004 — Paginación y ordenación de retos

- Plan: 004-crud-paginacion-admins
- Tarea: T004
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se escribió `tests/T004-challenges-pagination.test.js` (valores por defecto, `page`/`limit` personalizados y límites 1 y 50, `totalPages` 0 sin resultados, orden activos ascendente y caducados descendente con empates por `createdAt` y `challengeId`, filtro `hashtag` antes de paginar y parámetros inválidos 400) y `tests/T004-challenges-pagination-view.spec.js` (controles «Anterior»/«Següent», indicador «Pàgina X de Y», orden de tarjetas, cambio de página y vuelta a página 1 al filtrar). Se adaptaron `tests/T007-challenges-api.test.js` y `tests/T002-challenge-winner.test.js` a `{ items, total, page, limit, totalPages }` y `tests/T009-challenge-list-view.spec.js` a la URL con `page`/`limit` y a la respuesta paginada.

## Por qué

- En `T007-GET /api/challenges` los tres retos de muestra tienen el mismo `endDate` activo, así que el orden resultante coincide con el antiguo por `createdAt` descendente; solo cambia la forma de la respuesta.
- `T009-challenge-list-view.spec.js` devolvía arrays desde el mock de `fetch`; ahora devuelve un objeto paginado para reflejar el contrato real. No se renombraron archivos ni casos.

## Archivos

- creado: `tests/T004-challenges-pagination.test.js`
- creado: `tests/T004-challenges-pagination-view.spec.js`
- modificado: `tests/T007-challenges-api.test.js` (respuesta paginada e `items`)
- modificado: `tests/T002-challenge-winner.test.js` (respuesta paginada e `items`)
- modificado: `tests/T009-challenge-list-view.spec.js` (URL paginada y payload paginado)
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_tester/004_challenges-pagination.md`
- leído: spec 004, plan 004, `workflow.md`, `convenciones.md`, log del implementador 004, `challenges.service.js`, `challenges.route.js`, `challenges.store.js`, `challenge-list-view.vue`

## Resultado

Comando backend: `cd backend; npx vitest run ../tests/T004-challenges-pagination.test.js ../tests/T007-challenges-api.test.js ../tests/T002-challenge-winner.test.js` → 34/34 en verde.

Comando frontend: `cd frontend; npx vitest run ../tests/T004-challenges-pagination-view.spec.js ../tests/T009-challenge-list-view.spec.js` → 8/8 en verde.

Suite completa backend (`cd backend; npm test`): 127/128 pasan. Único fallo: `tests/T002-json-store.test.js` > «T002-datos iniciales de data/ existen y son JSON válido», por los cambios sin commitear ajenos al plan en `data/users.json` (no tocado).

Suite completa frontend (`cd frontend; npm run test`): 70/70 tests en verde.

Criterio de aceptación: cumplido; tests nuevos y existentes adaptados en verde.

## Problemas y pendientes

- `T002-json-store` queda en rojo por `data/users.json` ajeno al plan; no se modificó.
