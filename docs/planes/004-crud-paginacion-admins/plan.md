# Plan 004 — CRUD de retos y empresas, paginación y múltiples administradores

estado: en curso

## Alcance

1. **Múltiples administradores**: el primer administrador se registra como hasta ahora (solo si `users.json` está vacío). Un administrador autenticado puede listar, crear y eliminar otros administradores. No hay registro público abierto. No se puede eliminar a uno mismo ni al último administrador.
2. **CRUD de retos**: además de crear y leer (ya existe), el administrador puede editar `hashtag`, `endDate` y `material` de un reto y eliminarlo. Al eliminar un reto se eliminan también sus vídeos; las empresas se conservan.
3. **CRUD de empresas**: el administrador puede crear, editar y eliminar empresas. `companyId` (canal de YouTube) es la clave y no se modifica. Al eliminar una empresa se eliminan también sus vídeos.
4. **Paginación y ordenación de retos**: `GET /api/challenges` pasa a devolver `{ items, total, page, limit, totalPages }` (por defecto `page=1`, `limit=10`, máximo `50`). Primero los retos activos ordenados por `endDate` ascendente (el que termina antes, primero); después los caducados por `endDate` descendente (el caducado más reciente, primero). El filtro `hashtag` se aplica antes de paginar. La vista de retos muestra controles de página anterior/siguiente.

Fuera de alcance: búsqueda automática o programada en YouTube, base de datos, edición de datos de perfil de administrador, historial de cambios, papelera o borrado lógico, cambios en el módulo `dashboard` y cambios en los planes 001, 002 y 003.

## Planes anteriores afectados

No se reabren; solo se actualizan los módulos y tests que cambian de contrato:

- [Plan 001 — prototipo inicial](../001-prototipo-inicial/plan.md): creó `auth`, `challenges`, `companies` y la vista de retos. Se amplían sus endpoints y la vista.
- [Plan 002 — detalles ganador-dashboard](../002-detalles-ganador-dashboard/plan.md): añadió test de listado de retos con ganador (`tests/T002-challenge-winner.test.js`), que debe adaptarse a la respuesta paginada.
- [Plan 003 — mejoras UI](../003-mejoras-ui/plan.md): sin cambios de alcance; sus tests no se modifican salvo lo indicado en T004.

## Decisiones y supuestos

- Los endpoints de administración van en `/api/admins` (GET lista, POST crea, DELETE elimina) y se montan en `backend/src/index.js`.
- `requireAdmin` comprueba que el usuario del JWT sigue existiendo en `users.json`; un administrador eliminado pierde el acceso con su token actual.
- Códigos de error nuevos: `409 EMAIL_ALREADY_EXISTS`, `409 CANNOT_DELETE_SELF`, `409 LAST_ADMIN`, `409 COMPANY_ALREADY_EXISTS`. Se mantienen `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`.
- `PUT /api/challenges/:challengeId` recibe `{ hashtag, endDate, material }` y valida igual que la creación; conserva `challengeId`, `createdBy`, `createdAt`, `lastSearchAt` y `winner`.
- `POST /api/companies` recibe `{ companyId, name, handle?, description?, thumbnailUrl? }`; `companyId` es el `youtubeChannelId`. `PUT /api/companies/:companyId` edita `name`, `handle`, `description` y `thumbnailUrl` (todos opcionales, pero `name` si se envía no puede quedar vacío).
- Los borrados son físicos (no hay campo `deletedAt`).
- Un reto está activo si `endDate` es posterior al instante actual; si es igual o anterior, está caducado.
- Empates de ordenación: `createdAt` descendente y, si persiste, `challengeId` ascendente.
- Las vistas de retos y empresas usan `ds-*` existentes; no se añade librería de UI.

## Rama y flujo del orquestador

