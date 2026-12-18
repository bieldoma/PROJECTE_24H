# 013 — Tests frontend de ranking y búsqueda

- Plan: 001-prototipo-inicial
- Tarea: T011
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se creó `tests/T011-challenge-ranking-view.spec.js` con 7 casos (Vitest + Vue Test Utils + jsdom, `fetch` mockeado, store/router reales y `:challengeId` de ruta) con prefijo `T011-`:

- Muestra hashtag, material, fecha límite y tabla de ranking con posición, empresa, visitas, likes y número de vídeos.
- Estado vacío "No hi ha vídeos." si el ranking está vacío.
- El botón "Cercar" no aparece sin sesión admin y sí aparece con token.
- Al pulsar "Cercar" llama a `POST /challenges/:id/search` con `Authorization: Bearer`, muestra el resumen catalán ("Cerca finalitzada: 5 vídeos trobats, 3 de nous i 2 empreses noves.") y recarga reto y ranking.
- Errores en catalán: reto inexistente (`404 NOT_FOUND`), fallo de búsqueda (`502 YOUTUBE_API_ERROR` mapeado al mensaje genérico catalán) y error de red.

## Por qué

- Se usa el router de memoria con `routes` reales para que `useRoute().params.challengeId` sea `ch1`.
- Se comprueban las llamadas de refresco con contadores de `fetch`; no se tocó código de aplicación.

## Archivos

- creado: `tests/T011-challenge-ranking-view.spec.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/013_t011-challenge-ranking-view.md`
- leído: skill `github-24h`, `plan.md`, spec 011, `frontend/src/views/challenge-ranking-view.vue`, `frontend/src/stores/challenges.store.js`, `frontend/src/services/api.js`, `frontend/src/router/index.js`

### Archivos de test ejecutados y comandos exactos

- `tests/T011-challenge-ranking-view.spec.js` — frontend: `npm --prefix frontend test`
- Resto de tests frontend de la ejecución: `tests/T001-scaffold.spec.js`, `tests/T008-auth-view.spec.js`, `tests/T009-challenge-list-view.spec.js`, `tests/T010-challenge-create-view.spec.js`, `tests/T012-company-list-view.spec.js`
- Backend (regresión): `tests/T001-scaffold.test.js` … `tests/T007-challenges-api.test.js` con `npm --prefix backend test`
- lint/build: `npm --prefix backend run lint`, `npm --prefix frontend run lint`, `npm --prefix frontend run build`

## Resultado

Criterio de aceptación: **cumplido**.

- `npm --prefix frontend test`: `Test Files 6 passed (6)`, `Tests 33 passed (33)`.
- `npm --prefix backend test`: `Test Files 7 passed (7)`, `Tests 71 passed (71)`.
- lint y build de backend/frontend en verde.

## Problemas y pendientes

- Sin fallos. Pendiente revisión del revisor y CI (no consultado).
- No se tocó `data/` ni código de aplicación.
