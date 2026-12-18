# 008 — Vista de administradores con modal de borrado

- Plan: 004-crud-paginacion-admins
- Tarea: T002
- Agente: tester (deepseek-v4.1-flash high)
- Fecha: 2026-12-18
- Intento: mejora de T002

## Qué se hizo

Se adaptó `tests/T002-admins-view.spec.js` al borrado mediante modal: al pulsar «Eliminar» en una fila se abre `.app-modal` con `role="dialog"`, `aria-modal="true"`, `.app-modal__dialog`, `.app-modal__title` y el email del administrador; confirmar envía `DELETE /api/admins/:userId`, cierra el modal y recarga la lista; «Cancel·lar» cierra sin llamar a la API; también se comprueba el cierre con `.app-modal__close` (`aria-label="Tancar"` y texto `×`), clic en el overlay (y que un clic dentro del diálogo no cierra) y Escape. Los errores `EMAIL_ALREADY_EXISTS`, `CANNOT_DELETE_SELF` y `LAST_ADMIN` siguen comprobados en catalán (el de borrado se muestra dentro del modal). Se mantienen la ruta/cabecera, el listado sin hashes, el alta desde el formulario y el borrado propio deshabilitado. Se eliminaron todas las expectativas sobre `window.confirm`.

## Por qué

- El borrado ya no usa `window.confirm`: `admins-view.vue` abre `<app-modal>` y muestra el error de la store dentro del modal (`deleteError`).
- Los selectores del modal son los del contrato de `app-modal.vue`; el botón de confirmar se localiza dentro del modal excluyendo `.app-modal__close` y «Cancel·lar», para no acoplarse al texto exacto del botón (es «Eliminar»).

## Archivos

- modificado: `tests/T002-admins-view.spec.js`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_tester/008_admins-view-modales.md`
- leído: `frontend/src/components/app-modal.vue`, `frontend/src/views/admins-view.vue`, `frontend/src/stores/admins.store.js`, commits `598198f`, `e3c15bc`, `f19d8ea`

## Resultado

Comando: `cd frontend; npx vitest run ../tests/T002-admins-view.spec.js` → 8/8 en verde.

Comando: `cd frontend; npm run test` → 15 archivos, 97 tests: 95 pasan y 2 fallan, ambos en `tests/T006-challenge-crud-view.spec.js` por un fallo de la aplicación documentado en el log 009 (no relacionado con T002).

Comando: `cd frontend; npm run lint` → sin incidencias.

Archivos de test ejecutados en la suite: los 15 `tests/T*.spec.js` (T001-materials-dropdown, T001-scaffold, T002-admins-view, T002-company-challenges-cards, T004-challenges-pagination-view, T005-challenge-detail-view, T006-challenge-crud-view, T006-company-detail-view, T007-company-crud-view, T007-dashboard-view, T008-auth-view, T009-challenge-list-view, T010-challenge-create-view, T011-challenge-ranking-view, T012-company-list-view).

Criterio de aceptación: cumplido para T002; modal de confirmación, cancelar, confirmar y cierres ×/overlay/Escape en verde. La suite global queda pendiente del arreglo de T006.

## Problemas y pendientes

- Los 2 fallos de `T006-challenge-crud-view.spec.js` corresponden a un bug de la app en `challenge-edit-modal.vue` y `challenge-delete-modal.vue` (ver log 009); no se tocó código de la aplicación.
