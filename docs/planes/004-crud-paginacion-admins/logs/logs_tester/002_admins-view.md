# 002 — Pantalla de administradores

- Plan: 004-crud-paginacion-admins
- Tarea: T002
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se escribió `tests/T002-admins-view.spec.js` con tests de la ruta `/admins` protegida y el enlace «Administradors» de la cabecera solo para admin; listado de administradores sin hashes y con textos en catalán; alta desde el formulario con recarga de la lista; borrado con confirmación (cancelado y aceptado); borrado propio deshabilitado; y traducción al catalán de `EMAIL_ALREADY_EXISTS`, `CANNOT_DELETE_SELF` y `LAST_ADMIN`.

## Por qué

- Se mockeó `window.confirm` con `vi.stubGlobal('confirm', ...)` para cubrir tanto la cancelación como la confirmación del borrado, tal como indica el log del implementador.
- Se usa el store real con `fetch` mockeado, siguiendo el patrón de `T008-auth-view.spec.js`, para verificar también las rutas, cabeceras y recarga tras alta/borrado.

## Archivos

- creado: `tests/T002-admins-view.spec.js`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_tester/002_admins-view.md`
- leído: spec 002, plan 004, `workflow.md`, `stack.md`, `convenciones.md`, log del implementador 002, `admins-view.vue`, `admins.store.js`, `app-header.vue`, router y tests frontend existentes

## Resultado

Comando: `cd frontend; npx vitest run ../tests/T002-admins-view.spec.js`

Resultado: 6/6 tests en verde.

Suite completa de frontend (`cd frontend; npm run test`): 65/67 pasan. Quedan 2 fallos esperados por el contrato paginado que se adapta en T004 (`tests/T009-challenge-list-view.spec.js` > «T009-lista mostra els retos amb targeta i enllaç al ranking» y «T009-filtre consulta la API amb el hashtag i actualitza la llista»).

Criterio de aceptación: cumplido; tests de T002 en verde.

## Problemas y pendientes

- `tests/T009-challenge-list-view.spec.js` se adapta en T004 según la spec 004.
