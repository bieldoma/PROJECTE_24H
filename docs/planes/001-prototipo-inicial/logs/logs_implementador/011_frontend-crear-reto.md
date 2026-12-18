# 011 — Frontend: crear reto

- Plan: 001-prototipo-inicial
- Tarea: T010
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Añadí a `stores/challenges.store.js` el estado `materials`, la acción `fetchMaterials()` que consulta `GET /api/materials` a través de `api.js` y la acción `createChallenge(challengeData)` que envía `POST /api/challenges` con `{ hashtag, endDate, material }`. El token admin lo añade automáticamente el wrapper `api.js` desde `localStorage`, igual que en las acciones de `auth.store.js`. Sustituí el placeholder de T008 en `views/challenge-create-view.vue` por un formulario en catalán: al montar carga los materiales y los muestra en un `<select>`, con campos de hashtag, fecha límite (`input type="date"`) y material, botón «Crear repte», navegación a `/challenges/:challengeId` con el `challengeId` devuelto y mensaje de error visible con `role="alert"`.

## Por qué

`createChallenge` propaga el error en lugar de guardarlo en el estado de la store: la vista necesita mostrarlo junto al formulario, y sigue el patrón ya usado por `login-view.vue`. Los mensajes llegan mapeados al catalán desde `services/api.js` (por ejemplo, `VALIDATION_ERROR` → «Revisa les dades introduïdes.»), así que no dupliqué traducciones. `fetchMaterials` captura su error en `challengesStore.error`, igual que `fetchChallenges`, para dejar la lista vacía sin excepción sin manejar al montar. El `<option>` inicial con `value=""` y `disabled` obliga a elegir un material de la API antes de enviar. No añadí tests de T010: los escribe el tester.

## Archivos

- modificado: `frontend/src/stores/challenges.store.js`
- modificado: `frontend/src/views/challenge-create-view.vue`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/011_frontend-crear-reto.md`
- leído: spec 010, `workflow.md`, `plan.md`, `AGENTS.md`, `proyecto.md`, `convenciones.md`, módulo `frontend`, `CodigoBiel.md`, skills `github-24h` y `codigo-biel`, `api.js`, `auth.store.js`, `router/index.js`, `login-view.vue`, `challenge-list-view.vue`, `app-header.vue`, `eslint.config.js`, `vitest.config.js`, `package.json` del frontend, `tests/T003-materials-api.test.js`, `tests/T007-challenges-api.test.js`, `tests/T001-scaffold.spec.js`.

## Resultado

Criterio de aceptación: cumplido por la implementación. Los materiales se cargan desde la API y se seleccionan; el envío manda `{ hashtag, endDate, material }` y redirige al ranking usando el `challengeId` devuelto; un error del backend se muestra en catalán. Verificación local en verde: `npm --prefix frontend run lint` (sin avisos), `npm --prefix frontend test` (1 archivo, 1 test), `npm --prefix frontend run build` (46 módulos, correcto) y `npm --prefix backend test` (7 archivos, 71 tests). El criterio 4 (`tests/T010-challenge-create-view.spec.js`) no se pudo comprobar porque el tester aún no ha creado ese archivo.

## Problemas y pendientes

- El tester debe crear `tests/T010-challenge-create-view.spec.js`; la vista necesita Pinia y un router simulado o real para comprobar la redirección.
- No se actualizó el «Estado actual» de `modulos/frontend.md` ni el estado de T010 en `plan.md`: corresponde al orquestador.
- No se tocó `.env`, `.opencode/agents/orquestador.md`, `opencode.jsonc`, `data/`, el backend ni la CI.
