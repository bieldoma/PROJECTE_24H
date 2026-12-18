# 012 — Frontend: ranking del reto y búsqueda

- Plan: 001-prototipo-inicial
- Tarea: T011
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Amplié `stores/challenges.store.js` con `currentChallenge`, `ranking` y `searchResult`, y con las acciones `fetchChallenge` (`GET /challenges/:id`), `fetchRanking` (`GET /challenges/:id/ranking`) y `searchChallenge` (`POST /challenges/:id/search`). Las tres pasan por `services/api.js`, que añade el token `Bearer` de `localStorage` y traduce los errores al catalán. Sustituí el placeholder de `views/challenge-ranking-view.vue`: al montar carga reto y ranking con el `:challengeId` de la ruta; muestra hashtag, material, fecha límite y una tabla con posición, empresa, visitas, «M'agrada» y número de vídeos; si no hay vídeos muestra «No hi ha vídeos.». El botó «Cercar» aparece solo con `authStore.isAdmin`; al pulsarlo lanza la búsqueda, muestra un resumen en catalán con los tres contadores y recarga reto y ranking. Los errores de carga, búsqueda y red se muestran en catalán con `role="alert"`.

## Por qué

`fetchChallenge` y `fetchRanking` capturan el error en `challengesStore.error`, igual que `fetchChallenges` y `fetchMaterials`, para que el montaje de la vista no deje promesas rechazadas sin manejar; un reto inexistente (`404 NOT_FOUND`) llega traducido desde `api.js`. `searchChallenge` propaga el error, como `createChallenge`, para que la vista pueda mostrarlo junto al botón sin confundirlo con un error de carga previo. No añadí estado de carga local: la vista siempre refleja el estado de la store y el tester podrá sembrarlo directamente. El `challengeId` se lee con `route?.params?.challengeId` porque `useRoute()` devuelve `undefined` cuando la vista se monta sin router (por ejemplo, en tests con solo Pinia). No añadí llamadas a YouTube desde el navegador ni toqué el backend: la búsqueda la hace el endpoint protegido.

## Archivos

- modificado: `frontend/src/stores/challenges.store.js`
- modificado: `frontend/src/views/challenge-ranking-view.vue`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/012_frontend-ranking.md`
- leído: spec 011, `AGENTS.md`, `workflow.md`, `CodigoBiel.md`, skills `github-24h` y `codigo-biel`, módulos `frontend` y `challenges`, `plan.md`, `api.js`, `auth.store.js`, `challenges.store.js`, `router/index.js`, `challenge-list-view.vue`, `challenge-create-view.vue`, `challenge-card.vue`, `company-list-view.vue` (placeholder), `challenge-ranking-view.vue` (placeholder), `challenges.route.js`, `challenges.service.js`, `youtube.service.js`, `package.json`, `eslint.config.js`, `vitest.config.js`, `tests/T001-scaffold.spec.js` y el log 011.

## Resultado

Criterios 1, 2 y 3: cumplidos por la implementación. Verificación local en verde: `npm --prefix frontend run lint` (sin avisos), `npm --prefix frontend test` (1 archivo, 1 test), `npm --prefix frontend run build` (46 módulos, correcto) y `npm --prefix backend test` (7 archivos, 71 tests). Criterio 4: no comprobado porque `tests/T011-challenge-ranking-view.spec.js` aún no existe; lo creará el tester.

## Problemas y pendientes

- El tester debe crear `tests/T011-challenge-ranking-view.spec.js` con Pinia y un `useRoute` simulado o un router real para comprobar la carga inicial, el estado vacío, el botón «Cercar» solo con admin y los errores.
- No se actualizó el «Estado actual» de `modulos/frontend.md` ni el estado de T011 en `plan.md`: corresponde al orquestador.
- No se tocó `.env`, `.opencode/agents/orquestador.md`, `opencode.jsonc`, `data/`, el backend ni la CI.
