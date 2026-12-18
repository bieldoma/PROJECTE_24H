# 007 — Frontend: dashboard

Tarea: T007. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Vista de resumen para el administrador.

## Requisitos

- Ruta nueva `/dashboard` (name `dashboard`, `meta: { requiresAdmin: true }`) en `router/index.js` → `views/dashboard-view.vue`.
- `challenges.store.js`: acción para `GET /api/dashboard` y estado `dashboard` con `counts`, `activeChallenges`, `finishedChallenges`.
- `app-header.vue`: enlace "Panell" a `/dashboard` solo si `authStore.isAdmin`.
- Vista:
  - Tarjetas con los contadores: reptes, actius, acabats, empreses (textos en catalán).
  - Lista de retos activos y lista de retos acabados con hashtag, material, fecha límite y ganador si existe; enlace a `/challenges/:challengeId/videos`.
  - Estado vacío en catalán si no hay retos en una lista.
  - Error (red o 401) en catalán.
- Estilos en `assets/dashboard.css`; reutilizar clases existentes.

## Criterios de aceptación

1. La ruta carga contadores y ambas listas.
2. El enlace del header solo aparece con sesión admin.
3. Errores y estados vacíos en catalán.
4. `tests/T007-dashboard-view.spec.js` pasa y el build sigue en verde.
