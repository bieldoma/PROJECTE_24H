# 013 — E2E INT-003 adaptado a «Desar canvis»

- Plan: 004-crud-paginacion-admins
- Tarea: integración (plan 004)
- Agente: tester
- Fecha: 2026-12-18
- Intento: 1

## Qué se hizo

Se actualizaron los 3 localizadores de botón de guardado de `tests/INT-003-crud-paginacion-admins.spec.js` de `getByRole('button', { name: 'Guardar' })` a `getByRole('button', { name: 'Desar canvis' })` (edición de reto desde detalle, edición de reto desde listado y edición de empresa), tras el cambio de etiquetas de `9851d54 fix(T006): etiquetes en català als modals`. Se comprobó que ningún otro test usa «Guardar» para esos modales. Se reejecutó el flujo E2E completo con Playwright MCP y se pasaron las suites de frontend/backend y lint.

## Por qué

- El commit `9851d54` cambió el texto de los botones de guardar en `challenge-edit-modal.vue` y `company-detail-view.vue` a «Desar canvis»; el spec E2E usaba el nombre accesible antiguo.
- `@playwright/test` no está instalado en el proyecto, así que el flujo se ejecutó con Playwright MCP (`browser_run_code_unsafe`) contra frontend en 5173 y backend real local con `DATA_DIR` temporal, como en la ejecución anterior.

## Archivos

- modificado: `tests/INT-003-crud-paginacion-admins.spec.js` (3 localizadores «Guardar» → «Desar canvis»)
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_tester/013_int-003-e2e-desar-canvis.md`
- leído: `tests/INT-003-crud-paginacion-admins.spec.js`, `frontend/src/components/challenge-edit-modal.vue`, `frontend/src/views/company-detail-view.vue`, `docs/planes/004-crud-paginacion-admins/logs/logs_tester/012_int-003-e2e.md`

## Resultado

- `node --check tests/INT-003-crud-paginacion-admins.spec.js` → OK.
- E2E `tests/INT-003-crud-paginacion-admins.spec.js` con Playwright MCP: **PASS**. Flujo completo en verde: admins (registro inicial, alta, login de dos admins, borrado con modal y cierres ×/overlay/Escape), paginación y orden de 12 retos con filtro `#especial`, edición de reto desde detalle y listado con «Desar canvis» (PUT 200), borrado de reto con confirmación y redirección, alta/edición/borrado de empresa con «Desar canvis» y modales, y navegación reto → empresa (`?from=challenge&challengeId=ch-a4`) → reto con «Tornar a Reptes». Sin peticiones a YouTube y sin errores de consola. El backend temporal es el sembrado con 12 retos, `co-alfa` y un vídeo en `ch-a4`; `data/` real no se tocó.
- `cd frontend; npm run test` → **15 archivos, 97/97 tests pasados**.
- `cd frontend; npm run lint` → sin incidencias.
- `cd backend; npm test` → **16 archivos, 136/137 pasados**; único fallo conocido `tests/T002-json-store.test.js` > «T002-datos iniciales de data/ existen y son JSON válido» por `data/users.json` modificado fuera del plan (no tocado).
- `cd backend; npm run lint` → sin incidencias.

Criterio de aceptación: **cumplido**; E2E y suites en verde (salvo el fallo ajeno conocido de `T002-json-store`).

## Problemas y pendientes

- El cambio de los 3 localizadores de `tests/INT-003-crud-paginacion-admins.spec.js` quedó incluido en el commit `798e503 chore(plan 004): cierre` del orquestador por concurrencia antes de que el tester hiciera su commit; por eso el commit de este log (`test(INT-003)`) solo añade el log. No se reescribió historial ni se hizo push.
- Entorno restaurado: servidores locales parados, contenedores `docker compose up -d` levantados y carpeta temporal `projecte24h-e2e-003` eliminada.
- Archivos ajenos dirty (data/*.json, `challenge-create-view.vue`, `login-view.vue`, `.vitest/json/output.json`) intactos y fuera del commit.
