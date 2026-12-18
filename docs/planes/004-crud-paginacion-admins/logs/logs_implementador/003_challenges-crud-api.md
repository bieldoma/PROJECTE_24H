# 003 — API de edición y borrado de retos

- Plan: 004-crud-paginacion-admins
- Tarea: T003
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Añadí `PUT /api/challenges/:challengeId` y `DELETE /api/challenges/:challengeId`, ambos protegidos con `requireAdmin`. La edición valida `hashtag`, `endDate` y `material` con las mismas reglas que la creación, actualiza solo esos tres campos y devuelve `200` con el reto completo. El borrado elimina el reto y sus vídeos, devuelve `204` sin cuerpo y conserva las empresas. Creé los repositorios `updateChallenge`, `deleteChallenge` y `deleteVideosByChallenge`.

## Por qué

Extraje `validateChallengeFields` para compartir la validación entre creación y edición sin duplicar reglas; la creación mantiene exactamente su comportamiento anterior. La edición lee el reto con `findChallengeById` (repositorio) en vez de `getChallengeById` (servicio) para conservar `challengeId`, `createdBy`, `createdAt`, `lastSearchAt` y `winner` tal como están guardados, sin disparar el ganador perezoso ni añadir `winner: null` a datos antiguos. El borrado elimina vídeos y reto, pero no toca `companies.json` porque las empresas se conservan según la spec.

## Archivos

- modificado: `backend/src/modules/challenges/challenges.route.js`
- modificado: `backend/src/modules/challenges/challenges.service.js`
- modificado: `backend/src/modules/challenges/challenges.repo.js`
- modificado: `backend/src/modules/youtube/videos.repo.js`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_implementador/003_challenges-crud-api.md`
- leído: spec 003, `convenciones.md`, `workflow.md`, plan 004, módulo `challenges`, código existente de challenges/videos/admins y helpers

## Resultado

Criterio de aceptación cumplido en la implementación: `PUT` edita los tres campos y preserva el resto; `DELETE` borra el reto y solo sus vídeos y conserva empresas. `npm run lint` sin incidencias. Comprobación manual con script temporal fuera del repo (DATA_DIR temporal): `200`/`204` correctos, `400` por material y fecha pasada, `401` sin token, `404` si el reto no existe, 8 claves preservadas y vídeos de otros retos intactos. No escribí tests por indicación del usuario.

`npm test` no está en verde: 16 fallos preexistentes ajenos a esta tarea. Quince son `401` en tests anteriores (`T007-challenges-api`, `T001-materials-catala`, `T002-challenge-winner`, `T004-dashboard`) que siembran `users.json: []` y usan un token con un `userId` que T001 ya no acepta porque `requireAdmin` comprueba que el admin existe. El restante es `T002-json-store`, que espera `data/users.json` vacío; ese archivo tiene cambios sin commitear ajenos al plan. Ninguno pasa por el código nuevo de PUT/DELETE.

## Problemas y pendientes

La tester debe escribir `tests/T003-challenges-crud-api.test.js` y actualizar los tests antiguos afectados por el `requireAdmin` de T001. Los cambios sin commitear en `data/*.json` y en las dos vistas del frontend se dejaron intactos y fuera de este commit.
