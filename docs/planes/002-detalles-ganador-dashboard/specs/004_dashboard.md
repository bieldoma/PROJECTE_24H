# 004 — Backend: dashboard

Tarea: T004. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Resumen para el administrador de retos activos, acabados y empresas.

## Requisitos

- Nuevo módulo `backend/src/modules/dashboard/` con `dashboard.route.js` y `dashboard.service.js`; montar el router en `backend/src/index.js` bajo `/api`.
- `GET /api/dashboard`, solo admin con el middleware de auth existente. Sin token o sin admin: `401 UNAUTHORIZED`.
- Salida `200`:
  `{ counts: { challenges, activeChallenges, finishedChallenges, companies }, activeChallenges, finishedChallenges }`.
  - `activeChallenges`: retos con `endDate` posterior al momento actual, orden `createdAt` desc.
  - `finishedChallenges`: retos con `endDate` anterior o igual al momento actual, orden `createdAt` desc, con la lógica de ganador de T002 aplicada.
  - `counts.challenges`: total de retos. `counts.companies`: total de empresas.
  - Cada reto tiene la forma de `challenges.service.getChallengeById` (incluye `winner`).

## Criterios de aceptación

1. `GET /api/dashboard` devuelve contadores y listas correctos según fechas.
2. `401 UNAUTHORIZED` sin token o con token no admin.
3. `tests/T004-dashboard.test.js` pasa.
