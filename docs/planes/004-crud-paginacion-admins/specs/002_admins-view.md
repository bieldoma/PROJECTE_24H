# Spec 002 — Pantalla de administradores

## Objetivo

Ofrecer al administrador una pantalla `/admins` para ver, crear y eliminar otros administradores.

## Requisitos

- Nueva ruta `/admins` con `meta: { requiresAdmin: true }` y enlace «Administradors» en la cabecera (`app-header.vue`) visible solo si `authStore.isAdmin`.
- Nuevo store Pinia `admins.store.js` con `admins`, `loading`, `error` y acciones `fetchAdmins`, `createAdmin(email, password)`, `deleteAdmin(userId)` contra `/api/admins`.
- Vista `admins-view.vue`:
  - Lista con email de cada administrador (sin mostrar hashes).
  - Formulario de alta con email y contraseña; muestra error en catalán si falla y recarga la lista al crear.
  - Botón «Eliminar» por administrador; deshabilitado en el propio admin (`authStore.email` igual al email de la fila) y con confirmación antes de borrar.
  - Mensajes y textos visibles en catalán.
- `api.js` incluye mensajes en catalán para `EMAIL_ALREADY_EXISTS`, `CANNOT_DELETE_SELF` y `LAST_ADMIN`.

## Criterios de aceptación

- Test frontend `tests/T002-admins-view.spec.js`: la vista carga y lista admins, crea uno con el formulario, elimina uno con confirmación, deshabilita el borrado propio y traduce los errores nuevos.
- `npm run test` y `npm run lint` en verde.
