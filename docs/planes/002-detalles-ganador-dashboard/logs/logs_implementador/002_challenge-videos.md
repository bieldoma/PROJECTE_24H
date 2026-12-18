# 002 — Vídeos de un reto (T001)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T001
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 2 de 3 (el intento 1 se bloqueó porque la rama aún no tenía el código del plan 001; ya sincronizado en `84fc879`)

## Qué se hizo

- Confirmada la rama de trabajo `plan/002-detalles-ganador-dashboard` y la presencia del backend del plan 001 tras la sincronización.
- Añadido `getChallengeVideos(challengeId)` en `challenges.service.js`: valida el reto con `getChallengeById` (404 si no existe), obtiene los vídeos con `listVideosByChallenge`, añade `companyName` desde `companies.repo` (cadena vacía si la empresa no existe) y ordena por `views` desc, `likes` desc y `publishedAt` desc.
- Añadida la ruta pública `GET /api/challenges/:challengeId/videos` en `challenges.route.js`, sin lógica: delega en el servicio y pasa errores con `next(error)`.
- No se tocó `index.js`: `challengesRouter` ya está montado en `/api`. No se añadió lógica de ganador porque T002 sigue pendiente, tal como indica la spec.
- Autocomprobación con `DATA_DIR` temporal: orden, `companyName`, los 12 campos exactos, lista vacía y error 404 `NOT_FOUND`. Revisado el diff completo.

## Por qué

Se reutilizaron los helpers ya existentes (`getChallengeById`, `listVideosByChallenge`, `findCompanyById` y `readCount`) y el patrón de capas del módulo (ruta delgada, regla en el servicio), sin crear archivos ni dependencias nuevas. Se mantuvo el alcance estricto de la spec: sin lógica de ganador ni cambios en el arranque de la app.

## Archivos

- modificado: `backend/src/modules/challenges/challenges.service.js`
- modificado: `backend/src/modules/challenges/challenges.route.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_implementador/002_challenge-videos.md`
- leído: `docs/planes/002-detalles-ganador-dashboard/specs/001_challenge-videos.md`, `plan.md`, `docs/informacion_proyecto/workflow.md`, `convenciones.md`, módulo `challenges`, reglas `CodigoBiel` y `github-24h`, y el código de los módulos `challenges`, `youtube`, `companies` y la configuración.

## Resultado

Criterios 1 y 2 (endpoint público con la forma y el orden indicados; 404 con reto inexistente): cumplidos en código y verificados con la autocomprobación. Criterio 3 (`tests/T001-challenge-videos.test.js` pasa): no verificado por el implementador; el test aún no existe y las dependencias (`express`, `cors`) no están instaladas en este entorno, por lo que tampoco se pudo hacer una comprobación HTTP real.

## Problemas y pendientes

- El tester debe crear `tests/T001-challenge-videos.test.js`, instalar las dependencias y ejecutar el test (incluye lista vacía, orden y `companyName`).
- El revisor debe comprobar el commit contra la spec.
- Sin otros pendientes para T001.
