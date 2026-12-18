# 010 — Frontend: listado de retos con filtro

- Plan: 001-prototipo-inicial
- Tarea: T009
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Creé `stores/challenges.store.js` con el estado de listado (`challenges`, `loading`, `error`) y la acción `fetchChallenges(hashtag)`, que consulta `GET /api/challenges?hashtag=` a través de `api.js`, guarda el array devuelto, limpia la lista y expone el mensaje de error en catalán cuando falla, y deja `loading` a false siempre. Sustituí el placeholder de T008 en `views/challenge-list-view.vue`: carga todos los retos al montar, formulario con campo de hashtag y botón «Filtrar» que vuelve a consultar, listado con `challenge-card.vue`, mensaje de estado vacío y errores visibles en catalán, y enlace «Crear repte» a `/challenges/new` solo con sesión admin. Creé `components/challenge-card.vue`, que muestra hashtag, material, fecha límite y el enlace «Veure classificació» a `/challenges/:challengeId`.

## Por qué

La acción de la store captura el error en su propio estado en lugar de propagarlo: así el requisito de «errores visibles en catalán» se resuelve mostrando `challengesStore.error` en la vista, y los mensajes ya vienen mapeados al catalán desde `services/api.js`. Codifiqué el hashtag con `encodeURIComponent` porque un `#` sin codificar se interpreta como fragmento de la URL y el filtro no llegaría al backend. La fecha se muestra tal cual devuelve la API (`endDate` en ISO 8601 UTC) para no añadir formato no pedido. «Crear repte» usa `RouterLink`, igual que `app-header.vue`, en lugar de un botón con navegación manual. No añadí tests de T009: los escribe el tester.

## Archivos

- creado: `frontend/src/stores/challenges.store.js`
- creado: `frontend/src/components/challenge-card.vue`
- modificado: `frontend/src/views/challenge-list-view.vue`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/010_frontend-listado-retos.md`
- leído: spec 009, `plan.md`, `workflow.md`, `AGENTS.md`, `convenciones.md`, módulo `frontend`, `CodigoBiel.md`, skills `github-24h` y `codigo-biel`, `auth.store.js`, `api.js`, `router/index.js`, `login-view.vue`, `app-header.vue`, `main.css`, `eslint.config.js`, `vitest.config.js`, `package.json` del frontend, `challenges.service.js` y `challenges.route.js` del backend, `tests/T001-scaffold.spec.js`.

## Resultado

Criterio de aceptación: cumplido por la implementación. El listado muestra los retos devueltos y aplica el filtro por hashtag; cada tarjeta enlaza al ranking; «Crear repte» solo aparece con `authStore.isAdmin`. Verificación local en verde: `npm --prefix frontend run lint` (sin avisos), `npm --prefix frontend test` (1 archivo, 1 test), `npm --prefix frontend run build` (46 módulos, correcto) y `npm --prefix backend test` (7 archivos, 71 tests). El criterio 4 (`tests/T009-challenge-list-view.spec.js`) no se pudo comprobar porque el tester aún no ha creado ese archivo.

## Problemas y pendientes

- El tester debe crear `tests/T009-challenge-list-view.spec.js`; la store se prueba con Pinia y la vista necesita `RouterLink` disponible o memorizado.
- No se actualizó el «Estado actual» de `modulos/frontend.md` ni el estado de T009 en `plan.md`: corresponde al orquestador.
- No se tocó `.env`, `.opencode/agents/orquestador.md`, `opencode.jsonc`, `data/`, el backend ni la CI.
