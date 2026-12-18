# 008 — Frontend: detalle de empresa (T006)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T006
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

- Ruta pública `/companies/:companyId`, name `company-detail`, en `frontend/src/router/index.js`, apuntando a `views/company-detail-view.vue`. Se declara junto a `/companies`, sin `meta.requiresAdmin`.
- En `companies.store.js`: estado `companyDetail` y acción `fetchCompanyDetail(companyId)`, con el mismo patrón de `error` / `try` / `catch` que `fetchCompany` (limpia `error`, guarda `null` si falla).
- Vista nueva `company-detail-view.vue`: obtiene el detalle al montar; cabecera con avatar (imagen si hay `thumbnailUrl`, iniciales si no), nombre, handle y descripción; contador «Victòries: N»; tabla de retos con hashtag enlazado a `/challenges/:challengeId/videos`, material, data límit, visites, m'agrada, vídeos y badge «Guanyador» cuando `won`; estado vacío en catalán; errores en catalán vía `role="alert"`; enlace «Tornar a Empreses».
- En `company-card.vue`: el nombre es ahora un `RouterLink` a `/companies/:companyId`; el resto de la tarjeta no cambia.
- Estilos nuevos en `assets/company-detail.css`, con clases BEM propias y reutilización de `card`, `badge`, `error-message`, `page`, `detail-nav`, `back-link`, `empty-state`, `num-col` y `num-cell`.

## Por qué

- Se sigue la forma de la respuesta de `GET /api/companies/:id/detail` (T003): `wins` y `challenges` con `{ challengeId, hashtag, material, endDate, totalViews, totalLikes, videoCount, won }`. No se transforman los datos: las sumas y el orden ya vienen calculados por el backend.
- Se copió el patrón de T005 (`useRoute`, `onMounted`, store con `error`, textos en catalán y mensajes traducidos por `api.js`) para no inventar mecanismos nuevos de carga ni de error.
- `challenges` se calcula con `computed` y comprueba `Array.isArray` para que un detalle sin la lista no rompa la vista; es una sola línea de defensa, sin store ni lógica extra.
- No se modifica `company-list-view.vue`: la spec solo pide el enlace desde la tarjeta, y `company-card.vue` se usa allí sin cambios en su interfaz.
- No se toca `app-header.vue` ni el desplegable de `materials`: son cambios reservados a T007 y a otro plan respectivamente.

## Archivos

- creado: `frontend/src/views/company-detail-view.vue`
- creado: `frontend/src/assets/company-detail.css`
- modificado: `frontend/src/router/index.js`
- modificado: `frontend/src/stores/companies.store.js`
- modificado: `frontend/src/components/company-card.vue`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_implementador/008_frontend-detalle-empresa.md`
- leído: `AGENTS.md`, `docs/informacion_proyecto/{workflow.md,convenciones.md}`, `.opencode/skills/github-24h/SKILL.md`, `references/CodigoBiel.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `specs/003_detalle-empresa.md`, `specs/005_frontend-detalle-reto.md`, `specs/006_frontend-detalle-empresa.md`, `frontend/src/{router/index.js,stores/companies.store.js,stores/challenges.store.js,components/company-card.vue,components/company-list-view.vue,services/api.js,views/challenge-detail-view.vue,assets/challenge-detail.css,assets/company-list.css,assets/main.css,vitest.config.js,package.json}`, `backend/src/modules/companies/{companies.route.js,companies.service.js}` y `tests/T005-challenge-detail-view.spec.js`.

## Resultado

- Criterio 1 (ruta con empresa, victorias y retos enlazados al detalle de reto): cumplido.
- Criterio 2 (estado vacío y errores en catalán): cumplido.
- Criterio 3 (la tarjeta de empresa enlaza al detalle): cumplido.
- Criterio 4 (`tests/T006-company-detail-view.spec.js` y build en verde): el archivo de test aún no existe; lo crea el tester. En su lugar se hizo una autocomprobación temporal con `vitest` y `@vue/test-utils` (4 casos: ruta, store y enlace de tarjeta; render con victorias, retos, badge y enlaces; estado vacío; errores 404 y de red en catalán): 4/4 en verde; el archivo temporal se eliminó y no se commitea.
- `cd frontend && npm run build`: verde. `cd frontend && npm run lint`: sin incidencias. `cd frontend && npm test`: 7 archivos y 44/44 tests en verde (tests anteriores intactos).

## Problemas y pendientes

- El tester debe crear `tests/T006-company-detail-view.spec.js` y comprobar especialmente el contador de victorias, el badge de guanyador, el estado vacío y los errores en catalán.
- Sin cambios en `data/` ni en tareas anteriores. El artefacto `.vitest/json/output.json`, modificado por una ejecución accidental de `npx`, se restauró a su contenido original y no entra en el commit. Sin pendientes de código para T006.
