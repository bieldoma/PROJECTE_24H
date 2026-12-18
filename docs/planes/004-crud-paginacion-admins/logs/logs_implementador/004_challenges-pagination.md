# 004 — Paginación y ordenación de retos

- Plan: 004-crud-paginacion-admins
- Tarea: T004
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Backend: nuevo `getChallengesPage` en `challenges.service.js` valida `page` (entero ≥ 1, por defecto 1) y `limit` (entero 1..50, por defecto 10), aplica el filtro de hashtag normalizado antes de ordenar, ordena los retos activos por `endDate` ascendente y después los caducados por `endDate` descendente, con empates resueltos por `createdAt` descendente y `challengeId` ascendente, pagina y devuelve `{ items, total, page, limit, totalPages }` con `totalPages = Math.ceil(total / limit)` (0 si `total` es 0). La resolución perezosa del ganador se aplica solo a los retos devueltos. `GET /api/challenges` pasa `req.query.hashtag`, `req.query.page` y `req.query.limit`; los valores inválidos responden `400 VALIDATION_ERROR`.

Frontend: `challenges.store.js` guarda `total`, `page`, `limit` y `totalPages`, y `fetchChallenges(hashtag = '', page = 1)` pide `page` y `limit=10`, tomando `challenges` de `items`. `challenge-list-view.vue` añade «Anterior» / «Següent» deshabilitados en los extremos, el indicador «Pàgina X de Y» y la vuelta a la página 1 al filtrar o al vaciar el filtro. Estilos mínimos en `challenge-list.css`.

## Por qué

Se mantuvo `getChallenges()` sin cambios porque `dashboard.service.js` lo reutiliza esperando un array ordenado por `createdAt` descendente, y el plan excluye cambios en el módulo `dashboard`. Añadir una función nueva evita alterar ese contrato. La validación vive en el servicio, con `HttpError(400, 'VALIDATION_ERROR', ...)`, para que las rutas sigan sin lógica de negocio. El ganador se resuelve solo en la página devuelta, como exige la spec, para no persistir ganadores de retos no solicitados. Se aplicó `@ponytail` y CodigoBiel: reutilizar `normalizeHashtag`, `saveWinnerIfFinished` y `HttpError` existentes, sin dependencias ni abstracciones nuevas, sin operadores ternarios y sin funciones flecha.

## Archivos

- modificado: `backend/src/modules/challenges/challenges.service.js`
- modificado: `backend/src/modules/challenges/challenges.route.js`
- modificado: `frontend/src/stores/challenges.store.js`
- modificado: `frontend/src/views/challenge-list-view.vue`
- modificado: `frontend/src/assets/challenge-list.css`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_implementador/004_challenges-pagination.md`
- leído: spec 004, convenciones, módulos `challenges` y `frontend`, `dashboard.service.js`, `auth.middleware.js` y tests T007, T002 y T009

## Resultado

Criterio de aceptación: cumplido en el código (API paginada y ordenada, vista con controles). `npm run lint` verde en backend y frontend. Autocomprobación con `assert` sobre la API (valores por defecto, orden con empates, `page`/`limit` personalizados, filtro con paginación, `totalPages` 0 con lista vacía y 400 en siete parámetros inválidos): correcta. No se escribieron ni adaptaron tests, según el encargo.

`npm test` muestra 19 fallos en backend y 2 en frontend: los causados por esta tarea son los de T007, T002 y T009, que aún esperan el array anterior de `GET /api/challenges`; la tester los adaptará al final.

## Problemas y pendientes

Fallos preexistentes ajenos a esta tarea: `T001-materials-catala`, `T004-dashboard` y `T002-json-store` fallan con 401 o por el contenido de `data/users.json`, debido al `requireAdmin` de T001 y a los cambios sin commitear que debían dejarse intactos; no se tocaron. Pendiente: la tester adapta `tests/T007-challenges-api.test.js`, `tests/T002-challenge-winner.test.js` y `tests/T009-challenge-list-view.spec.js`, y escribe los tests de T004.
