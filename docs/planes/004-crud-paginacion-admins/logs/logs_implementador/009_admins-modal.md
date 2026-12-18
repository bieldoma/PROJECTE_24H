# 009 — modal de borrado de administradores

- Plan: 004-crud-paginacion-admins
- Tarea: T002
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-18
- Intento: mejora de T002

## Qué se hizo

Se sustituyó el `window.confirm` de `admins-view.vue` por un `<app-modal title="Eliminar administrador">` de confirmación: muestra el correo del administrador seleccionado y los botones «Cancel·lar» y «Eliminar». El modal se cierra con la «×», con un clic fuera o con Escape, según el contrato del componente importado. Al confirmar se llama a `adminsStore.deleteAdmin(userId)`; si la store no deja error, se cierra el modal y la lista ya queda refrescada por la propia store. Si hay error, se muestra dentro del modal con `role="alert"`. El formulario de alta, el listado y el borrado deshabilitado del propio administrador se mantienen igual.

## Por qué

- `app-modal.vue` lo crea otro implementador en paralelo: se importa desde `../components/app-modal.vue` sin crear ni modificar ese archivo, para no solapar trabajos.
- `deleteAdmin` ya captura el error en `adminsStore.error` y ya vuelve a cargar la lista, así que no se modifica la store ni se duplica la petición: la vista solo comprueba `error` tras la llamada.
- Los estilos nuevos son `scoped` en la propia vista y reutilizan `ds-*`; el footer ya lo distribuye el modal, así que no se añadió un contenedor extra.

## Archivos

- modificado: `frontend/src/views/admins-view.vue`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_implementador/009_admins-modal.md`
- leído: `frontend/src/components/app-modal.vue`, `frontend/src/stores/admins.store.js`, spec 002, `workflow.md`, `convenciones.md`, tests `T002-admins-view.spec.js`

## Resultado

Criterio de la mejora cumplido: el borrado se confirma en un modal con el estilo de la página, muestra el error en catalán dentro del modal y no usa `window.confirm`. `npm run lint` de frontend: `ESLint: No issues found`. No se adaptaron los tests: la tester debe cambiar los casos que fijaban `window.confirm` a `true`/`false` para usar los botones del modal.

## Problemas y pendientes

- Los tests `T002-admins-view.spec.js` siguen esperando `window.confirm`; la tester debe adaptarlos a `.app-modal` y a los botones «Cancel·lar»/«Eliminar».
- Tras un error de borrado, el mensaje aparece tanto en la alerta previa de la página como en la del modal, porque la store conserva `error`; no se tocó ese comportamiento existente.
- Los seis archivos ajenos al plan modificados en el working tree (`data/*.json`, `challenge-create-view.vue`, `login-view.vue`) se dejaron intactos y no se incluyeron en el commit.
