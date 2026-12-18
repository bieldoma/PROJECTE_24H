# Spec 005 — API de CRUD de empresas

## Objetivo

Permitir que el administrador cree, edite y elimine empresas (canales de YouTube) además de consultarlas.

## Requisitos

- `POST /api/companies` (admin, `requireAdmin`):
  - Cuerpo `{ companyId, name, handle?, description?, thumbnailUrl? }`. `companyId` es el `youtubeChannelId` (cadena no vacía) y `name` es obligatorio (cadena no vacía).
  - Si `companyId` ya existe: `409 COMPANY_ALREADY_EXISTS`. Validación: `400 VALIDATION_ERROR`.
  - Crea `{ companyId, youtubeChannelId: companyId, name, handle: handle ?? '', thumbnailUrl: thumbnailUrl ?? '', description: description ?? '', createdAt, updatedAt }` y devuelve `201` con la empresa.
- `PUT /api/companies/:companyId` (admin):
  - Cuerpo `{ name, handle, description, thumbnailUrl }`; todos opcionales, pero si `name` se envía debe ser cadena no vacía (`400 VALIDATION_ERROR`).
  - Conserva `companyId`, `youtubeChannelId` y `createdAt`; actualiza `updatedAt`.
  - `404 NOT_FOUND` si no existe; devuelve `200` con la empresa actualizada.
- `DELETE /api/companies/:companyId` (admin):
  - Elimina la empresa de `companies.json` y todos los vídeos con ese `companyId` de `videos.json`.
  - `404 NOT_FOUND` si no existe; `204` sin cuerpo.
- `401 UNAUTHORIZED` sin token en las tres rutas.
- Repositorio: `updateCompany(company)` y `deleteCompany(companyId)` en `companies.repo.js`; `deleteVideosByCompany(companyId)` en `videos.repo.js`.
- Las rutas públicas `GET /api/companies`, `GET /api/companies/:companyId` y `GET /api/companies/:companyId/detail` no cambian.

## Criterios de aceptación

- Test backend `tests/T005-companies-crud-api.test.js`: alta válida y duplicada, validaciones, edición y preservación de campos, borrado con eliminación de sus vídeos y conservación de otras empresas/vídeos, 401 y 404.
- `npm test` y `npm run lint` en verde.
