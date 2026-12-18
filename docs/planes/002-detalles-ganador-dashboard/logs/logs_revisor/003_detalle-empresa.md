# 003 — Revisión de detalle de empresa (T003)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T003
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

- Revisada la spec `003_detalle-empresa.md`, el plan 002, `AGENTS.md`, `workflow.md`, `convenciones.md` y la skill CodigoBiel (referencia completa y `@ponytail`).
- Leídos los logs del implementador (`005_detalle-empresa.md`) y del tester (`004_detalle-empresa.md`), ambos del intento 1.
- Revisado el código resultante de los commits `609fbc0` (feat) y `65164cc` (test): `backend/src/modules/companies/companies.route.js`, `backend/src/modules/companies/companies.service.js` y `tests/T003-company-detail.test.js`.
- Comprobados los 8 requisitos y los 3 criterios de aceptación de la spec, más las reglas de CodigoBiel y las convenciones del proyecto.

## Por qué

La herramienta de shell está denegada para este rol (igual que en las revisiones 001 y 002), por lo que no se pudo ejecutar `git show` ni `git diff`. La revisión se hizo sobre el árbol de trabajo, que refleja el estado de los dos commits indicados, contrastado con los logs del implementador y del tester. No se ejecutaron tests: corresponde al tester, que registró 7/7 de T003 y 92/92 de la suite backend en verde.

## Archivos

- leído: `docs/planes/002-detalles-ganador-dashboard/specs/003_detalle-empresa.md`
- leído: `docs/planes/002-detalles-ganador-dashboard/plan.md`
- leído: `AGENTS.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/convenciones.md`
- leído: `docs/planes/002-detalles-ganador-dashboard/logs/logs_implementador/005_detalle-empresa.md`
- leído: `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/004_detalle-empresa.md`
- leído: `backend/src/modules/companies/companies.route.js` (`handleGetCompanyDetail`)
- leído: `backend/src/modules/companies/companies.service.js` (`getCompanyDetail`, `buildCompanyChallenges`, `buildChallengeDetail`, `readCount`)
- leído: `backend/src/modules/companies/companies.repo.js` (`findCompanyById`)
- leído: `backend/src/modules/challenges/challenges.service.js` (`getChallengeById`, `saveWinnerIfFinished`)
- leído: `tests/T003-company-detail.test.js` (7 casos)
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_revisor/003_detalle-empresa.md`

## Resultado

Veredicto: **APROBADO**. Criterio de aceptación: **cumplido**.

- Requisito 1: ruta pública `GET /api/companies/:companyId/detail` declarada antes de `/companies/:companyId`, con el mismo `try/catch → next(error)` de las rutas existentes. Sin middleware de autenticación. `GET /api/companies/:companyId` queda intacto (`getCompanyById` sin cambios), verificado por el test de mantenimiento.
- Requisito 2: `getCompanyDetail` devuelve exactamente las 10 claves de la spec (`companyId`, `youtubeChannelId`, `name`, `handle`, `thumbnailUrl`, `description`, `createdAt`, `updatedAt`, `wins`, `challenges`). El test valida el conjunto exacto de claves.
- Requisito 3: `buildCompanyChallenges` incluye solo retos existentes con al menos un vídeo de la empresa, ordena por `createdAt` desc (`localeCompare` inverso) y `buildChallengeDetail` devuelve las 9 claves exactas. Los vídeos huérfanos (reto inexistente) se ignoran porque el bucle recorre `listChallenges()`, no los vídeos.
- Requisito 4: `totalViews` y `totalLikes` se suman con `readCount` (acepta contadores numéricos y en texto, `Number.isFinite` con fallback a 0); `videoCount` es el número de vídeos de la empresa en el reto. Cubierto por el test con `views: '40'` y contadores mixtos.
- Requisito 5: `won` es `true` solo si `winner.companyId === companyId`, con guarda explícita de `null`/`undefined`.
- Requisito 6: `wins` cuenta los retos de la lista con `won: true`. Correcto: todo ganador proviene del ranking de vídeos, por lo que siempre figura en la lista.
- Requisito 7: antes de `won` se llama a `getChallengeById`, que aplica `saveWinnerIfFinished` de T002 y persiste el ganador en `challenges.json`. Los tests comprueban tanto un `winner` preguardado como el guardado perezoso sobre un reto acabado (Beta gana con 300 > 250).
- Requisito 8 (dependencia circular): comprobado que no hay ciclo. `companies.service.js` importa `getChallengeById` de `challenges.service.js`; este importa `findCompanyById` de `companies.repo.js` y repos several, nunca `companies.service.js`; `companies.repo.js` solo importa `json-store.js`. La decisión de importar directamente está justificada y no requirió auxiliar compartido.
- Sin cambios fuera de alcance: no se tocó `index.js` (el router ya está montado), no hay cambios en `data/` real (test dedicado), no se modificaron interfaces públicas existentes ni tests de tareas anteriores.
- CodigoBiel y convenciones: sin operadores ternarios ni funciones flecha en los tres archivos (verificado por búsqueda); callbacks `function` con nombre, `camelCase`, sufijos `.route.js`/`.service.js`, encabezados de bloque en mayúsculas, identificadores en inglés y comentarios en español.
- Los 7 tests de T003 cubren forma exacta, orden, sumas, `won`/`wins` con y sin ganador guardado, persistencia, empresa sin vídeos, 404, endpoint original y no escritura en `data/` real.

## Problemas y pendientes

- Veredicto: **APROBADO**; la tarea puede marcarse hecha. Sin pendientes funcionales ni correcciones para el implementador.
- Nota menor de estilo: el comentario `// getChallengeById aplica la lógica de ganador de T002 antes de calcular won.` (`companies.service.js`, `buildCompanyChallenges`) empieza con un identificador en minúsculas, mientras CodigoBiel §6.1 pide comentarios explicativos en MAYÚSCULAS. No afecta a la corrección ni a la spec; no merece rechazo ni nuevo intento.
- No se pudo verificar el diff de los commits `609fbc0` y `65164cc` con `git show` por denegación de permiso de shell; la revisión se hizo sobre el árbol de trabajo y los logs, igual que en revisiones anteriores.
- Sin incidencias que afecten a T004 en adelante.