- Rama del plan: `plan/004-crud-paginacion-admins`, creada desde `dev`. Bootstrap solo crea la rama y este plan; no toca `dev` ni `main`.
- El orquestador toma esta rama y ejecuta las tareas T001 a T007 en orden: por cada tarea encarga al implementador (código + commit), al tester (tests + commit) y al revisor; después consulta el CI. Los fallos siguen `docs/informacion_proyecto/workflow.md`.
- Al terminar todas las tareas, el tester escribe y ejecuta `tests/INT-003-crud-paginacion-admins.spec.js` con Playwright MCP; si falla, se aplica la sección «Fallos».
- Cierre: el orquestador actualiza los módulos y `memoria.md`, marca el plan como `completado`, hace el commit `chore(plan 004): cierre`, consulta el CI y abre el PR de `plan/004-crud-paginacion-admins` a `dev` según `.opencode/skills/github-24h/SKILL.md`. No hace merge a `main` ni push a `dev` o `main`.
- No se crean ramas de tarea; todo el trabajo del plan va en `plan/004-crud-paginacion-admins`.

## Archivos a crear o modificar

Backend:

- `backend/src/index.js` — montar `adminsRouter`.
- `backend/src/config/validation.js` — helper de cadena no vacía.
- `backend/src/modules/auth/admins.route.js` (crear) — GET/POST/DELETE `/admins`.
- `backend/src/modules/auth/admins.service.js` (crear) — lógica de administradores.
- `backend/src/modules/auth/auth.repo.js` — `deleteUser`, búsqueda por email reutilizable.
- `backend/src/modules/auth/auth.middleware.js` — comprobar que el usuario del token existe.
- `backend/src/modules/auth/auth.service.js` — reutilizar validación de credenciales si hace falta.
- `backend/src/modules/challenges/challenges.route.js` — PUT y DELETE, query `page`/`limit`.
- `backend/src/modules/challenges/challenges.service.js` — editar, eliminar, ordenar y paginar.
- `backend/src/modules/challenges/challenges.repo.js` — `updateChallenge`, `deleteChallenge`.
- `backend/src/modules/youtube/videos.repo.js` — `deleteVideosByChallenge`, `deleteVideosByCompany`.
- `backend/src/modules/companies/companies.route.js` — POST/PUT/DELETE con `requireAdmin`.
- `backend/src/modules/companies/companies.service.js` — crear, editar y eliminar empresa.
- `backend/src/modules/companies/companies.repo.js` — `updateCompany`, `deleteCompany`.

Frontend:

- `frontend/src/services/api.js` — mensajes en catalán para los códigos nuevos.
- `frontend/src/stores/admins.store.js` (crear) — listar/crear/eliminar administradores.
- `frontend/src/stores/challenges.store.js` — paginación, editar y eliminar reto.
- `frontend/src/stores/companies.store.js` — crear, editar y eliminar empresa.
- `frontend/src/views/admins-view.vue` (crear) — gestión de administradores.
- `frontend/src/views/challenge-edit-view.vue` (crear) — edición de reto.
- `frontend/src/views/company-form-view.vue` (crear) — alta y edición de empresa.
- `frontend/src/views/challenge-list-view.vue` — controles de paginación.
- `frontend/src/views/challenge-detail-view.vue` — botones Editar/Eliminar (admin).
- `frontend/src/views/company-list-view.vue` — botón Crear empresa (admin).
- `frontend/src/views/company-detail-view.vue` — botones Editar/Eliminar (admin).
- `frontend/src/router/index.js` — rutas `/admins`, `/challenges/:challengeId/edit`, `/companies/new`, `/companies/:companyId/edit`.
- `frontend/src/components/app-header.vue` — enlace «Administradors».
- `frontend/src/assets/challenge-list.css`, `challenge-detail.css`, `company-list.css`, `company-detail.css` — estilos mínimos de los controles nuevos.

Documentación (se actualiza en el cierre):

- `docs/informacion_proyecto/modulos/auth.md`, `challenges.md`, `companies.md`, `frontend.md`.
- `docs/informacion_proyecto/memoria.md`.

## Tests que se escribirán

