# 003 — Configuración, repositorios JSON y datos iniciales

- Plan: 001-prototipo-inicial
- Tarea: T002
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo

Se creó la capa de configuración de `backend/src/config/`: lectura de variables de entorno con valores por defecto (`getPort`, `getNodeEnv`, `getFrontendUrl`, `getJwtSecret`, `getYouTubeApiKey` y `getDataDir`); acceso a JSON con `readJson`/`writeJson` sobre `DATA_DIR`; `HttpError`; el middleware común `errorHandler` con formato `{ error: { code, message } }` y 500 `INTERNAL_ERROR` sin exponer detalles; y validación manual de email, texto no vacío y fecha `YYYY-MM-DD`.

Se añadieron los cinco repositorios, única capa que toca disco: `auth.repo.js` (listar, buscar por email e id, crear), `materials.repo.js` (leer lista), `challenges.repo.js` (listar, buscar por id, crear, actualizar `lastSearchAt`), `companies.repo.js` (listar, buscar por id, upsert que indica si era nueva) y `videos.repo.js` (listar por reto, buscar por `videoId`+`challengeId`, crear y actualizar visitas/likes/`fetchedAt`).

Se crearon los cinco JSON iniciales en `data/` y el helper `tests/helpers/temp-data.js`, que aísla los tests en una carpeta temporal y restaura `DATA_DIR` al limpiar. `backend/src/index.js` usa ahora la configuración y el manejador común de errores, manteniendo el 404 del test T001.

## Por qué

- `DATA_DIR` se resuelve en cada llamada desde `backend/src/config/env.js`: los tests cambian la variable entre casos y un valor capturado al importar rompería el aislamiento. La ruta relativa se resuelve contra la raíz del repo y la absoluta se usa tal cual (Docker monta `/data`).
- `resolveJsonPath` solo acepta nombres de archivo planos: es la comprobación mínima que garantiza que ninguna escritura salga de `DATA_DIR`.
- Las variables de entorno se exponen como funciones, no como un objeto capturado, por el mismo motivo de lectura en cada uso; las funciones que aún no se consumen (JWT y YouTube) las pide la spec y las usarán T004 y T006.
- `upsertCompany` devuelve `{ company, isNew }` para que el módulo YouTube sepa si debe contar una empresa nueva sin volver a leer el JSON.
- El helper guarda el `DATA_DIR` previo en lugar de borrarlo: soporta ejecutar los tests con una variable ya fijada.
- No se creó `tests/T002-json-store.test.js`: la spec lo asigna al tester y el encargo lo prohíbe para este rol. Sí se creó `tests/helpers/temp-data.js` porque la spec lo incluye expresamente entre los requisitos de T002.
- No se tocaron `.env`, `.opencode/agents/orquestador.md`, `opencode.jsonc`, los tests T001 ni ningún archivo de documentación distinto de este log.

## Archivos

- creado: `backend/src/config/env.js`
- creado: `backend/src/config/json-store.js`
- creado: `backend/src/config/http-error.js`
- creado: `backend/src/config/error-handler.js`
- creado: `backend/src/config/validation.js`
- creado: `backend/src/modules/auth/auth.repo.js`
- creado: `backend/src/modules/materials/materials.repo.js`
- creado: `backend/src/modules/challenges/challenges.repo.js`
- creado: `backend/src/modules/companies/companies.repo.js`
- creado: `backend/src/modules/youtube/videos.repo.js`
- creado: `data/users.json`
- creado: `data/materials.json`
- creado: `data/challenges.json`
- creado: `data/companies.json`
- creado: `data/videos.json`
- creado: `tests/helpers/temp-data.js`
- modificado: `backend/src/index.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/003_config-repos-json.md`
- leído: spec 002, plan 001, `workflow.md`, `convenciones.md`, `proyecto.md`, `arquitectura.md`, `stack.md`, los cinco documentos de módulo, `backend/src/index.js`, `backend/package.json`, `backend/eslint.config.js`, `backend/vitest.config.js`, `tests/T001-scaffold.test.js`, `.env.example`, `.gitignore`, `docker-compose.yml` y los tres logs anteriores del implementador

## Resultado

Criterio de aceptación del plan: cumplido en lo que compete a este agente.

1. Los repositorios leen y escriben JSON en `DATA_DIR`: verificado con una autocomprobación de aserciones usando `setupTempData()`; se ejercitaron los cinco repos, `readJson`/`writeJson`, la creación de carpeta ausente y el rechazo de nombres con `..`.
2. Los tests usan carpeta temporal: `tests/helpers/temp-data.js` fija y restaura `DATA_DIR` y borra la carpeta. El archivo `tests/T002-json-store.test.js` lo escribe el tester; `git status` confirma que ninguna comprobación tocó `data/` real.
3. Los cinco archivos iniciales de `data/` existen y son JSON válido: cuatro arrays vacíos y `materials.json` con la lista de ejemplo pedida.

Comandos ejecutados:

- `cd backend && npm run lint` → `ESLint: No issues found`.
- `cd backend && npm test` → `Test Files 1 passed (1)`, `Tests 1 passed (1)` (T001 en verde).
- `cd frontend && npm run lint` → `ESLint: No issues found`.
- `cd frontend && npm test` → `Test Files 1 passed (1)`, `Tests 1 passed (1)` (T001 en verde).
- `node <temp>/check-t002.mjs` (autocomprobación temporal fuera del repo, sin escribir en `data/`) → `T002 autocomprobación: OK`.
- `git status --short` → únicamente los archivos de esta tarea más las dos modificaciones preexistentes prohibidas (`.opencode/agents/orquestador.md` y `opencode.jsonc`), que no se incluyen en el commit.

Convenciones: identificadores en inglés, comentarios en español en mayúsculas, sin funciones flecha ni operadores ternarios en el código nuevo.

## Problemas y pendientes

- Aviso no bloqueante de la autocomprobación: `MODULE_TYPELESS_PACKAGE_JSON` al importar el helper directamente con Node desde la raíz (no hay `package.json` en la raíz del monorepo). Vitest resuelve el helper con Vite, así que no afecta a los tests.
- Pendiente: el tester debe crear `tests/T002-json-store.test.js` contra estas interfaces y el revisor comprobar el commit; el orquestador debe verificar el CI tras el push.
- Las firmas de los repos son las mínimas de la spec; los módulos posteriores (T003 a T007) deberán usarlas tal cual.
- No se comprobó el arranque con Docker con el nuevo `DATA_DIR`: los archivos iniciales y el compose de T001 no cambiaron y la ruta por defecto sigue siendo `data/`.
