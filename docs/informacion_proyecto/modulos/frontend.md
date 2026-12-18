# Módulo frontend

## Responsabilidad

Interfaz web en Vue 3 (en catalán) para el administrador y para el público.

## Especificación

Rutas (Vue Router 4):

- `/` redirige a `/challenges`.
- `/challenges`: listado paginado de retos con filtro por hashtag, controles "Anterior" / "Següent" e indicador "Pàgina X de Y"; mantiene el filtro al cambiar de pagina (publico).
- `/challenges/new`: formulario crear reto (solo admin).
- `/challenges/:challengeId`: ranking del reto (publico).
- `/challenges/:challengeId/videos`: detalle con vídeos, ganador, boton "Cercar" y botones Editar/Eliminar para admin (publico).
- `/challenges/:challengeId/edit`: edicion de reto (solo admin).
- `/companies`: busqueda de empresas por nombre, con boton "Crear empresa" para admin (publico).
- `/companies/new` y `/companies/:companyId/edit`: alta y edicion de empresa (solo admin).- `/companies/:companyId`: detalle de empresa con victorias y retos; los enlaces de un reto llegan con `?from=challenge&challengeId=<id>` y muestran "Tornar a Reptes" hacia `/challenges/<challengeId>/videos` (o `/challenges` si no hay `challengeId`). Si no hay query, muestra "Tornar a Empreses" hacia `/companies`.
- `/admins`: gestion de administradores, lista y alta con borrado por modal de confirmacion (solo admin; enlace "Administradors" en la cabecera).
- `/dashboard`: panel admin con contadores; "Reptes actius" son tarjetas pequeñas enlazadas a `/challenges/:id/videos`.
- `/login`: login del admin; si no hay admin todavia, formulario de registro inicial.

Partes:

- Stores Pinia: `auth`, `admins`, `challenges` y `companies`.
- `src/services/api.js`: wrapper de `fetch` con `VITE_API_URL`, `Authorization: Bearer` y mensajes en catalan para los codigos nuevos (`EMAIL_ALREADY_EXISTS`, `CANNOT_DELETE_SELF`, `LAST_ADMIN`, `COMPANY_ALREADY_EXISTS`).- Componente reutilizable `src/components/app-modal.vue`: overlay, cierre con boton "×", clic fuera y Escape, `role=dialog` y `aria-modal`. Se usa para confirmar borrado de admin (`admins-view.vue`), editar y borrar retos desde el detalle (`challenge-edit-modal.vue`, `challenge-delete-modal.vue` en `challenge-detail-view.vue`), editar y eliminar retos desde las tarjetas del listado (`challenge-list-view.vue`) y editar y borrar empresas (`company-detail-view.vue`). Los botones Editar/Eliminar solo se muestran a admins.
- `app-header.vue`: logo Prohima (`public/prohima-logo.png`) con `<img class="brand-logo">` a la izquierda del texto "prohima". `frontend/index.html` incluye `<link rel="icon">`.
- `frontend/vitest.config.js` con `transformAssetUrls: false` para que vitest resuelva `/prohima-logo.png`.
- Todos los textos y errores visibles en catalan.## API

Consume los endpoints de `auth`, `admins`, `materials`, `challenges`, `companies` y `dashboard` (ver cada modulo).

## Datos

`localStorage`: token JWT y email del admin.

## Flujo

1. El admin entra, gestiona admins, crea y edita retos y empresas y pulsa "Cercar".
2. El publico filtra y pagina retos, ve el ranking, el detalle y busca empresas, y vuelve al reto desde la empresa.

## Permisos

Las rutas de admin se protegen en el router con la store `auth`; la seguridad real esta en el backend.

## Estado actual

Implementado en T008-T012 (plan 001) y ampliado en los planes 002 y 003. Ampliado en el plan 004: store y vista `/admins`, paginacion del listado, modales con `app-modal.vue` para edicion y borrado de retos y empresas, botones de admin en listados y detalles, navegacion reto a empresa con "Tornar a Reptes", tarjetas de retos activos en el panel, logo y favicon Prohima; tests T001-T007 de frontend y E2E `tests/INT-003-crud-paginacion-admins.spec.js` con Playwright MCP.