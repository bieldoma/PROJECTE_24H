# 014 — Tests frontend de empresas

- Plan: 001-prototipo-inicial
- Tarea: T012
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se creó `tests/T012-company-list-view.spec.js` con 4 casos (Vitest + Vue Test Utils + jsdom, `fetch` mockeado, store/router reales) con prefijo `T012-`:

- Al montar consulta `GET /companies?q=` y muestra tarjetas con nombre, handle, descripción y miniatura cuando existe.
- La búsqueda por nombre envía `GET /companies?q=Reciclat` y actualiza la lista.
- Estado vacío "No hi ha empreses." en catalán.
- Error de red visible en catalán y sin estado vacío.

## Por qué

- Se mockea `fetch` y se acepta URL relativa o absoluta de API; se monta la vista real con router de memoria.
- Callbacks con `function`. No se modificó código de aplicación.

## Archivos

- creado: `tests/T012-company-list-view.spec.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/014_t012-company-list-view.md`
- leído: skill `github-24h`, `plan.md`, spec 012, `frontend/src/views/company-list-view.vue`, `frontend/src/components/company-card.vue`, `frontend/src/stores/companies.store.js`, `frontend/src/services/api.js`, `frontend/src/router/index.js`

### Archivos de test ejecutados y comandos exactos

- `tests/T012-company-list-view.spec.js` — frontend: `npm --prefix frontend test`
- Resto de tests frontend de la ejecución: `tests/T001-scaffold.spec.js`, `tests/T008-auth-view.spec.js`, `tests/T009-challenge-list-view.spec.js`, `tests/T010-challenge-create-view.spec.js`, `tests/T011-challenge-ranking-view.spec.js`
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
