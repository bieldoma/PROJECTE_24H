# 010 — modales de edición y borrado de empresas

- Plan: 004-crud-paginacion-admins
- Tarea: T007
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-18
- Intento: mejora de T007

## Qué se hizo

En `company-detail-view.vue`, el botón «Editar empresa» (solo admin) abre un `<app-modal title="Editar empresa">` con el formulario preomplert: `companyId` solo lectura y editables `name`, `handle`, `description` y `thumbnailUrl`, con «Cancel·lar» y «Guardar». Guardar llama a `companiesStore.updateCompany(...)`, recarga el detalle y cierra el modal; si falla, muestra el error dentro del modal. El botón «Eliminar empresa» abre un `<app-modal title="Eliminar empresa">` de confirmación con el nombre de la empresa; al confirmar se llama a `companiesStore.deleteCompany(companyId)`, se cierra el modal y se navega a `/companies`, con el error dentro del modal si falla. Ya no se usa `window.confirm` ni se navega a `/companies/:companyId/edit` desde el detalle.

Además, el enlace «Tornar a Empreses» pasa a ser dinámico: con `?from=challenge` muestra «Tornar a Reptes» y enlaza a `/challenges/:challengeId/videos` si hay `challengeId`, o a `/challenges` si no; en cualquier otro caso mantiene `/companies` y el texto original. Se calcula con los `computed` `backTo` y `backLabel` sobre `route.query`.

## Por qué

- El mismo `app-modal.vue` que usa el otro implementador para retos se reutiliza aquí sin crearlo ni modificarlo: aporta cierre por «×», clic fuera y Escape, y los slots de contenido y footer.
- Se conservan `company-form-view.vue` y las rutas `/companies/new` y `/companies/:companyId/edit`, que siguen funcionando para el alta y para editar desde el formulario; solo cambia el acceso desde el detalle.
- La store `companies` ya lanza los errores de `updateCompany` y `deleteCompany`, así que la vista los captura en `editError`/`deleteError` y los muestra en catalán dentro del modal, sin tocar la store ni `services/api.js`.
- El botón «Guardar» se asocia al formulario con el atributo `form`, para que el footer del modal no obligue a meter el botón dentro del `form`.
- Los estilos nuevos se añaden a `company-detail.css` con las clases `ds-*` ya existentes; no hizo falta crear otro archivo.

## Archivos

- modificado: `frontend/src/views/company-detail-view.vue`
- modificado: `frontend/src/assets/company-detail.css`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_implementador/010_company-modals.md`
- leído: `frontend/src/components/app-modal.vue`, `frontend/src/stores/companies.store.js`, `frontend/src/views/company-form-view.vue`, spec 007, `workflow.md`, `convenciones.md`, tests `T007-company-crud-view.spec.js`

## Resultado

Criterio de la mejora cumplido: edición y borrado se hacen en modales con el estilo de la página, con errores visibles dentro de cada modal y enlace de retorno según el origen. `npm run lint` de frontend: `ESLint: No issues found`. Los tests `T007` actuales aún esperan un enlace `<a>` a `/companies/co1/edit` y `window.confirm`, así que la tester debe adaptarlos a los modales y al nuevo comportamiento del enlace de retorno.

## Problemas y pendientes

- La tester debe reescribir los casos de `T007-company-crud-view.spec.js` que usaban `confirm` y el enlace de edición; conviene añadir un caso para `?from=challenge` con y sin `challengeId`.
- No se añadió validación propia en el modal de edición: el campo «Nom» es `required` y el backend ya valida los datos, igual que en el formulario de alta.
- Los seis archivos ajenos al plan modificados en el working tree (`data/*.json`, `challenge-create-view.vue`, `login-view.vue`) se dejaron intactos y no se incluyeron en el commit.
