# Spec 006 — Edición y borrado de retos en la interfaz

## Objetivo

Que el administrador pueda editar un reto y eliminarlo desde la interfaz.

## Requisitos

- Ruta `/challenges/:challengeId/edit` con `meta: { requiresAdmin: true }` y vista `challenge-edit-view.vue`:
  - Carga el reto con `challengesStore.fetchChallenge` y rellena `hashtag`, `endDate` (cortando `endDate` a `YYYY-MM-DD`) y `material` (opciones desde `/api/materials`).
  - Envía `PUT /api/challenges/:challengeId` y, si va bien, navega al detalle `/challenges/:challengeId/videos`.
  - Validación y mensajes de error en catalán, coherentes con la vista de creación.
- En `challenge-detail-view.vue`, si `authStore.isAdmin`:
  - Botón «Editar repte» que enlaza a `/challenges/:challengeId/edit`.
  - Botón «Eliminar repte» con confirmación; llama a `DELETE /api/challenges/:challengeId` y, al terminar, navega a `/challenges`.
  - En caso de error muestra el mensaje en catalán.
- `challenges.store.js`: acciones `updateChallenge(challengeId, data)` y `deleteChallenge(challengeId)`.

## Criterios de aceptación

- Test frontend `tests/T006-challenge-crud-view.spec.js`: la vista de edición se rellena con los datos del reto, envía PUT y navega; el detalle muestra los botones solo a admin; eliminar pide confirmación, envía DELETE y navega a `/challenges`.
- `npm run test` y `npm run lint` en verde.
