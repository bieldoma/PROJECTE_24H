# 005 — API de CRUD de empresas

- Plan: 004-crud-paginacion-admins
- Tarea: T005
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Backend: nuevas rutas admin `POST /api/companies`, `PUT /api/companies/:companyId` y `DELETE /api/companies/:companyId` con `requireAdmin`, que delegan en `createCompanyRecord`, `updateCompanyRecord` y `deleteCompanyRecord`. El alta valida `companyId` y `name` como texto no vacío (`400 VALIDATION_ERROR`), rechaza duplicados (`409 COMPANY_ALREADY_EXISTS`), guarda `youtubeChannelId = companyId`, opcionales por defecto `''` y `createdAt`/`updatedAt` ISO, y responde `201`. La edición valida `name` solo si se envía, sobrescribe únicamente los campos presentes, conserva `companyId`, `youtubeChannelId` y `createdAt`, actualiza `updatedAt` y responde `200`; sin empresa responde `404 NOT_FOUND`. El borrado elimina la empresa y sus vídeos, responde `204` sin cuerpo y `404` si no existe. Sin token, las tres rutas responden `401 UNAUTHORIZED`. Repositorio: `updateCompany` y `deleteCompany` en `companies.repo.js`, `deleteVideosByCompany` en `videos.repo.js`. Las rutas `GET` públicas no se tocaron.

## Por qué

Se reutilizó `upsertCompany` para el alta (tras comprobar el duplicado) en vez de crear una función nueva, y se siguió el patrón ya existente en `challenges` para repositorios, servicios, rutas, `HttpError` y timestamps. La validación vive en el servicio para que las rutas sigan sin lógica de negocio, y los opcionales se validan como texto en la frontera de confianza. El borrado quita primero los vídeos para no dejar referencias huérfanas al canal. Se aplicó `@ponytail` y CodigoBiel: sin dependencias ni abstracciones nuevas, sin operadores ternarios y sin funciones flecha; comentarios en mayúsculas.

## Archivos

- modificado: `backend/src/modules/companies/companies.route.js`
- modificado: `backend/src/modules/companies/companies.service.js`
- modificado: `backend/src/modules/companies/companies.repo.js`
- modificado: `backend/src/modules/youtube/videos.repo.js`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_implementador/005_companies-crud-api.md`
- leído: spec 005, convenciones, módulo `companies`, workflow, rutas/servicios/repos de `companies` y `challenges`, `validation.js`, `http-error.js`, `error-handler.js`, `auth.middleware.js`, `index.js`, `json-store.js`, `env.js` y helpers de test

## Resultado

Criterio de aceptación: cumplido en el código (alta, duplicado, validaciones, edición con preservación de campos, borrado con vídeos, 401 y 404). `npm run lint` verde en backend. Autocomprobación con `supertest` y `assert` sobre un `DATA_DIR` temporal: correcta en 401 sin token, 400, 409, 201 con valores por defecto, 200 con preservación de `createdAt`, 404, 204 con borrado de vídeos propios y conservación de los ajenos, y las tres rutas `GET` públicas. No se escribieron tests, según el encargo. No se ejecutó `npm test` completo: hay fallos preexistentes documentados y dependería de los cambios sin commitear que debían dejarse intactos.

## Problemas y pendientes

Ninguno de la tarea. Los archivos sin commitear ajenos al plan (`data/*.json`, `challenge-create-view.vue` y `login-view.vue`) se dejaron intactos y no se incluyeron en el commit. Pendiente: la tester escribe `tests/T005-companies-crud-api.test.js` y adapta los tests que haga falta al final del plan.
