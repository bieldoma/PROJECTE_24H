# 003 — API de edición y borrado de retos

- Plan: 004-crud-paginacion-admins
- Tarea: T003
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se escribió `tests/T003-challenges-crud-api.test.js` con tests de `PUT /api/challenges/:challengeId`: actualización válida normalizando hashtag, fecha `T23:59:59.999Z` y conservación de `challengeId`, `createdBy`, `createdAt`, `lastSearchAt` y `winner`; validaciones de hashtag, `endDate` y material con `400 VALIDATION_ERROR`; `401` sin token o con token inválido; y `404 NOT_FOUND`. Y de `DELETE /api/challenges/:challengeId`: borrado `204` del reto y solo sus vídeos, conservando empresas y vídeos de otros retos; `401` sin token o con token inválido; y `404 NOT_FOUND`.

## Por qué

- Se sembró el admin de prueba en el `DATA_DIR` temporal para que `requireAdmin` acepte el token firmado con `TEST_JWT_SECRET`.
- Los fixtures de vídeo y empresa incluyen un reto y una empresa adicionales para comprobar que el borrado no toca datos ajenos al reto eliminado.

## Archivos

- creado: `tests/T003-challenges-crud-api.test.js`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_tester/003_challenges-crud-api.md`
- leído: spec 003, plan 004, `workflow.md`, `convenciones.md`, log del implementador 003, `challenges.route.js`, `challenges.service.js`, `challenges.repo.js`, `videos.repo.js`

## Resultado

Comando: `cd backend; npx vitest run ../tests/T003-challenges-crud-api.test.js`

Resultado: 9/9 tests en verde.

Suite completa de backend (`cd backend; npm test`): 118/122 pasan. Los 4 fallos son los esperados: 3 por la paginación pendiente de adaptar en T004 (`T002-challenge-winner` > listado y `T007-challenges-api` > dos tests de listado) y `T002-json-store` > «T002-datos iniciales de data/ existen y son JSON válido» por los cambios sin commitear ajenos al plan en `data/users.json` (no tocado).

Criterio de aceptación: cumplido; tests de T003 en verde.

## Problemas y pendientes

- Ninguno de T003. Pendiente la adaptación de paginación en T004.
