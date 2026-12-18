# 006 — Módulo backend companies

- Plan: 001-prototipo-inicial
- Tarea: T005
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se añadió `companies.service.js` con `getCompanies(searchText)` y `getCompanyById(companyId)`. El listado lee `companies.json` mediante `listCompanies()`, filtra por `name` con comparación case-insensitive y coincidencia parcial solo cuando hay texto de búsqueda, y ordena siempre por `name` ascendente con `localeCompare`. El detalle usa `findCompanyById()` y lanza `HttpError(404, 'NOT_FOUND', 'Company not found')` si la empresa no existe. Se añadió `companies.route.js` con `GET /companies` y `GET /companies/:companyId`, públicos, que validan que `q` sea texto (un array u objeto se trata como ausencia de búsqueda), delegan en el servicio y pasan cualquier error al manejador común con `next(error)`. Se montó `companiesRouter` en `backend/src/index.js` bajo `/api`, antes del 404 y del manejador de errores.

## Por qué

- Se usaron `companies.repo.js` (`listCompanies`, `findCompanyById`, `upsertCompany`), `http-error.js` y `error-handler.js` tal cual de T002: no hubo que cambiar ninguna firma ni tocar la persistencia. `upsertCompany` queda sin usar en este módulo: las empresas las crea el módulo `youtube` durante la búsqueda, tal como exige la spec.
- El orden se aplica también al listado sin `q` porque el criterio de aceptación 1 pide el listado completo ordenado por nombre, no solo el resultado filtrado.
- La validación de `q` se hace en la ruta, que es la capa de transporte: así un valor array/object de la query no provoca un 500 al llamar a `toLowerCase`, y se mantiene el patrón de `materials.route.js` con `try/catch` y `next(error)`.
- Se prefirió ignorar un `q` no textual en vez de inventar un `400 VALIDATION_ERROR`: la spec de companies solo define el 404 y no pide ese error, y añadirlo habría ampliado el alcance.
- Los mensajes de error son técnicos y están en inglés, como pide `proyecto.md`; el formato `{ error: { code, message } }` lo produce el manejador común sin duplicarlo.
- No se creó `tests/T005-companies-api.test.js`: lo asigna la spec al tester y el encargo lo prohíbe para este rol.
- No se tocaron `.env`, `.opencode/agents/orquestador.md` ni `opencode.jsonc`; estos dos últimos ya estaban modificados antes de esta tarea y se excluyeron del commit. `data/` real tampoco se tocó: las comprobaciones usaron `DATA_DIR` temporal. No se consultó el CI ni se usó `gh`, según el encargo.

## Archivos

- creado: `backend/src/modules/companies/companies.service.js`
- creado: `backend/src/modules/companies/companies.route.js`
- modificado: `backend/src/index.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/006_companies.md`
- leído: spec 005, plan 001, `AGENTS.md`, `workflow.md`, `proyecto.md`, `CodigoBiel.md`, documento del módulo `companies`, `companies.repo.js`, `materials.route.js`, `materials.service.js`, `auth.route.js`, `auth.service.js`, `http-error.js`, `error-handler.js`, `json-store.js`, `env.js`, `validation.js`, `backend/src/index.js`, `backend/package.json`, `backend/eslint.config.js`, `backend/vitest.config.js`, `tests/T003-materials-api.test.js`, `tests/helpers/temp-data.js` y el log 005 del implementador

## Resultado

Criterios de aceptación de la spec: cumplidos en lo que compete a este agente.

1. Listado completo ordenado por nombre: `GET /api/companies` devuelve todas las empresas ordenadas por `name` ascendente.
2. Búsqueda `q` case-insensitive y por coincidencia parcial: `?q=ALF` devuelve `Alfa` y `Alfabeta`; `?q=inexistente` devuelve `[]`.
3. Detalle correcto y `404 NOT_FOUND` para id inexistente: `GET /api/companies/:companyId` devuelve la empresa y un id ausente responde `404` con `{ error: { code: 'NOT_FOUND', message: 'Company not found' } }`.
4. `tests/T005-companies-api.test.js` aún no existe en la rama: lo creará el tester, por lo que no se pudo ejecutar. En su lugar se hizo una autocomprobación con `supertest` desde `backend/.tmp-t005-check.mjs`, eliminado en el mismo comando, con `DATA_DIR` en una carpeta temporal del sistema: verificó los tres puntos anteriores, que un `q` array se trata como sin búsqueda y que `data/companies.json` real no se modificó. Resultado: `T005 autocomprobacion: OK`.

Comandos ejecutados:

- `npm --prefix backend run lint` → sin avisos ni errores (exit 0).
- `npm --prefix backend test` → `Test Files 4 passed (4)`, `Tests 28 passed (28)` (T001, T002, T003 y T004).
- `npm --prefix frontend run lint` → sin avisos ni errores (exit 0).
- `npm --prefix frontend test` → `Test Files 1 passed (1)`, `Tests 1 passed (1)` (T001).
- `node .tmp-t005-check.mjs` (temporal, eliminado) → `T005 autocomprobacion: OK`.
- `git status --short` → solo los archivos de esta tarea más las dos modificaciones preexistentes prohibidas, que no se incluyen en el commit.

Convenciones: identificadores en inglés, comentarios en español en mayúsculas, sin funciones flecha ni operadores ternarios en el código nuevo.

## Problemas y pendientes

- Pendiente: el tester debe crear `tests/T005-companies-api.test.js` contra los dos endpoints, el revisor comprobar el commit y el orquestador verificar el CI tras el push.
- No se comprobó el módulo en Docker ni con el `data/` real; las comprobaciones usaron `DATA_DIR` temporal.
- El orden alfabético depende de `localeCompare` con la configuración regional por defecto de Node; la spec no fija una locale concreta. `name` se asume siempre texto, tal como lo escribe el módulo `youtube`.
