# 008 — modales de retos y edición desde el listado

- Plan: 004-crud-paginacion-admins
- Tarea: T006
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-18
- Intento: mejora de T006

## Qué se hizo

Se crearon tres componentes: `app-modal.vue` (overlay accesible con cierre por «×», clic fuera y Escape, foco inicial en el diálogo), `challenge-edit-modal.vue` (formulario precargado de hashtag, data límit i material, con guardado mediante `updateChallenge`) y `challenge-delete-modal.vue` (confirmació amb el hashtag i eliminació mediante `deleteChallenge`). Los errores se muestran dentro del modal en catalán.

En el detalle del reto, «Editar repte» y «Eliminar repte» abren los modales en lugar de navegar a la vista de edición o usar `window.confirm`. Tras guardar se recarga el detalle; tras eliminar se navega a `/challenges`. También se añadió el query `{ from: 'challenge', challengeId }` a los enlaces de empresa del ganador y de la taula de vídeos.

En el listado, cada tarjeta muestra «Editar» y «Eliminar» solo para administradores. Tras guardar se recarga la página actual; tras eliminar se recarga la anterior si la página queda vacía y no es la primera. La paginación y el filtro por hashtag se mantienen.

## Por qué

El usuario pidió que las acciones de editar y eliminar ocurran dentro de la página, con el estilo de la página y sin navegación ni `window.confirm`. Se reutilizaron las clases `ds-*` y las variables de diseño existentes en lugar de añadir una librería de interfaz. Se mantuvieron la vista y la ruta de edición originales intactas para no romper flujos existentes.

## Archivos

- creado: frontend/src/components/app-modal.vue
- creado: frontend/src/components/challenge-edit-modal.vue
- creado: frontend/src/components/challenge-delete-modal.vue
- modificado: frontend/src/views/challenge-detail-view.vue
- modificado: frontend/src/views/challenge-list-view.vue
- modificado: frontend/src/assets/challenge-list.css
- leído: frontend/src/views/challenge-create-view.vue
- leído: frontend/src/views/challenge-edit-view.vue
- leído: frontend/src/stores/challenges.store.js

## Resultado

Criterio de aceptación de la mejora: cumplido. Los botones abren modales, el cierre funciona por «×», clic fuera y Escape, y la edición y el borrado están disponibles también desde el listado. Los enlaces a empresas del detalle llevan el query solicitado. `npm run lint` en `frontend/` termina sin incidencias. Los tests serán adaptados por el tester.

## Problemas y pendientes

No se añadió validación adicional de hashtag en el modal de edición: se muestra directamente el error devuelto por la API, igual que hacen las vistas de creación y edición. El tester debe ajustar los tests T006 que esperaban navegación, `window.confirm` o enlaces de empresa sin query.
