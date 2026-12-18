# Spec 003 — API de edición y borrado de retos

## Objetivo

Ampliar `challenges` con la edición de campos editables y el borrado físico de un reto.

## Requisitos

- `PUT /api/challenges/:challengeId` (admin, `requireAdmin`):
  - Cuerpo `{ hashtag, endDate, material }`; todos obligatorios.
  - Mismas reglas que la creación: hashtag normalizado a minúsculas con `#`, `endDate` válida con formato `YYYY-MM-DD`, no anterior a hoy, guardada como `T23:59:59.999Z`; `material` debe existir en `materials.json`.
  - Errores: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`.
  - Conserva `challengeId`, `createdBy`, `createdAt`, `lastSearchAt` y `winner`.
  - Devuelve `200` con el reto actualizado completo.
- `DELETE /api/challenges/:challengeId` (admin):
  - Elimina el reto de `challenges.json` y todos los vídeos con ese `challengeId` de `videos.json`.
  - Conserva las empresas de `companies.json`.
  - Errores: `401 UNAUTHORIZED`, `404 NOT_FOUND`.
  - Devuelve `204` sin cuerpo.
- Repositorios: `updateChallenge(challenge)` y `deleteChallenge(challengeId)` en `challenges.repo.js`; `deleteVideosByChallenge(challengeId)` en `videos.repo.js`.
- El resto de endpoints de retos (crear, detalle, ranking, vídeos, búsqueda) no cambian de comportamiento.

## Criterios de aceptación

- Test backend `tests/T003-challenges-crud-api.test.js`: PUT válido actualiza solo los campos editables y preserva el resto; PUT valida hashtag, fecha pasada/formato y material; PUT y DELETE sin token 401; reto inexistente 404; DELETE borra el reto y solo sus vídeos y conserva empresas y vídeos de otros retos.
- `npm test` y `npm run lint` en verde.
