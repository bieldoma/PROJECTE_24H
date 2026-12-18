# 002 — Pantalla de administradores

- Plan: 004-crud-paginacion-admins
- Tarea: T002
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se creó el store `admins` con `admins`, `loading`, `error` y las acciones `fetchAdmins`, `createAdmin(email, password)` y `deleteAdmin(userId)` contra `/api/admins`. Alta y borrado recargan la lista y traducen los fallos al catalán mediante los mensajes ya presentes en `api.js`. La vista `admins-view.vue` muestra el listado de correos (sin hashes), un formulario de alta con `Correu electrònic` y `Contrasenya`, y un botón `Eliminar` por fila, deshabilitado para el propio admin y protegido con `window.confirm`. Se añadió la ruta `/admins` con `meta: { requiresAdmin: true }` y el enlace `Administradors` en la cabecera, visible solo con `authStore.isAdmin`. Estilos mínimos en `admins.css` para la fila de la lista.

## Por qué

- Los errores se centralizan en `adminsStore.error` y se muestran en un único `role="alert"`, igual que en `dashboard-view.vue`; así los tres códigos nuevos de la API llegan traducidos sin duplicar lógica en la vista.
- La comparación del admin propio ignora mayúsculas para que el botón se deshabilite aunque la sesión tenga el correo con otra casing.
- La confirmación usa `window.confirm`: es el mecanismo más pequeño y no añade un diálogo propio ni estado extra.
- No se añadió paginación, edición, búsqueda ni roles: no están en la spec de esta tarea.

## Archivos

- creado: `frontend/src/stores/admins.store.js`
- creado: `frontend/src/views/admins-view.vue`
- creado: `frontend/src/assets/admins.css`
- modificado: `frontend/src/router/index.js`
- modificado: `frontend/src/components/app-header.vue`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_implementador/002_admins-view.md`
- leído: spec 002, plan 004, `AGENTS.md`, `workflow.md`, `convenciones.md`, módulos `frontend` y `auth`, router, `api.js`, stores y vistas existentes, tests frontend existentes, commit `fd3e0e5`

## Resultado

Criterio de aceptación: código completo según la spec; un admin puede listar, crear y eliminar otros admins desde `/admins`, con textos en catalán y el borrado propio deshabilitado. `npm run lint` de frontend: sin incidencias. `npm test` de frontend: 11 archivos y 61 tests en verde (aún sin tests de T002, que escribe la tester). `npm run build` de frontend: correcto.

## Problemas y pendientes

- La tester debe escribir `tests/T002-admins-view.spec.js`. El borrado usa `window.confirm`, así que el test debe fijar `confirm` a `true` para comprobar la eliminación.
- Selectores disponibles: `#admin-email`, `#admin-password`, botón `Crear administrador`, `.admins-list__item`, `.admins-list__delete` con texto `Eliminar`, y el error en `[role="alert"]`.
- Se dejaron intactos los cambios ajenos al plan en `data/` y en `challenge-create-view.vue` y `login-view.vue`; no se incluyeron en el commit.
