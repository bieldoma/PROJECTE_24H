# Spec 004 — Paginación y ordenación de retos

## Objetivo

Paginar el listado de retos en API y frontend, ordenando activos primero y caducados después.

## Requisitos

- `GET /api/challenges`:
  - Query: `hashtag` (igual que ahora), `page` (entero ≥ 1, por defecto 1), `limit` (entero entre 1 y 50, por defecto 10). Valores no enteros, `page < 1` o `limit` fuera de rango: `400 VALIDATION_ERROR`.
  - Aplica el filtro de hashtag normalizado antes de ordenar y paginar.
  - Orden: primero los retos activos (`endDate > ahora`), por `endDate` ascendente (el que termina antes, primero); después los caducados (`endDate <= ahora`), por `endDate` descendente (el caducado más reciente, primero). Empates: `createdAt` descendente y `challengeId` ascendente.
  - Aplica la resolución perezosa del ganador a cada reto devuelto.
  - Respuesta `200`: `{ items, total, page, limit, totalPages }`; `items` con los retos de la página; `total` con el total filtrado; `totalPages = Math.ceil(total / limit)` (0 si `total` es 0).
- Frontend:
  - `challenges.store.js`: `fetchChallenges(hashtag = '', page = 1)` usa `page` y `limit=10`; guarda `challenges` (= `items`), `total`, `page`, `limit` y `totalPages`.
  - `challenge-list-view.vue`: controles «Anterior» / «Següent» deshabilitados en los extremos e indicador «Pàgina X de Y» en catalán; al filtrar se vuelve a la página 1.
  - Resto de vistas que usan el store (`dashboard`, etc.) no se ven afectadas.
- Actualizar los tests existentes que esperan un array de `GET /api/challenges`: `tests/T007-challenges-api.test.js`, `tests/T002-challenge-winner.test.js` y `tests/T009-challenge-list-view.spec.js`.

## Criterios de aceptación

- Test backend `tests/T004-challenges-pagination.test.js`: valores por defecto, `limit`/`page` personalizados, `totalPages`, orden activos/caducados con empates, filtro hashtag + paginación y parámetros inválidos 400.
- Test frontend `tests/T004-challenges-pagination-view.spec.js`: controles de paginación, cambio de página y vuelta a página 1 al filtrar.
- Tests actualizados de T007, T002 y T009 en verde.
- `npm test` y `npm run lint` en verde en backend y frontend.
