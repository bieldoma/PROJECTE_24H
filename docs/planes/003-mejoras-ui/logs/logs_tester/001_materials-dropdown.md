# 001 — Tests de materiales del desplegable en catalán

- Plan: 003-mejoras-ui
- Tarea: T001
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se añadieron tests de backend y frontend para T001 y se ejecutaron la suite completa de backend, la de frontend y el build de producción.

- Backend (`tests/T001-materials-catala.test.js`): comprueba que `data/materials.json` real contiene exactamente `plastic`, `alumini`, `cartró`, `paper` en orden; que `GET /api/materials` devuelve esas cuatro cadenas exactas; que `POST /api/challenges` acepta los cuatro materiales y los persiste tal cual; y que rechaza variantes/errores (`plàstic`, `plastico`, `Plastic`, `PLASTIC`, `aluminio`, `alumini `, `carton`, `cartró `, `paper `, `vidrio`, `plástico`, vacío y `undefined`) con `400 VALIDATION_ERROR` `Invalid material` sin persistir nada.
- Frontend (`tests/T001-materials-dropdown.spec.js`): comprueba que el desplegable `#challenge-material` de crear reto muestra `Tria un material` más exactamente `plastic`, `alumini`, `cartró` y `paper` con esos valores, y que al elegir `cartró` se envía `material: 'cartró'` sin transformar.

No fue necesario ajustar `tests/T007-challenges-api.test.js` ni `tests/T010-challenge-create-view.spec.js`: sus fixtures propios siguen siendo coherentes y pasan.

## Por qué

La validación del backend y el desplegable son data-driven desde `data/materials.json`, así que los tests usan una copia temporal del contenido real del archivo para verificar el contrato exacto sin tocar `data/`. Los casos inválidos incluyen tildes incorrectas, mayúsculas y espacios finales para cubrir la exigencia de igualdad exacta.

## Archivos

- creado: tests/T001-materials-catala.test.js
- creado: tests/T001-materials-dropdown.spec.js
- creado: docs/planes/003-mejoras-ui/logs/logs_tester/001_materials-dropdown.md

## Ejecución

- Backend: `cd backend; npm test` → comando exacto `npm test` (vitest run). 12 archivos, 101 tests, todos verdes.
- Frontend: `cd frontend; npm run test` → comando exacto `npm run test` (vitest run). 11 archivos, 61 tests, todos verdes.
- Build: `cd frontend; npm run build` → correcto (59 módulos, dist generado).
- Lint backend y frontend: sin incidencias.

Archivos de test ejecutados:
- tests/T001-scaffold.test.js
- tests/T001-challenge-videos.test.js
- tests/T002-json-store.test.js
- tests/T002-challenge-winner.test.js
- tests/T003-materials-api.test.js
- tests/T003-company-detail.test.js
- tests/T004-auth-api.test.js
- tests/T004-dashboard.test.js
- tests/T005-companies-api.test.js
- tests/T006-youtube-service.test.js
- tests/T007-challenges-api.test.js
- tests/T001-materials-catala.test.js
- tests/T001-scaffold.spec.js
- tests/T005-challenge-detail-view.spec.js
- tests/T006-company-detail-view.spec.js
- tests/T007-dashboard-view.spec.js
- tests/T008-auth-view.spec.js
- tests/T009-challenge-list-view.spec.js
- tests/T010-challenge-create-view.spec.js
- tests/T011-challenge-ranking-view.spec.js
- tests/T012-company-list-view.spec.js
- tests/T001-materials-dropdown.spec.js
- tests/T002-company-challenges-cards.spec.js

## Resultado

Criterio de aceptación: cumplido. `GET /api/materials` devuelve las cuatro cadenas exactas, `POST /api/challenges` acepta las cuatro y rechaza valores inválidos con `400 VALIDATION_ERROR`, y el desplegable de crear reto muestra las cuatro opciones.

## Problemas y pendientes

Ninguno. No se usó Playwright MCP porque los tests de frontend del proyecto son Vitest + `@vue/test-utils` y cubren el criterio de la spec.
