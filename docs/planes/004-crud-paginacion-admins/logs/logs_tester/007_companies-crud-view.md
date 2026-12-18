# 007 — CRUD de empresas en la interfaz

- Plan: 004-crud-paginacion-admins
- Tarea: T007
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se escribió `tests/T007-company-crud-view.spec.js` cubriendo: rutas `/companies/new` y `/companies/:companyId/edit` con `meta.requiresAdmin`; alta con `POST /api/companies` y navegación al detalle; validación local y error `COMPANY_ALREADY_EXISTS` traducido al catalán; edición con carga previa, `companyId` de solo lectura, `PUT /api/companies/:companyId` sin `companyId` y vuelta al detalle; botón «Crear empresa» en el listado solo para admin; botones «Editar empresa» y «Eliminar empresa» en el detalle solo para admin; borrado con confirmación que envía `DELETE` y navega a `/companies`, cancelación sin `DELETE` y error mostrado en catalán.

## Por qué

- Se montaron las vistas con el router real en memoria y `fetch` mockeado, siguiendo los tests de detalle y listado de empresas existentes.
- Se comprobaron los botones de admin con y sin token en la misma prueba para verificar que el rol público no los ve.

## Archivos

- creado: `tests/T007-company-crud-view.spec.js`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_tester/007_companies-crud-view.md`
- leído: spec 007, plan 004, `workflow.md`, `convenciones.md`, log del implementador 007, `company-form-view.vue`, `company-list-view.vue`, `company-detail-view.vue`, `companies.store.js`, `api.js`, router y tests frontend existentes

## Resultado

Comando: `cd frontend; npx vitest run ../tests/T007-company-crud-view.spec.js`

Resultado: 8/8 tests en verde.

Suite completa final de frontend (`cd frontend; npm run test`): 15 archivos, 85/85 tests en verde.

Suite completa final de backend (`cd backend; npm test`): 16 archivos, 136/137 tests en verde. Único fallo: `tests/T002-json-store.test.js` > «T002-datos iniciales de data/ existen y son JSON válido»:

```
AssertionError: expected [ { …(4) } ] to deeply equal []
- Expected: []
+ Received: [ { userId: '9aca32c7-c4bf-4754-b940-8f79ba9dc6d0', email: 'admin@prohima.cat', passwordHash: '$2b$10$...', createdAt: '2026-12-18T08:16:17.009Z' } ]
tests/T002-json-store.test.js:258:58
```

Causa: `data/users.json` tiene cambios sin commitear ajenos al plan (un admin registrado por un proceso externo), no tocados ni incluidos en ningún commit. En esta ejecución los tests de snapshot de `data/` real (`T002 no modifica data/ real`, `T007 no modifica data/ real`) sí pasaron; pueden fallar si un proceso externo escribe en `data/` durante la suite (hay un servidor de desarrollo escuchando en 3000/5173).

Lint: `cd backend; npm run lint` sin incidencias; `cd frontend; npm run lint` sin incidencias.

Criterio de aceptación: cumplido; tests de T007 en verde.

## Problemas y pendientes

- Queda el fallo de `T002-json-store` por `data/users.json` ajeno al plan; no se tocó ni se incluyó en commits.
- Pendiente el E2E `INT-003` con Playwright MCP, que se encargará aparte.
