# 001 — Revisión del plan 004 (T001–T007 y extras)

- Plan: 004-crud-paginacion-admins
- Tarea: T001, T002, T003, T004, T005, T006, T007 y extras pedidos por el usuario
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: revisión global (no aplica el contador de 3)

## Qué se hizo

Revisé contra las specs 001–007, el plan y `convenciones.md` los trece commits de la rama `plan/004-crud-paginacion-admins`: `fd3e0e5` (T001), `1e9cf29` (T002), `9bbc5ae` (T003), `68d6a6c` (T004), `71f97c7` (T005), `fb2c290` (T006), `1d58f25` (T007) y los extras `598198f`, `41a1b15`, `e3c15bc`, `f19d8ea`, `be3cd03` y `8de630e`. También leí los doce logs del implementador. El shell estaba denegado en este subagente, así que los `git show` se obtuvieron mediante una sesión auxiliar que escribió la salida en `C:\Users\bield\AppData\Local\Temp\opencode\review004u\` (fuera del repo). No se leyeron los archivos sin commitear (`data/*.json`, `challenge-create-view.vue`, `login-view.vue`, `vitest.config.js`, `.vitest/json/output.json`). No se ejecutaron tests.

## Por qué

El objetivo era verificar el criterio de la tabla de `plan.md`, las reglas de admin, la paginación, los borrados en cascada, la inmutabilidad de `companyId`, los textos en catalán y que no se tocara nada fuera de alcance, sin duplicar el trabajo del tester.

## Archivos

- leído: `docs/planes/004-crud-paginacion-admins/plan.md`, `specs/001` a `specs/007`
- leído: `AGENTS.md`, `docs/informacion_proyecto/convenciones.md`, `docs/informacion_proyecto/workflow.md`
- leído: skill `CodigoBiel` y su referencia completa
- leído: logs `logs_implementador/001` a `012`
- leído: salida de `git show` de los trece commits indicados
- creado: este log (sin commit)

## Resultado

Veredicto global: **aprobada con notas**. Veredicto por tarea:

| Tarea | Commit | Veredicto |
| --- | --- | --- |
| T001 | `fd3e0e5` | VÁLIDO |
| T002 | `1e9cf29` | VÁLIDO |
| T003 | `9bbc5ae` | VÁLIDO |
| T004 | `68d6a6c` | VÁLIDO |
| T005 | `71f97c7` | VÁLIDO |
| T006 | `fb2c290` | VÁLIDO |
| T007 | `1d58f25` | VÁLIDO |
| Extras | `598198f`, `41a1b15`, `e3c15bc`, `f19d8ea`, `be3cd03`, `8de630e` | VÁLIDOS con nota |

Comprobaciones que pasan:

- T001: `GET/POST/DELETE /api/admins` con `requireAdmin`, lista sin hashes ordenada por `createdAt` y `email`, validación de email y contraseña (mínimo 8), duplicado insensible a mayúsculas con `EMAIL_ALREADY_EXISTS`, bcrypt 10 rondas, UUID, `404/409 CANNOT_DELETE_SELF/409 LAST_ADMIN`, `requireAdmin` comprueba `findUserById` (el admin eliminado pierde el acceso) y `POST /auth/register` intacto con `ADMIN_ALREADY_EXISTS`. Los tres códigos nuevos se traducen al catalán en `api.js`.
- T002: ruta `/admins` con `meta.requiresAdmin`, enlace «Administradors» solo para admin, store con los tres campos y acciones pedidas, alta con recarga, borrado propio deshabilitado y confirmación (después sustituida por modal a petición del usuario).
- T003: `PUT` valida igual que la creación, conserva `challengeId`, `createdBy`, `createdAt`, `lastSearchAt` y `winner`, responde `200`; `DELETE` borra el reto y sus vídeos, conserva empresas, responde `204`, con `401/404`.
- T004: respuesta `{ items, total, page, limit, totalPages }`, `page=1`/`limit=10`/máximo 50, `400` en parámetros inválidos, filtro antes de ordenar, activos por `endDate` ascendente y caducados descendente con empates por `createdAt` descendente y `challengeId` ascendente, ganador resuelto solo en la página, store y vista con «Anterior»/«Següent», «Pàgina X de Y» y vuelta a la página 1 al filtrar. `getChallenges()` se conserva para el dashboard.
- T005: `POST/PUT/DELETE /api/companies` con `requireAdmin`, `COMPANY_ALREADY_EXISTS`, opcionales por defecto `''`, `companyId`/`youtubeChannelId`/`createdAt` conservados en la edición, borrado de la empresa y sus vídeos, `401/404`; las rutas `GET` públicas no cambian.
- T006: ruta y vista de edición con `requiresAdmin`, carga de reto y materiales, `endDate` recortada, `PUT` y navegación al detalle; botones de edición y borrado solo para admin.
- T007: rutas `/companies/new` y `/companies/:companyId/edit` protegidas, `companyId` solo lectura en edición, alta/edición/borrado solo para admin, mensaje `COMPANY_ALREADY_EXISTS` en catalán.
- Extras: modales con cierre por «×», clic fuera y Escape; query `?from=challenge` y enlace de retorno dinámico; tarjetas enlazadas en el panel; logo y favicon. CodigoBiel: no aparece ninguna función flecha (`=>`) ni operador ternario en ningún diff; los `??` y `?.` son coalescencia y encadenamiento opcional, permitidos. Ningún commit incluye tests ni archivos de `data/`.

Incumplimientos leves (no bloquean):

1. `frontend/src/components/challenge-edit-modal.vue:84` y `frontend/src/views/company-detail-view.vue:288`: el botón de guardar dice «Guardar», forma española donde el resto de la interfaz usa «Desar canvis» (`challenge-edit-view.vue`, `company-form-view.vue`). `convenciones.md` exige interfaz en catalán. En el primer caso lo introduce `598198f` y en el segundo `f19d8ea`.
2. `frontend/src/components/app-modal.vue` (`598198f`): el diálogo tiene `role="dialog"`, `aria-modal`, foco inicial, Escape y cierre por overlay, pero no atrapa el foco ni lo devuelve al cerrar. No está en la spec, pero `CodigoBiel` §7.8 pide navegación por teclado accesible en elementos interactivos. Riesgo bajo.

## Problemas y pendientes

- `be3cd03` toca `dashboard-view.vue` y `dashboard.css`, módulo que `plan.md` excluía explícitamente del alcance. Está justificado en el log del implementador como petición directa del usuario, así que se acepta como ampliación de alcance documentada; el orquestador debe reflejarlo en el cierre del plan.
- `e3c15bc` deja el error de borrado tanto en la alerta de la página como dentro del modal porque la store conserva `error`; el propio log lo señala. Es cosmético y no rompe la spec.
- En `admins.service.js` (T001) se comprueba `LAST_ADMIN` antes que `CANNOT_DELETE_SELF`: con un solo administrador el borrado propio devuelve `LAST_ADMIN`. El orden está justificado en el log y satisface ambos códigos de la spec.
- El tester debe confirmar que los tests adaptados a modales y a la respuesta paginada quedan en verde; esta revisión no ejecuta tests.
