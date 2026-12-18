# 006 — Edición y borrado de retos en la interfaz

- Plan: 004-crud-paginacion-admins
- Tarea: T006
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Nueva ruta admin `/challenges/:challengeId/edit` (`meta.requiresAdmin`) con `challenge-edit-view.vue`: al montar carga el reto con `fetchChallenge` y los materiales con `fetchMaterials`, rellena `hashtag`, `endDate` recortada a `YYYY-MM-DD` y `material`, y valida el hashtag con el mismo criterio y mensajes en catalán que la vista de creación. El envío usa `updateChallenge` (PUT) y, si va bien, navega a `/challenges/:challengeId/videos`; los errores del backend se muestran en catalán. En `challenge-detail-view.vue`, solo con `authStore.isAdmin`, se añadieron «Editar repte» (enlace a la edición) y «Eliminar repte» (confirmación, `deleteChallenge` y navegación a `/challenges`), con errores en catalán. El store incorpora `updateChallenge` y `deleteChallenge`, con el id codificado y el mismo patrón que `createChallenge`. Un ajuste de una línea en `challenge-detail.css` permite que los botones se ajusten en móvil.

## Por qué

Se reutilizó la store, el wrapper `apiFetch` (que ya traduce códigos de error al catalán), las clases `ds-*` y las clases de estilo de `challenge-create.css` en lugar de crear componentes o CSS nuevos. El botón «Editar repte» es un `RouterLink` con aspecto de botón porque navega, y «Eliminar repte» conserva el botón «Cercar» como primero para no cambiar el comportamiento de los tests existentes del detalle. Se guarda el primer error de carga porque `fetchMaterials` limpia `store.error` al empezar, de modo que un reto inexistente sigue mostrando su mensaje. Se aplicaron `@ponytail` y CodigoBiel: cambio mínimo completo, sin dependencias, sin operadores ternarios ni funciones flecha, y comentarios en mayúsculas.

## Archivos

- creado: `frontend/src/views/challenge-edit-view.vue`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_implementador/006_challenges-crud-view.md`
- modificado: `frontend/src/router/index.js`
- modificado: `frontend/src/stores/challenges.store.js`
- modificado: `frontend/src/views/challenge-detail-view.vue`
- modificado: `frontend/src/assets/challenge-detail.css`
- leído: spec 006, plan 004, convenciones, workflow, módulos `frontend` y `challenges`, router, store de retos, vistas de creación y detalle, `api.js`, `auth.store.js`, `challenge-create.css`, `challenge-detail.css`, `main.css`, rutas/servicio de retos y tests T005/T010

## Resultado

Criterio de aceptación: cumplido en el código (edición y borrado solo admin; PUT/DELETE y navegaciones pedidas; mensajes en catalán). `npm run lint` verde y `npm run build` correcto. `npm test`: 59 de 61 pasan; los 2 fallos son preexistentes y ajenos a esta tarea (`T009-challenge-list-view.spec.js` espera la URL antigua `/challenges?hashtag=` sin `page`/`limit`, cambiada en T004). Los tests de detalle T005 siguen verdes, incluido el que pulsa el primer botón («Cercar»). No se escribieron tests, según el encargo: los creará la tester.

## Problemas y pendientes

Pendiente de la tester: `tests/T006-challenge-crud-view.spec.js` y la adaptación de `T009-challenge-list-view.spec.js` a la URL paginada de T004. Los archivos sin commitear ajenos al plan (`data/*.json`, `challenge-create-view.vue` y `login-view.vue`) se dejaron intactos y no se incluyeron en el commit.
