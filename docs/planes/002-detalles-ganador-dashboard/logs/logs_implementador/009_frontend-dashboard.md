# 009 — Frontend: vista dashboard

- Plan: 002-detalles-ganador-dashboard
- Tarea: T007
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se añadió la ruta `/dashboard` (`name: dashboard`, `meta: { requiresAdmin: true }`) y su vista
con cuatro tarjetas de contadores (reptes, actius, acabats, empreses), las listas de retos
activos y acabados con hashtag, material, fecha límite y ganador cuando existe, y enlace de
cada reto a `/challenges/:challengeId/videos`. La store `challenges` incorpora el estado
`dashboard` y la acción `fetchDashboard()` contra `GET /api/dashboard`. El header muestra
"Panell" solo con sesión admin. Se creó `assets/dashboard.css` reutilizando las clases
globales (`page`, `card`, `error-message`).

## Por qué

Se siguió el patrón de las vistas T005/T006: `onMounted` carga los datos, la store centraliza
`apiFetch` y traduce el error a `error.message` (ya en catalán desde `services/api.js`).
El estado se inicializa con la forma completa del dashboard para que la vista no falle
antes de cargar ni tras un error de red o 401; se evitó añadir un store nuevo porque el
dashboard pertenece al dominio de retos y la spec lo pide en `challenges.store.js`.

## Archivos

- creado: `frontend/src/views/dashboard-view.vue`
- creado: `frontend/src/assets/dashboard.css`
- modificado: `frontend/src/router/index.js`
- modificado: `frontend/src/stores/challenges.store.js`
- modificado: `frontend/src/components/app-header.vue`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_implementador/009_frontend-dashboard.md`

## Resultado

Criterios de aceptación 1, 2 y 3 cumplidos: la ruta carga contadores y ambas listas, el
enlace del header es solo para admin y los textos y estados vacíos están en catalán. El
criterio 4 queda pendiente del tester: `tests/T007-dashboard-view.spec.js` aún no existe.
Comprobaciones ejecutadas: `npm run build` (correcto), `npm test` (8 archivos, 50 tests en
verde) y `npm run lint` (sin incidencias).

## Problemas y pendientes

El tester debe crear y ejecutar `tests/T007-dashboard-view.spec.js` y revisar que los
selectores y textos encajen con esta vista. Sin otros pendientes.
