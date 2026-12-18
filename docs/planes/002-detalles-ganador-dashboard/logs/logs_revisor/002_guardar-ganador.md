# 002 — Revisión de guardar ganador (T002)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T002
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 2 de 3

## Qué se hizo

- Revisada la spec `002_guardar-ganador.md`, el plan 002, `AGENTS.md`, `workflow.md`, `convenciones.md` y la skill CodigoBiel (con su referencia y `@ponytail`).
- Leídos los logs del implementador (intento 1 = `003`, intento 2 = `004`) y del tester (`002` con los 3 fallos, `003` con la reejecución en verde).
- Revisado el código resultante de los commits `ace2a6b` (feat), `5d51094` (test), `fc16b6b` (fix) y `7a6c03b` (test): `challenges.service.js`, `challenges.repo.js`, `challenges.route.js`, `tests/T002-challenge-winner.test.js`, `tests/T007-challenges-api.test.js` y `data/challenges.json`.
- Comprobados los 7 requisitos y los 3 criterios de aceptación de la spec, más la decisión aprobada por el usuario de actualizar T007 a `winner: null` y 8 claves.

## Por qué

La herramienta de shell está denegada para este rol, por lo que no se pudo ejecutar `git show` ni `git diff`. Se revisó el árbol de trabajo, que refleja el estado de los cuatro commits indicados, junto con los logs del implementador y del tester. No se ejecutaron tests: corresponde al tester, que registró 8/8 de T002 y 85/85 de la suite backend en verde en el intento 2.

## Archivos

- leído: `docs/planes/002-detalles-ganador-dashboard/specs/002_guardar-ganador.md`
- leído: `docs/planes/002-detalles-ganador-dashboard/plan.md`
- leído: `AGENTS.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/convenciones.md`
- leído: `docs/planes/002-detalles-ganador-dashboard/specs/007_frontend-dashboard.md`
- leído: `docs/planes/002-detalles-ganador-dashboard/logs/logs_implementador/003_guardar-ganador.md`, `004_guardar-ganador.md`
- leído: `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/002_guardar-ganador.md`, `003_guardar-ganador.md`
- leído: `backend/src/modules/challenges/challenges.service.js` (`createChallengeRecord`, `saveWinnerIfFinished`, `collectRankingEntries`, `getChallengeById`, `getChallenges`, `getRanking`)
- leído: `backend/src/modules/challenges/challenges.repo.js` (`updateChallengeWinner`)
- leído: `backend/src/modules/challenges/challenges.route.js`
- leído: `tests/T002-challenge-winner.test.js`, `tests/T007-challenges-api.test.js`, `data/challenges.json`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_revisor/002_guardar-ganador.md`

## Resultado

Criterio de aceptación: **cumplido**.

- Requisito 1: `saveWinnerIfFinished` construye `winner` con exactamente las 8 claves de la spec (`companyId`, `name`, `handle`, `thumbnailUrl`, `totalViews`, `totalLikes`, `videoCount`, `savedAt`); `savedAt` usa `new Date().toISOString()`, ISO UTC.
- Requisito 2: `createChallengeRecord` crea los retos con `winner: null` en la respuesta 201 y en `challenges.json`; un reto existente sin campo se normaliza a `null` en la lectura sin escribirlo. `tests/T007-challenges-api.test.js` acepta `winner: null` y 8 claves, conforme a la decisión del usuario; no se renombraron tests de plan 001.
- Requisito 3: `getChallengeById`, `getChallenges` y `getRanking` pasan por `saveWinnerIfFinished`; el ranking se calcula con `collectRankingEntries`, reutilizando la misma agregación y orden de `getRanking` (visitas desc, likes desc, nombre asc) y se toma la primera entrada.
- Requisito 4: sin vídeos, `rankingEntries.length === 0` devuelve el reto con `winner: null` y no escribe.
- Requisito 5: si `winner` ya está fijado, retorna sin recalcular, aunque cambien los vídeos.
- Requisito 6: reto activo (`endDate` futura) devuelve `winner: null` y no escribe; `Number.isFinite(endTime)` protege fechas inválidas.
- Requisito 7: `updateChallengeWinner(challengeId, winner)` añadido en `challenges.repo.js`, siguiendo el patrón de `updateLastSearchAt`, con `writeJson` y `null` si no existe.
- Sin cambios fuera de alcance: no se añadieron capas, dependencias ni rutas nuevas; la ruta sigue delegando al servicio y el repo es el único que toca los JSON; no se tocó `data/` real (verify T002/T007).
- CodigoBiel y convenciones: sin operadores ternarios ni funciones flecha en el código nuevo; callbacks con `function` con nombre, `camelCase`, sufijos `.service.js`/`.repo.js`, comentarios en español, encabezados de bloque en mayúsculas. `company?.name ?? ''` es encadenamiento opcional, no ternario.
- Los 8 tests de T002 cubren persistencia en JSON temporal, no recalcular, ranking intacto, retos activo/sin vídeos, creación con `winner: null` y no escritura en `data/` real.

## Problemas y pendientes

- Veredicto: **APROBADO**.
- Nota menor de estilo: el comentario `// Fija el ganador de forma perezosa...` (`challenges.service.js`, `saveWinnerIfFinished`) está en minúsculas, mientras CodigoBiel §6.1 pide comentarios explicativos en MAYÚSCULAS. No afecta a la corrección ni a la spec; no merece rechazo ni nuevo intento.
- Nota de rendimiento: `getRanking` lee el reto vía `getChallengeById` y después vuelve a leer los vídeos en `collectRankingEntries` (doble lectura del JSON); `saveWinnerIfFinished` muta el objeto leído sin persistir `winner: null`. Comportamiento correcto y coherente con el guardado perezoso; optimizarlo queda fuera de alcance.
- No se pudo verificar el diff de los cuatro commits con `git show` por denegación de permiso de shell; la revisión se hizo sobre el árbol de trabajo y los logs, igual que en la revisión 001.
- Sin pendientes funcionales para T002; la tarea puede marcarse hecha.
