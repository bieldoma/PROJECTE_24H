# 005 — Revisión T005 companies

- Plan: 001-prototipo-inicial
- Tarea: T005
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se revisaron los commits `7ba4ba3` (`feat(T005): módulo backend companies`) y `a45cc82` (`test(T005): tests del módulo companies`) contra la spec 005, `convenciones.md` y `CodigoBiel.md`. Se comprobó el reflog: HEAD apunta a `a45cc82` y no hay commits posteriores, por lo que el árbol de trabajo corresponde a esos dos commits. Se revisaron los tres archivos del módulo, el montaje en `index.js`, el test `T005`, el helper `temp-data.js`, `data/companies.json` y los dos logs de la tarea.

## Por qué

- La herramienta `shell` está denegada para el rol revisor, así que no se pudo ejecutar `git show` ni `git status`. Se suplió con la lectura del árbol de trabajo en HEAD y de `.git/logs/HEAD`, que confirma los hashes, los mensajes de commit y el orden. El diff exacto contra los padres no se pudo inspeccionar; los archivos tocados se contrastan con lo que declaran los logs de implementador y tester.
- Los endpoints son públicos según la spec, por lo que no se exige middleware de autenticación. El 404 se delega al manejador común, sin duplicar el formato de error.

## Archivos

- leído: `docs/planes/001-prototipo-inicial/specs/005_companies.md`
- leído: `docs/informacion_proyecto/convenciones.md`, `workflow.md`, `modulos/companies.md`, `CodigoBiel.md`
- leído: `backend/src/modules/companies/{companies.route,companies.service,companies.repo}.js`, `backend/src/index.js`
- leído: `tests/T005-companies-api.test.js`, `tests/helpers/temp-data.js`
- leído: `data/companies.json`, `.git/logs/HEAD`, `.git/HEAD`, `.git/refs/heads/plan/001-prototipo-inicial`
- leído: `docs/planes/001-prototipo-inicial/logs/logs_implementador/006_companies.md`, `logs/logs_tester/007_t005-companies-api.md`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_revisor/005_revision-t005.md`

## Resultado

**Veredicto: APROBADO CON NOTAS.** Los cuatro criterios de aceptación están cubiertos en el diff y justificados en los logs.

- CA1 listado completo ordenado: `getCompanies` aplica `sort` con `localeCompare` también sin `q`. ✅
- CA2 filtro case-insensitive y parcial: `toLowerCase().includes(normalizedSearch)`. ✅
- CA3 detalle y `404 NOT_FOUND`: `getCompanyById` lanza `HttpError(404, ...)` y la ruta pasa el error con `next(error)`. ✅
- CA4 `tests/T005-companies-api.test.js`: existe con prefijo `T005-`, callbacks de `describe`/`it`/`afterEach` con `function`, `DATA_DIR` temporal vía `setupTempData()` y snapshot que verifica `data/` real intacto; el tester reporta 35 tests en verde. ✅

Firmas de T002 respetadas: el servicio usa `listCompanies()` y `findCompanyById(companyId)` tal cual; `companies.repo.js` no aparece como modificado en los logs. No se añadieron rutas de escritura, en línea con «aquí no se crean ni modifican empresas». Los 8 campos de empresa aparecen en los fixtures y se verifican en el test. Convenciones y CodigoBiel: sin flechas ni ternarios (comprobado por búsqueda), `const`/`let` correctos, funciones con nombre, encabezados y comentarios en español y mayúsculas, mensajes técnicos en inglés, sufijos `.route.js`/`.service.js`/`.repo.js`, ruta plural `/api/companies` y parámetro camelCase `:companyId`. Mensajes de commit y numeración de logs correctos (`feat(T005)`, `test(T005)`; logs 006 y 007). No se encontraron restos de depuración.

Archivos prohibidos: según los logs de ambos agentes no se tocaron `.env`, `.opencode/agents/orquestador.md`, `opencode.jsonc` ni `data/` real; el implementador indica que los dos archivos de configuración ya estaban modificados antes de T005 y los excluyó del commit. `data/companies.json` sigue con `[]`. No se pudo confirmar byte a byte por el diff (shell denegado).

## Problemas y pendientes

- Notas no bloqueantes:
  1. `getCompanies(searchText)` asume que `searchText` es texto; la validación de `q` vive solo en la ruta. Un llamador directo del servicio con `undefined` fallaría al hacer `toLowerCase()`. Aceptable dentro del alcance y acorde al patrón del proyecto.
  2. `localeCompare` sin locale explícita: el orden puede variar entre entornos para nombres con acentos. Ya señalado por el implementador; la spec no fija locale y los datos de test ordenan igual en cualquier locale.
  3. La verificación de archivos prohibidos se apoya en los logs y el reflog, no en `git show`/`git status` directos.
- Sin incumplimientos bloqueantes: el implementador no debe corregir nada en este intento.
- Pendiente: el orquestador debe verificar el CI tras el push. Para la siguiente tarea, `upsertCompany(company)` sigue disponible tal cual para que el módulo `youtube` cree empresas.
