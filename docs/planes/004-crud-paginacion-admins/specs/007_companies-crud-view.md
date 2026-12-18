# Spec 007 — CRUD de empresas en la interfaz

## Objetivo

Que el administrador pueda crear, editar y eliminar empresas desde la interfaz.

## Requisitos

- Rutas con `meta: { requiresAdmin: true }`: `/companies/new` y `/companies/:companyId/edit`, con la vista `company-form-view.vue`:
  - En alta: campos `companyId` (canal de YouTube), `name`, `handle`, `description` y `thumbnailUrl`; envía `POST /api/companies` y navega al detalle `/companies/:companyId`.
  - En edición: carga `GET /api/companies/:companyId`, muestra `companyId` como solo lectura, permite editar `name`, `handle`, `description` y `thumbnailUrl`, envía `PUT /api/companies/:companyId` y vuelve al detalle.
  - Validación y mensajes de error en catalán.
- En `company-list-view.vue`, si `authStore.isAdmin`: botón «Crear empresa» que enlaza a `/companies/new`.
- En `company-detail-view.vue`, si `authStore.isAdmin`:
  - Botón «Editar empresa» que enlaza a `/companies/:companyId/edit`.
  - Botón «Eliminar empresa» con confirmación; llama a `DELETE /api/companies/:companyId` y, al terminar, navega a `/companies`.
- `companies.store.js`: acciones `createCompany(data)`, `updateCompany(companyId, data)` y `deleteCompany(companyId)`.
- `api.js`: mensaje en catalán para `COMPANY_ALREADY_EXISTS`.

## Criterios de aceptación

- Test frontend `tests/T007-company-crud-view.spec.js`: alta con POST y navegación; edición rellenada y con PUT; botones de admin visibles solo para admin; eliminar con confirmación, DELETE y navegación a `/companies`.
- `npm run test` y `npm run lint` en verde.
