# 002 — Revisión de T002 (configuración, repositorios JSON y datos iniciales)

- Plan: 001-prototipo-inicial
- Tarea: T002
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se revisó

Los commits `465e48b` (implementación) y `52f775d` (tests) de T002, confrontados con la spec `002_config-repos-json.md`, el plan 001, `convenciones.md`, `workflow.md`, la skill `CodigoBiel` y los logs del implementador (003) y del tester (004). Se leyó el estado final de todos los archivos del cambio.

Nota de método: el shell está denegado para este rol, igual que en la revisión 001, así que no se ejecutaron `git show`, `git diff` ni `git status`. La revisión se hizo leyendo directamente los archivos, equivalente para comprobar la spec. No se ejecutaron tests: compete al tester (log 004, todo en verde).

## Comprobaciones

Requisitos de la spec 002 (todos presentes):

- `backend/src/config/env.js`: `getPort` (3000), `getNodeEnv` (`development`), `getFrontendUrl` (`http://localhost:5173`), `getJwtSecret`, `getYouTubeApiKey` y `getDataDir`. La ruta por defecto se resuelve desde el módulo (`backend/src/config` → tres niveles → raíz del repo + `data`). `getDataDir` se lee en cada llamada y acepta ruta absoluta (Docker `/data`) o relativa contra la raíz. Cumplido.
- `backend/src/config/json-store.js`: `readJson(nombre, valorPorDefecto)` y `writeJson(nombre, datos)` sobre `DATA_DIR`, con `mkdirSync(recursive)`; `resolveJsonPath` rechaza `/`, `\`, `.` y `..`, de modo que ninguna escritura sale de `DATA_DIR`. Errores de parseo distintos de `ENOENT` se propagan. Cumplido.
- `backend/src/config/http-error.js`: clase `HttpError` con `status`, `code` y `message`. Cumplido.
- `backend/src/config/error-handler.js`: middleware de cuatro parámetros; responde `{ error: { code, message } }`; los errores no controlados dan 500 `INTERNAL_ERROR` y solo se registran por `console.error`, sin filtrar detalles. Cumplido.
- `backend/src/config/validation.js`: `isValidEmail`, `isNonEmptyText` y `isValidDate` con validación real de `YYYY-MM-DD` (comprueba que la fecha existe, no solo el formato). Cumplido.
- `auth.repo.js`: `listUsers`, `findUserByEmail`, `findUserById`, `createUser`. Cumplido.
- `materials.repo.js`: `listMaterials`. Cumplido.
- `challenges.repo.js`: `listChallenges`, `findChallengeById`, `createChallenge`, `updateLastSearchAt`. Cumplido.
- `companies.repo.js`: `listCompanies`, `findCompanyById`, `upsertCompany` con `{ company, isNew }`. Cumplido.
- `videos.repo.js`: `listVideosByChallenge`, `findVideo(videoId, challengeId)`, `createVideo` y `updateVideoStats` (vistas, likes y `fetchedAt`). Cumplido.
- `data/*.json`: cuatro arrays vacíos (`users`, `challenges`, `companies`, `videos`) y `materials.json` con `["aluminio", "plástico", "vidrio", "cartón", "madera", "metal"]`,todo JSON válido. Cumplido.
- `tests/helpers/temp-data.js`: crea carpeta temporal, escribe los cinco JSON iniciales, fija `DATA_DIR`, guarda y restaura el valor previo y borra la carpeta al limpiar. Cumplido.
- `tests/T002-json-store.test.js`: prefijo `T002-` en el nombre del archivo y en todos los casos; usa `setupTempData()` para todo; incluye comprobación de snapshot de `data/` real antes/después. Cumplido.
- `backend/src/index.js`: usa `getFrontendUrl`, `getPort`, `HttpError` y `errorHandler`, conserva el 404 de T001 y solo escucha como punto de entrada. Cumplido.

Criterios de aceptación: (1) repos sobre `DATA_DIR` temporal, (2) `T002-json-store.test.js` sin tocar `data/` real, (3) JSON iniciales válidos. Cumplidos según el código y el log del tester (11 tests en verde).

Alcance: los archivos del cambio son exactamente los listados en el plan para T002. No se añadieron capas, dependencias ni funcionalidad extra. No se modificó `.env`, `.opencode/agents/orquestador.md` ni `opencode.jsonc`: según los logs de implementador y tester, los dos últimos tenían modificaciones preexistentes ajenas a T002 y no se incluyeron en los commits; `.env` no aparece tocado y está cubierto por `.gitignore`.

Convenciones y estándar: documentación y comentarios en español ✅, identificadores y campos en inglés ✅, nombres de tests en español con prefijo `T002-` ✅, helper sin prefijo en `tests/helpers/` ✅. Sin funciones flecha ni operadores ternarios en ningún archivo del cambio (verificado con búsqueda dirigida) ✅. `const`/`let` correctos ✅.

## Resultado

**Veredicto: APROBADO CON NOTAS.**

La spec 002 está completa en los dos commits, no hay ampliación de alcance y no hay incumplimientos bloqueantes. Las notas son menores y no requieren corrección para que T003 arranque:

- `backend/src/config/error-handler.js` y `backend/src/index.js`: los `message` de error (`Internal server error`, `Route not found`) están en inglés. Es coherente con `convenciones.md` («logs y mensajes técnicos de la API | Inglés») y con la spec, que no pide catalán en T002; recordar para T008+ que los errores visibles al usuario deben mostrarse en catalán en la capa de interfaz.
- Comentarios de una línea (`env.js` línea 32, `json-store.js` línea 9, `index.js` línea 38, `temp-data.js` línea 21): el encabezado va en mayúsculas, pero la aclaración tras `:` va en minúscula. `CodigoBiel` §6.1 pide el comentario en mayúsculas; desviación estética y consistente en el proyecto, sin impacto funcional.
- Los repos devuelven `null` cuando no encuentran registro y lanzan al detectar JSON corrupto; es el contrato mínimo de la spec. T003-T007 deben usar estas firmas tal cual, sin esperar validación de tipo en la capa de repositorio.

## Problemas y pendientes

- No se pudo verificar con git la lista exacta de archivos versionados ni el historial de commits porque el shell está denegado al revisor; la comprobación de archivos prohibidos se apoya en los logs del implementador y del tester.
- El workflow (`workflow.md` línea 76) exige que cada log va en el mismo commit que la acción que documenta; este encargo prohíbe hacer commit al revisor, así que el orquestador debe incorporar este log.
- Pendiente de confirmación por el orquestador: CI en verde tras el push de los dos commits de T002.
