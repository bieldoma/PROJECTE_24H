# 007 — Frontend: detalle de reto (T005)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T005
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

- Ruta pública `/challenges/:challengeId/videos`, name `challenge-detail`, en `frontend/src/router/index.js`, declarada antes de `/challenges/:challengeId` para que la más específica gane sin depender del orden de coincidencia.
- En `challenges.store.js`: estado `videos` y acción `fetchChallengeVideos(challengeId)`, con el mismo patrón de `error`/`try`/`catch` que `fetchRanking` (limpia `error`, guarda `[]` si falla).
- Vista nueva `challenge-detail-view.vue`: carga reto y vídeos al montar; cabecera con hashtag, material y fecha límite; cartel `winner-card` con nombre enlazado a la empresa, visites i m'agrada; tabla de vídeos con título como enlace externo (`target="_blank"` y `rel="noopener noreferrer"`), canal enlazado a `/companies/:companyId`, visites, m'agrada y badge `Short`; estado vacío en catalán; botó «Cercar» solo con `authStore.isAdmin`, con resumen en catalán y recarga de reto y vídeos; errores en catalán vía `role="alert"`; enlaces «Tornar a Reptes» y «Veure classificació».
- En `challenge-ranking-view.vue`: enlace «Veure vídeos» al detalle y cartel de ganador con nombre y enlace a la empresa, sin tocar el resto de la vista.
- Estilos nuevos en `assets/challenge-detail.css`, con las clases compartidas (`card`, `badge`, `btn`, `error-message`, `search-summary`, `page`) reutilizadas de `main.css`.

## Por qué

- Se copió la estructura de `challenge-ranking-view.vue` y su store para que el detalle use exactamente los mismos mensajes de búsqueda y las mismas traducciones de error de `api.js`; no se añade lógica de búsqueda nueva.
- No se modifica `app-header.vue`: la spec de T005 no lo pide y el plan reserva el enlace a Dashboard solo admin para T007. Añadirlo aquí sería ampliar el alcance de la tarea.
- El cartel de ganador del ranking reutiliza `.winner-card` definida en `challenge-detail.css` (los imports de CSS de un SFC son globales en el bundle), evitando tocar `challenge-ranking.css`, que no entra en el alcance de la spec.

## Archivos

- creado: `frontend/src/views/challenge-detail-view.vue`
- creado: `frontend/src/assets/challenge-detail.css`
- modificado: `frontend/src/router/index.js`
- modificado: `frontend/src/stores/challenges.store.js`
- modificado: `frontend/src/views/challenge-ranking-view.vue`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_implementador/007_frontend-detalle-reto.md`
- leído: `AGENTS.md`, `docs/informacion_proyecto/workflow.md`, `.opencode/skills/github-24h/SKILL.md`, `references/CodigoBiel.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `specs/005_frontend-detalle-reto.md`, `specs/001_challenge-videos.md`, `docs/informacion_proyecto/{convenciones.md,modulos/frontend.md}`, `frontend/src/{router/index.js,stores/challenges.store.js,stores/auth.store.js,services/api.js,views/challenge-ranking-view.vue,components/app-header.vue,components/challenge-card.vue,assets/main.css,assets/challenge-ranking.css}`, `backend/src/modules/challenges/{challenges.route.js,challenges.service.js}`, `tests/T011-challenge-ranking-view.spec.js`, `frontend/{package.json,vitest.config.js}` y `.github/workflows/ci.yml`.

## Resultado

- Criterio 1 (cabecera, ganador y tabla de vídeos enlazados): cumplido.
- Criterio 2 (estado vacío y errores en catalán): cumplido.
- Criterio 3 («Cercar» solo con admin y refresca los datos): cumplido.
- Criterio 4 (`tests/T005-challenge-detail-view.spec.js` y build en verde): el archivo de test aún no existe; lo crea el tester. En su lugar se hizo una autocomprobación temporal con `vitest` y `@vue/test-utils` (4 casos: render con vídeos/enlaces/ganador, estado vacío, botón admin con resumen y recarga, y error 404 en catalán): 4/4 en verde; el archivo temporal se eliminó y no se commitea.
- `cd frontend && npm run build`: verde. `cd frontend && npm run lint`: sin incidencias. `cd frontend && npm test`: 6 archivos y 33/33 tests en verde (T001 y T008–T012 siguen intactos).

## Problemas y pendientes

- El tester debe crear `tests/T005-challenge-detail-view.spec.js` y comprobar especialmente los atributos del enlace externo, el resumen de «Cercar» y los errores en catalán.
- Los enlaces al canal apuntan a `/companies/:companyId`, ruta que se añade en T006. Hasta entonces Vue Router avisa en consola «No match found» al renderizarlos, sin afectar al DOM ni a los tests.
- Sin cambios en `data/` ni en tareas anteriores. Sin pendientes de código para T005.
