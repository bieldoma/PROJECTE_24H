# 014 — Tests de frontend adaptados al borrado en el hero y al rediseño de empresa y panel

- Plan: 004-crud-paginacion-admins
- Tarea: T006 / T007 / T011 e integración INT-003 (cambios en plan/005-eliminar-reto-detalle)
- Agente: tester
- Fecha: 2026-12-18
- Intento: 1

## Qué se hizo

Se adaptaron los tests de frontend que fallaban por los commits `369c3ac`, `ec7e1ca` y `94ebc6f`, y se revisó `INT-003` para que sus selectores sigan siendo válidos:

- `tests/T006-challenge-crud-view.spec.js`: en el listado, un admin ve solo «Editar» por tarjeta y ningún «Eliminar»; se eliminó el caso obsoleto de borrado desde el listado (el borrado queda cubierto en el detalle por los tests existentes). El caso público sigue comprobando que no hay acciones.
- `tests/T011-challenge-ranking-view.spec.js`: los tests de «Cercar» pulsan `.ranking-search-btn` en lugar del primer `button` (que ahora es «Eliminar repte» en sesión admin). Se añadió cobertura de las tarjetas del podio y filas de la tabla clicables hacia `/companies/:id?from=challenge&challengeId=...`, de la ausencia de `.ranking-hero__dosis` y del botón «Eliminar repte» solo admin en el hero, con modal, DELETE autenticado y navegación a `/challenges`.
- `tests/T007-dashboard-view.spec.js`: las tarjetas activas ahora muestran el material como badge `.dashboard-active-card__material` y la fecha corta `dd/mm/aa` en `.dashboard-active-card__meta`.
- `tests/T006-company-detail-view.spec.js`: se añadieron comprobaciones del hero rediseñado: descripción en `.company-hero__desc`, 3 métricas de `.company-summary` (2 retos, 1900 visites, 4 vídeos) y material como badge `.challenge-card__material` en las tarjetas podium.
- `tests/INT-003-crud-paginacion-admins.spec.js`: los selectores de descripción de empresa pasan de `.company-header__description` (retirado) a `.company-hero__desc`, en alta y edición. El resto de selectores del flujo (listado de retos, borrado desde `/challenges/:id/videos`, empresa, modales y vuelta a reptes) siguen siendo válidos.

No se modificó código de la aplicación ni se tocaron archivos ajenos dirty.

## Por qué

- `369c3ac` retiró el botón «Eliminar» del listado de retos y lo llevó al hero de la vista de ranking (`challenge-ranking-view.vue`), añadió el modal de borrado y convirtió podio y filas de clasificación en navegables a empresa.
- `ec7e1ca` rediseñó el detalle de empresa: hero azul, resumen de 3 métricas, tarjetas podium y descripción en `.company-hero__desc` (ya no `.company-header__description`).
- `94ebc6f` cambió las tarjetas de retos activos del panel a badge de material y fecha corta.

## Archivos

### Archivos de test ejecutados y comandos exactos

- `tests/T006-challenge-crud-view.spec.js`
- `tests/T006-company-detail-view.spec.js`
- `tests/T007-dashboard-view.spec.js`
- `tests/T011-challenge-ranking-view.spec.js`
- `tests/INT-003-crud-paginacion-admins.spec.js` (no lo ejecuta Vitest; solo `node --check`)

Comandos:

- `cd frontend; npm run test`
- `cd frontend; npm run lint`
- `cd backend; npm run test`
- `node --check tests/INT-003-crud-paginacion-admins.spec.js`

## Resultado

- `cd frontend; npm run test` → **15 archivos, 98/98 tests pasados**.
- `cd frontend; npm run lint` → sin incidencias.
- `node --check tests/INT-003-crud-paginacion-admins.spec.js` → OK (exit 0).
- `cd backend; npm run test` → **16 archivos, 136/137 pasados**; único fallo conocido `tests/T002-json-store.test.js` > «T002-datos iniciales de data/ existen y son JSON válido» por `data/users.json` ajeno (no tocado).

## Problemas y pendientes

- Backend mantiene el fallo conocido de `tests/T002-json-store.test.js` por `data/users.json` dirty ajeno al encargo.
- El E2E `INT-003` no se reejecutó con Playwright MCP en este encargo; solo se revisaron y actualizaron sus selectores y se validó su sintaxis con `node --check`.
- Archivos ajenos dirty (`data/*.json`, `frontend/src/views/challenge-create-view.vue`, `frontend/src/views/login-view.vue`, `.vitest/json/output.json`, `frontend/dist`) intactos y fuera del commit.
