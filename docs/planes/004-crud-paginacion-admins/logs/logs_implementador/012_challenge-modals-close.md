# 012 — propagación del cierre de los modales de retos

- Plan: 004-crud-paginacion-admins
- Tarea: T006
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-18
- Intento: arreglo de T006 (dos fallos reportados por el tester)

## Qué se hizo

Se añadió `@close="$emit('close')"` a los componentes `<app-modal>` de `challenge-edit-modal.vue` y `challenge-delete-modal.vue`. Así el evento `close` emitido por `app-modal.vue` (botón «×», clic en el overlay y Escape) llega a la vista que abrió el modal. Se comprobó que los botones «Cancel·lar» ya emitían `close` directamente, por lo que no hicieron falta cambios adicionales.

## Por qué

`app-modal.vue` emitía `close` correctamente, pero los dos modales de retos no lo reemitían hacia su padre, así que la vista no podía cerrarlos. La corrección se hace en el punto donde se consume el componente, sin modificar el contrato de `app-modal.vue` ni el comportamiento de guardado y borrado.

## Archivos

- modificado: frontend/src/components/challenge-edit-modal.vue
- modificado: frontend/src/components/challenge-delete-modal.vue
- creado: docs/planes/004-crud-paginacion-admins/logs/logs_implementador/012_challenge-modals-close.md
- leído: frontend/src/components/app-modal.vue

## Resultado

Criterio de aceptación: cumplido. `npm run lint` en `frontend/` termina sin incidencias y `npx vitest run tests/T006-challenge-crud-view.spec.js` pasa con 1 archivo y 12 tests correctos. No se modificó ningún test ni archivo ajeno.

## Problemas y pendientes

Sin pendientes para este arreglo.
