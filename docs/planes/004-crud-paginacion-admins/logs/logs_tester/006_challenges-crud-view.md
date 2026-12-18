# 006 — Edición y borrado de retos en la interfaz

- Plan: 004-crud-paginacion-admins
- Tarea: T006
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se escribió `tests/T006-challenge-crud-view.spec.js` cubriendo: ruta `/challenges/:challengeId/edit` con `meta.requiresAdmin`; carga del reto y de materiales rellenando `hashtag`, `endDate` recortada a `YYYY-MM-DD` y `material`; envío `PUT /api/challenges/:challengeId` con `{ hashtag, endDate, material }` y Authorization, y navegación a `/challenges/:challengeId/videos`; validación local del hashtag y error del backend en catalán; botones «Editar repte» y «Eliminar repte» visibles solo con sesión admin y enlace de edición correcto; borrado con confirmación que envía `DELETE` y navega a `/challenges`; cancelación sin `DELETE`; y error de borrado mostrado en catalán.

## Por qué

- Se montaron `ChallengeEditView` y `ChallengeDetailView` con el router real en memoria y `fetch` mockeado, siguiendo `T005-challenge-detail-view.spec.js` y `T010-challenge-create-view.spec.js`.
- En la cancelación se reutilizó el mismo wrapper cambiando el valor de `window.confirm` para comprobar ambos caminos sin montar de nuevo.

## Archivos

- creado: `tests/T006-challenge-crud-view.spec.js`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_tester/006_challenges-crud-view.md`
- leído: spec 006, plan 004, `workflow.md`, `convenciones.md`, log del implementador 006, `challenge-edit-view.vue`, `challenge-detail-view.vue`, `challenges.store.js`, router y tests frontend de detalle/creación

## Resultado

Comando: `cd frontend; npx vitest run ../tests/T006-challenge-crud-view.spec.js`

Resultado: 7/7 tests en verde.

Suite completa de frontend (`cd frontend; npm run test`): 77/77 tests en verde.

Criterio de aceptación: cumplido; tests de T006 en verde.

## Problemas y pendientes

- Ninguno de T006.
