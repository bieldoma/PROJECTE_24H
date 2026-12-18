# 004 — Módulo backend materials

- Plan: 001-prototipo-inicial
- Tarea: T003
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo

Se añadió `materials.service.js` con `getMaterials()`, que delega en `listMaterials()` del repositorio creado en T002 sin añadir lógica ni escritura. Se añadió `materials.route.js` con un router de Express que expone `GET /materials`, responde `200` con el array del JSON y pasa cualquier error al manejador común mediante `next(error)`. Se montó el router en `backend/src/index.js` bajo `/api`, antes del 404 y del manejador de errores, sin tocar el comportamiento existente.

## Por qué

- La spec pide expresamente service y route: se crean aunque el service sea una delegación directa, porque la arquitectura del proyecto separa rutas, servicios y repositorios.
- Se usa `listMaterials()` tal cual de T002: ya llama a `readJson`, que resuelve `DATA_DIR` en cada petición, por lo que el endpoint refleja cambios del archivo sin caché.
- El router se monta con `app.use('/api', materialsRouter)` y declara la ruta relativa `/materials`: deja el mismo punto de montaje para los módulos posteriores y mantiene la URL pública `/api/materials`.
- No hay entrada externa que validar en este endpoint; el `try/catch` de la ruta existe solo para cumplir el requisito de delegar errores inesperados al manejador común.
- No se creó `tests/T003-materials-api.test.js`: lo asigna la spec al tester y el encargo lo prohíbe para este rol.
- No se tocaron `.env`, `.opencode/agents/orquestador.md` ni `opencode.jsonc`; estos dos últimos ya estaban modificados antes de esta tarea y se excluyeron del commit. Tampoco se consultó el CI, según el encargo.

## Archivos

- creado: `backend/src/modules/materials/materials.service.js`
- creado: `backend/src/modules/materials/materials.route.js`
- modificado: `backend/src/index.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/004_materials.md`
- leído: spec 003, plan 001, `workflow.md`, `AGENTS.md`, `proyecto.md`, `convenciones.md`, `arquitectura.md`, `stack.md`, documento del módulo `materials`, `materials.repo.js`, `auth.repo.js`, `json-store.js`, `env.js`, `error-handler.js`, `backend/src/index.js`, `backend/package.json`, `backend/eslint.config.js`, `backend/vitest.config.js`, `data/materials.json`, `tests/helpers/temp-data.js` y el log 003 del implementador

## Resultado

Criterios de aceptación de la spec: cumplidos en lo que compete a este agente.

1. Con `DATA_DIR` temporal, `GET /api/materials` devolvió `200` y el array escrito en el archivo temporal.
2. Al reescribir el archivo temporal, la siguiente petición devolvió el array nuevo (sin caché).
3. El archivo `tests/T003-materials-api.test.js` aún no existe en la rama: lo creará el tester, por lo que no se pudo ejecutar. En su lugar se hizo una autocomprobación con `supertest` desde un script temporal dentro de `backend/`, eliminado en el mismo comando: verificó lectura inicial, refresco tras cambiar el JSON, que `POST /api/materials` responde `404` (sin endpoints de escritura) y que un JSON corrupto responde `500 INTERNAL_ERROR` a través del manejador común. Resultado: `T003 autocomprobacion: OK`.

Comandos ejecutados:

- `npm --prefix backend run lint` → sin avisos ni errores.
- `npm --prefix backend test` → `Test Files 2 passed (2)`, `Tests 11 passed (11)` (T001 y T002).
- `npm --prefix frontend run lint` → sin avisos ni errores.
- `npm --prefix frontend test` → `Test Files 1 passed (1)`, `Tests 1 passed (1)` (T001).
- `node .tmp-t003-check.mjs` (temporal, eliminado) → `T003 autocomprobacion: OK`.
- `git status --short` → solo los archivos de esta tarea más las dos modificaciones preexistentes prohibidas, que no se incluyen en el commit.

Convenciones: identificadores en inglés, comentarios en español en mayúsculas, sin funciones flecha ni operadores ternarios en el código nuevo.

## Problemas y pendientes

- Pendiente: el tester debe crear `tests/T003-materials-api.test.js` contra `GET /api/materials`, el revisor comprobar el commit y el orquestador verificar el CI tras el push.
- La autocomprobación de JSON corrupto imprimió el stack por el `console.error` existente en `errorHandler`; es el comportamiento del manejador común, no un fallo.
- No se comprobó el endpoint en Docker ni con el `data/` real; las comprobaciones usaron `DATA_DIR` temporal.
