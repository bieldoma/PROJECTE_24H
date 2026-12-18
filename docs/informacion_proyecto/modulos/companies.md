# Módulo companies

## Responsabilidad

Consultar y gestionar los participantes (empresas = canales de YouTube).

## Especificación

- Las empresas las crea el módulo `youtube` durante la búsqueda; ahora tambien puede crearlas un admin.
- Alta (admin): `POST /api/companies` con `{ companyId, name, handle?, description?, thumbnailUrl? }`. `companyId` es el canal de YouTube (`youtubeChannelId`), cadena no vacia e inmutable; `name` obligatorio. Si ya existe: `409 COMPANY_ALREADY_EXISTS`. Validacion: `400 VALIDATION_ERROR`. Devuelve `201` con la empresa.
- Edicion (admin): `PUT /api/companies/:companyId` con `{ name, handle, description, thumbnailUrl }`, todos opcionales; si `name` se envia no puede quedar vacio. Conserva `companyId`, `youtubeChannelId` y `createdAt`; actualiza `updatedAt`. Inexistente: `404 NOT_FOUND`. Devuelve `200`.
- Borrado (admin): `DELETE /api/companies/:companyId` elimina la empresa de `companies.json` y todos sus vídeos de `videos.json`; conserva las demas empresas. Inexistente: `404 NOT_FOUND`. Devuelve `204` sin cuerpo.
- Las tres rutas de gestion requieren token: `401 UNAUTHORIZED` sin el.- `GET /api/companies?q=`: filtra por nombre (sin distinguir mayusculas/minusculas con `includes`) y devuelve la lista ordenada por nombre. Sin `q`, devuelve todas.
- `GET /api/companies/:companyId`: detalle basico; `404 NOT_FOUND` si no existe.
- `GET /api/companies/:companyId/detail`: detalle con la empresa, sus retos (aquellos con vídeos de la empresa y totales sumados, orden `createdAt` desc), `won` (retos con `winner.companyId` = empresa) y `wins`; `404 NOT_FOUND` si no existe.
- Una empresa es global: un `youtubeChannelId` = una empresa aunque participe en varios retos.

## API

| Metodo | Ruta | Acceso | Salida |
| --- | --- | --- | --- |
| GET | `/api/companies?q=` | publico | `200` lista || GET | `/api/companies/:companyId` | publico | `200` empresa |
| GET | `/api/companies/:companyId/detail` | publico | `200` detalle |
| POST | `/api/companies` | admin | `201` empresa |
| PUT | `/api/companies/:companyId` | admin | `200` empresa |
| DELETE | `/api/companies/:companyId` | admin | `204` sin cuerpo |

Empresa: `{ companyId, youtubeChannelId, name, handle, thumbnailUrl, description, createdAt, updatedAt }`.

Errores: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `409 COMPANY_ALREADY_EXISTS`.## Datos

`data/companies.json`. Al eliminar una empresa se borran sus vídeos de `videos.json`.

## Flujo

El publico busca empresas por nombre; el ranking de un reto las enlaza por `companyId`. El admin las crea, edita y elimina desde la interfaz.

## Permisos

Lectura publica; alta, edicion y borrado solo admin.

## Interfaz

El listado `/companies` muestra el boton "Crear empresa" solo a admins. `/companies/new` y `/companies/:companyId/edit` son el formulario de alta y edicion (con `companyId` de solo lectura en edicion). En el detalle `/companies/:companyId`, los admins ven "Editar empresa" y "Eliminar empresa"; el borrado usa el modal de confirmacion `app-modal.vue`. En los enlaces desde un reto se añade la query `?from=challenge&challengeId=<id>` y el detalle muestra "Tornar a Reptes" hacia `/challenges/<challengeId>/videos`.## Estado actual

Implementado en T005 (plan 001): listado con filtro `q`, orden por nombre, detalle y 404. Ampliado en el plan 002 con `/api/companies/:companyId/detail` (T003). Ampliado en el plan 004 con POST/PUT/DELETE (T005), formulario y botones de admin con modales (T007); tests `tests/T005-companies-crud-api.test.js` y `tests/T007-company-crud-view.spec.js`.