# 003 — Revisión de T003 (módulo backend `materials`)

- Plan: 001-prototipo-inicial
- Tarea: T003
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se revisó

Los commits `73c88ed` (feat, implementador) y `6a71438` (test, tester) de T003, confrontados con la spec `003_materials.md`, el plan 001, `convenciones.md`, `workflow.md`, la skill `CodigoBiel` y los logs del implementador (004) y del tester (005). Se leyó directamente el estado final de todos los archivos del cambio.

Nota de método: el shell está denegado para este rol, igual que en las revisiones 001 y 002, así que no se ejecutaron `git show`, `git diff` ni `git status`. La revisión se hizo leyendo los archivos, equivalente para comprobar la spec. No se ejecutaron tests: compete al tester, que los registró en verde en su log 005. Tampoco se consultó CI, según el encargo.

## Comprobaciones

Requisitos de la spec 003 (todos presentes):

- `backend/src/modules/materials/materials.service.js`: `getMaterials()` delega en `listMaterials()` del repositorio de T002. Sin lógica añadida y sin escritura. Cumplido.
- `backend/src/modules/materials/materials.route.js`: router de Express con `materialsRouter.get('/materials', handleGetMaterials)`, sin middleware de autenticación (público). Responde `200` con `res.json(getMaterials())`. El `try/catch` envía cualquier error al manejador común con `next(error)`. Cumplido.
- `backend/src/index.js`: `app.use('/api', materialsRouter)` montado después de `express.json`/`cors` y antes del 404 y de `errorHandler`, sin tocar el comportamiento existente. La URL pública resultante es `/api/materials`. Cumplido.
- Sin endpoints de creación, edición ni borrado: el router solo declara `GET`; `POST /api/materials` cae en el 404 común, comprobado en el test. Cumplido.
- Errores inesperados delegados al manejador común: `readJson` es síncrono (`json-store.js` usa `readFileSync`/`JSON.parse`), de modo que un JSON corrupto lanza dentro del `try` y llega a `errorHandler` como `500 INTERNAL_ERROR`. Cumplido y verificado por lectura de la cadena completa (`route` → `service` → `repo` → `json-store` → `error-handler`).

API: `GET /api/materials` → `200 ["aluminio", ...]` con array de strings. Cumplido.

Criterios de aceptación: (1) con `DATA_DIR` temporal devuelve los materiales del archivo, (2) reescribir el archivo cambia la respuesta de la siguiente petición — `getDataDir()` se lee en cada llamada y `readJson` vuelve a leer el disco por petición, sin caché —, (3) `tests/T003-materials-api.test.js` pasa según el log del tester (`Test Files 3 passed`, `Tests 16 passed`). Cumplidos.

Alcance: los archivos del cambio son exactamente los previstos en el plan para T003 (`materials.service.js`, `materials.route.js`, `index.js`, el test y los dos logs). No se añadieron capas, dependencias, opciones ni funcionalidad extra. El `service` de una línea está justificado en el log del implementador porque la spec lo pide explícitamente y la arquitectura separa rutas, servicios y repositorios. Según los logs de implementador y tester, no se tocaron `.env`, `.opencode/agents/orquestador.md` ni `opencode.jsonc`, y las pruebas usaron `DATA_DIR` temporal sin escribir en `data/` real (el test incluye snapshot antes/después).

Convenciones y estándar: documentación y comentarios en español ✅, identificadores en inglés y camelCase ✅, sufijos `.route.js`/`.service.js` ✅, ruta plural `/api/materials` ✅, archivo de test con prefijo `T003-` ✅, helper sin prefijo en `tests/helpers/` ✅. Sin funciones flecha ni operadores ternarios en ningún archivo del cambio (verificado por lectura dirigida) ✅. `const`/`let` correctos ✅. Encabezados de bloque en mayúsculas según `CodigoBiel` §6.2 ✅.

## Resultado

**Veredicto: APROBADO CON NOTAS.**

La spec 003 está completa en los dos commits, no hay ampliación de alcance y no hay incumplimientos bloqueantes. Las notas son menores y no requieren corrección para que T004 arranque:

- `tests/T003-materials-api.test.js` línea 103: el nombre del caso `'T003 no modifica data/ real'` usa `T003 ` con espacio en lugar de `T003-`. El prefijo obligatorio del `workflow.md` es el del **archivo**, que sí es correcto (`T003-materials-api.test.js`), y todos los demás casos sí llevan `T003-`. Desviación cosmética en un nombre.
- `error-handler.js` y `index.js`: los `message` de error (`Internal server error`, `Route not found`) siguen en inglés. Coherente con `convenciones.md` («logs y mensajes técnicos de la API | Inglés») y con la spec; recordar para T008+ que los errores **visibles al usuario** deben mostrarse en catalán en la capa de interfaz.
- Comentarios de una línea (`index.js` línea 40, `temp-data.js` línea 21, entre otros ya revisados en T002): el encabezado va en mayúsculas pero la aclaración tras `:` va en minúscula. `CodigoBiel` §6.1 pide el comentario en mayúsculas; desviación estética y consistente en el proyecto, sin impacto funcional.
- `readJson` devuelve `[]` si `materials.json` no existe (valor por defecto del repo de T002), por lo que `GET /api/materials` respondería `200 []`. Contrato mínimo y coherente con T002; la spec no exige 404 ni error en ese caso.

## Problemas y pendientes

- No se pudo verificar con git la lista exacta de archivos versionados ni el historial de commits porque el shell está denegado al revisor; la comprobación de archivos prohibidos se apoya en los logs del implementador y del tester.
- El workflow (`workflow.md` línea 76) exige que cada log va en el mismo commit que la acción que documenta; este encargo prohíbe hacer commit al revisor, así que el orquestador debe incorporar este log.
- La autocomprobación y los tests cubrieron solo `DATA_DIR` temporal, no Docker ni el `data/` real, según los logs. Pendiente de confirmación por el orquestador: CI en verde tras el push de los dos commits de T003.
