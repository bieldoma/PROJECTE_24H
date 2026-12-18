# 007 — CRUD de empresas en la interfaz

- Plan: 004-crud-paginacion-admins
- Tarea: T007
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se añadieron las rutas protegidas `/companies/new` y `/companies/:companyId/edit` con `meta: { requiresAdmin: true }`, ambas apuntando a la vista nueva `company-form-view.vue`. Esa vista crea empresas con `POST /api/companies` (campos `companyId`, `name`, `handle`, `description` y `thumbnailUrl`) y navega al detalle; en edición carga `GET /api/companies/:companyId`, muestra `companyId` como solo lectura, envía `PUT /api/companies/:companyId` con los cuatro campos editables y vuelve al detalle. La validación y los errores están en catalán, reutilizando las clases `ds-*` y el diseño de `challenge-create-view.vue`.

En `company-list-view.vue` se añadió el botón «Crear empresa» solo para admin, y en `company-detail-view.vue` los botones «Editar empresa» y «Eliminar empresa» también solo para admin; el borrado pide confirmación, llama a `DELETE /api/companies/:companyId` y navega a `/companies`, mostrando errores en catalán. Se añadieron las acciones `createCompany`, `updateCompany` y `deleteCompany` a `companies.store.js`, el mensaje `COMPANY_ALREADY_EXISTS` en catalán a `api.js` y estilos mínimos para los botones en los CSS de empresas.

## Por qué

Se siguió el patrón ya existente de `challenge-create-view.vue`, `challenge-edit-view.vue` y `admins-view.vue` para no introducir estructuras nuevas: el store delega en `apiFetch` y deja que los errores lleguen a la vista, que los muestra traducidos. La distinción alta/edición se deriva de la presencia de `:companyId` en la ruta, evitando depender del nombre de ruta. El `companyId` es solo lectura en edición porque el backend no permite cambiar la identidad global del canal. Se reutilizó `challenge-create.css` para el formulario en lugar de crear otro archivo CSS. No se escribieron tests: la tester los creará al final según indicación del usuario.

## Archivos

- creado: `frontend/src/views/company-form-view.vue`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_implementador/007_companies-crud-view.md`
- modificado: `frontend/src/router/index.js`
- modificado: `frontend/src/services/api.js`
- modificado: `frontend/src/stores/companies.store.js`
- modificado: `frontend/src/views/company-list-view.vue`
- modificado: `frontend/src/views/company-detail-view.vue`
- modificado: `frontend/src/assets/company-list.css`
- modificado: `frontend/src/assets/company-detail.css`
- leído: `docs/informacion_proyecto/convenciones.md`, `docs/informacion_proyecto/modulos/frontend.md`, `docs/informacion_proyecto/modulos/companies.md`, `docs/planes/004-crud-paginacion-admins/specs/007_companies-crud-view.md`, `docs/informacion_proyecto/workflow.md`, vistas y stores relacionados, rutas y servicio de empresas del backend.

## Resultado

Criterio de aceptación: cumplido en la implementación (alta, edición y borrado de empresas desde la interfaz, solo admin). `npm run lint` y `npm run build` en verde. Los 26 tests de los archivos afectados (`T006`, `T008`, `T010`, `T012`) pasan. Los tests `T007` los escribirá la tester al final.

## Problemas y pendientes

- Sin tests propios de T007: los creará la tester, según indicación del usuario.
- `npm run test` completo muestra 2 fallos preexistentes en `tests/T009-challenge-list-view.spec.js` por los parámetros `&page=1&limit=10` que añadió una tarea anterior de paginación; no están relacionados con T007 y no se tocaron.
- Los cambios sin commitear ajenos al plan (`data/*.json`, `challenge-create-view.vue`, `login-view.vue`) se dejaron intactos y no se incluyeron en el commit.
