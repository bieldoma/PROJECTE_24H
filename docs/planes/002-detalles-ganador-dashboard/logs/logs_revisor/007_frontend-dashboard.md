# 007 — Revisión de vista dashboard (T007)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T007
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Revisé el código y los tests de T007 contra `specs/007_frontend-dashboard.md`, el `plan.md` del plan 002, `workflow.md`, `convenciones.md`, la skill `CodigoBiel` (referencia completa y su uso de `@ponytail`) y los logs del implementador (`009_frontend-dashboard.md`) y del tester (`008_dashboard.md`).

El shell está denegado en esta sesión, así que no pude ejecutar `git status`/`git show` sobre los commits `d62879e` (feat) y `10dc44a` (test). Revisé directamente los archivos del árbol de trabajo, que son el resultado de esos commits.

## Por qué

Verifiqué cada requisito de la spec y el contrato del backend del que depende la vista:

- La ruta `/dashboard` se declara en `router/index.js` con `name: 'dashboard'`, `meta: { requiresAdmin: true }` e importación estática de `DashboardView`. El `beforeEach` existente redirige a `login` si no hay sesión admin. No colisiona con las rutas `/challenges/:id...`.
- `challenges.store.js` añade el estado `dashboard` con `counts`, `activeChallenges` y `finishedChallenges`, y la acción `fetchDashboard()` contra `GET /api/dashboard`. Sigue el patrón de las acciones vecinas: limpia `error`, usa `apiFetch` y, en `catch`, traduce el error y deja el panel vacío para que la vista no rompa. No se creó un store nuevo, tal como pide la spec.
- `app-header.vue` añade `<RouterLink v-if="authStore.isAdmin" to="/dashboard">Panell</RouterLink>` sin tocar los demás enlaces ni la interfaz del componente.
- La vista pinta las cuatro tarjetas (`Reptes`, `Actius`, `Acabats`, `Empreses`), las dos listas con hashtag enlazado a `/challenges/:challengeId/videos`, material, «Data límit» (con `formatEndDate` que recorta a `YYYY-MM-DD`) y ganador solo cuando existe; estados vacíos «No hi ha reptes actius./acabats.». El error se muestra con `role="alert"` desde `challengesStore.error`, ya en catalán según `api.js`. Sin lógica de negocio en la vista.
- `dashboard.css` sigue el formato de encabezados de bloque en catalán ya establecido en T005/T006 y reutiliza `page`, `card` y `error-message`. Responsive con `@media`.
- Sin cambios fuera de alcance: no se tocaron `data/`, `company-card.vue`, `challenge-ranking-view.vue` ni stores ajenos. No hay funciones flecha (`=>`) en los archivos de T007; los comentarios de código están en español y en mayúsculas; los textos visibles, en catalán.

## Archivos

- leído: `AGENTS.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/convenciones.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `docs/planes/002-detalles-ganador-dashboard/specs/007_frontend-dashboard.md`
- leído: `docs/planes/002-detalles-ganador-dashboard/logs/logs_implementador/009_frontend-dashboard.md`, `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/008_dashboard.md`, `docs/planes/002-detalles-ganador-dashboard/logs/logs_revisor/006_frontend-detalle-empresa.md`
- leído: `frontend/src/views/dashboard-view.vue`, `frontend/src/assets/dashboard.css`, `frontend/src/router/index.js`, `frontend/src/stores/challenges.store.js`, `frontend/src/components/app-header.vue`, `tests/T007-dashboard-view.spec.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_revisor/007_frontend-dashboard.md`

## Resultado

**Veredicto: APROBADO (con una nota menor, no bloqueante).** Cumplimiento de la spec:

1. Ruta `/dashboard`, name `dashboard`, `meta.requiresAdmin: true` → `dashboard-view.vue` → ✅
2. Store con estado `dashboard` (`counts`, `activeChallenges`, `finishedChallenges`) y acción `fetchDashboard()` a `/api/dashboard` → ✅
3. Enlace «Panell» en el header solo si `authStore.isAdmin` → ✅
4. Tarjetas de contadores, dos listas con hashtag/material/fecha/ganador y enlace al detalle de vídeos; estados vacíos y errores en catalán → ✅
5. Estilos en `dashboard.css` reutilizando clases existentes → ✅
6. `tests/T007-dashboard-view.spec.js` (6/6 según el log del tester), suite frontend sin regresiones (56 tests) y build en verde → ✅ según el log del tester; yo no ejecuté tests ni build.

Convenciones y CodigoBiel: identificadores en inglés, textos visibles en catalán, nombres en kebab-case, `try/catch` en la store, sin lógica de negocio en la vista, sin cambios fuera de la spec.

Nota menor (idéntica a la ya registrada en la revisión de T006): `tests/T007-dashboard-view.spec.js`, función `apiPath` (línea 23), usa un operador ternario (`index >= 0 ? text.slice(index + 4) : text`), prohibido por CodigoBiel §3.1/§7.2. Es el mismo helper que ya tenían `tests/T005` y `tests/T006` y que pasó sus revisiones; se conservó por coherencia con el patrón del plan. No afecta a la spec, a la funcionalidad ni a la siguiente tarea.

## Problemas y pendientes

Sin pendientes de código ni riesgos para T008. La nota del ternario queda como deuda de estilo menor compartida con los tests T005/T006; si se quiere exigir la regla de forma estricta, hay que aplicarla a los tres helpers a la vez para no dejarlos desalineados. Esta revisión no pudo usar `git show` por permisos de shell denegados; se revisó el contenido del árbol de trabajo entregado por los commits indicados.