- `tests/T001-admins-api.test.js` — backend: listar/crear/eliminar administradores, 401, validación, duplicado, autoborrado y último admin; token de admin eliminado inválido.
- `tests/T002-admins-view.spec.js` — frontend (Vitest): lista, alta y borrado de administradores; borrado propio deshabilitado; textos en catalán.
- `tests/T003-challenges-crud-api.test.js` — backend: editar reto (validaciones, campos preservados, 401/404) y eliminar reto con sus vídeos.
- `tests/T004-challenges-pagination.test.js` — backend: `page`/`limit`, `total`/`totalPages`, orden activos/caducados, filtro + paginación, valores inválidos 400.
- `tests/T004-challenges-pagination-view.spec.js` — frontend (Vitest): controles de paginación y orden mostrado en la vista de retos.
- `tests/T005-companies-crud-api.test.js` — backend: crear/editar/eliminar empresa, duplicado, validaciones, 401/404 y borrado de sus vídeos.
- `tests/T006-challenge-crud-view.spec.js` — frontend (Vitest): formulario de edición de reto y borrado desde el detalle.
- `tests/T007-company-crud-view.spec.js` — frontend (Vitest): alta, edición y borrado de empresa.
- `tests/INT-003-crud-paginacion-admins.spec.js` — cliente (Playwright MCP): flujo E2E con datos sembrados en `DATA_DIR` temporal; login de dos administradores, crear/eliminar admin, paginación de 12 retos con activos y caducados, editar y eliminar reto, crear/editar/eliminar empresa.
- Tests existentes que se actualizan en T004: `tests/T007-challenges-api.test.js`, `tests/T002-challenge-winner.test.js` y `tests/T009-challenge-list-view.spec.js` (nueva forma de `GET /api/challenges`).

## Tareas

| Tarea | Título | Responsable | Spec | Criterio | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | API de múltiples administradores | implementador (tester + revisor) | [001](specs/001_admins-api.md) | `/api/admins` permite listar, crear y eliminar admins con las reglas y errores de la spec; tests verdes. | pendiente |
| T002 | Pantalla de administradores | implementador (tester + revisor) | [002](specs/002_admins-view.md) | Un admin gestiona otros admins des de `/admins`; textos en catalán; tests verdes. | pendiente |
| T003 | API de edición y borrado de retos | implementador (tester + revisor) | [003](specs/003_challenges-crud-api.md) | PUT edita hashtag/endDate/material y DELETE borra reto y vídeos; tests verdes. | pendiente |
| T004 | Paginación y ordenación de retos | implementador (tester + revisor) | [004](specs/004_challenges-pagination.md) | API paginada y ordenada, vista con controles y tests existentes adaptados; tests verdes. | pendiente |
| T005 | API de CRUD de empresas | implementador (tester + revisor) | [005](specs/005_companies-crud-api.md) | POST/PUT/DELETE de empresas con validaciones y borrado de vídeos; tests verdes. | pendiente |
| T006 | Edición y borrado de retos en la interfaz | implementador (tester + revisor) | [006](specs/006_challenges-crud-view.md) | Vista de edición y botón de borrado en el detalle, solo admin; tests verdes. | pendiente |
| T007 | CRUD de empresas en la interfaz | implementador (tester + revisor) | [007](specs/007_companies-crud-view.md) | Alta, edición y borrado de empresas desde la interfaz, solo admin; tests verdes. | pendiente |

## Modelos por rol

Según `docs/informacion_proyecto/workflow.md` (formato `opencode-go/<modelo>#<variante>`):

| Rol | Tipo | Modelo |
| --- | --- | --- |
| refinador | primary (opcional) | deepseek-v4.1-flash high |
| bootstrap | primary | claude-haiku-5-5 medium |
| orquestador | primary | deepseek-v4.1-flash max |
| implementador | subagent | hy4-flash high |
| tester | subagent | deepseek-v4.1-flash high |
| revisor | subagent | hy4-flash high |
| analista | subagent | claude-haiku-5-5 high |
| localizador | subagent | hy4-flash high |

## Límite de intentos

Máximo tres intentos por tarea (intento N de 3), tal como fija `docs/informacion_proyecto/workflow.md`: un intento es una pasada del implementador seguida del tester y del revisor. Al tercer fallo la tarea queda `bloqueada`, el orquestador no avanza y avisa al usuario con la ruta del último diagnóstico.
