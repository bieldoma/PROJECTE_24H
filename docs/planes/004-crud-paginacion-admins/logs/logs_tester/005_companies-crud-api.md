# 005 — API de CRUD de empresas

- Plan: 004-crud-paginacion-admins
- Tarea: T005
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se escribió `tests/T005-companies-crud-api.test.js` cubriendo: alta válida con valores por defecto y con todos los campos opcionales; duplicado `409 COMPANY_ALREADY_EXISTS`; validaciones de `companyId`, `name` y opcionales con `400 VALIDATION_ERROR`; edición completa y parcial conservando `companyId`, `youtubeChannelId` y `createdAt` y actualizando `updatedAt`; validación de `name` y opcionales en edición; `404 NOT_FOUND` en PUT y DELETE; borrado `204` de la empresa y solo sus vídeos, conservando otras empresas, vídeos y retos; `401 UNAUTHORIZED` sin token o con token inválido en POST, PUT y DELETE; y rutas públicas GET sin cambios.

## Por qué

- Se sembró el admin en el `DATA_DIR` temporal para `requireAdmin` y se usan fixtures de dos empresas y tres vídeos para comprobar que el borrado no elimina datos de otras empresas.
- Se incluyó el caso de actualización parcial porque la spec permite enviar cualquiera de los cuatro campos editables y exige conservar los no enviados.

## Archivos

- creado: `tests/T005-companies-crud-api.test.js`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_tester/005_companies-crud-api.md`
- leído: spec 005, plan 004, `workflow.md`, `convenciones.md`, log del implementador 005, `companies.route.js`, `companies.service.js`, `companies.repo.js`, `videos.repo.js`, `validation.js`

## Resultado

Comando: `cd backend; npx vitest run ../tests/T005-companies-crud-api.test.js`

Resultado: 9/9 tests en verde.

Suite completa de backend (`cd backend; npm test`): 136/137 pasan. Único fallo: `tests/T002-json-store.test.js` > «T002-datos iniciales de data/ existen y son JSON válido», por los cambios sin commitear ajenos al plan en `data/users.json` (no tocado).

Criterio de aceptación: cumplido; tests de T005 en verde.

## Problemas y pendientes

- Ninguno de T005. Persiste el fallo ajeno de `T002-json-store`.
