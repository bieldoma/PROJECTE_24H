# 013 — Frontend: empresas

- Plan: 001-prototipo-inicial
- Tarea: T012
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Creé `stores/companies.store.js` con el estado `companies`, `currentCompany`, `loading` y `error`, y las acciones `fetchCompanies(query)` (`GET /companies?q=`, con `encodeURIComponent`) y `fetchCompany(companyId)` (`GET /companies/:companyId`), ambas a través de `services/api.js`. Creé `components/company-card.vue`, que muestra el nombre, el handle y la descripción cuando existen y la miniatura (`thumbnailUrl`) cuando existe. Sustituí el placeholder de `views/company-list-view.vue`: al montar carga todas las empresas, un formulario con campo «Nom» y botó «Cercar» consulta con `q`, y la lista usa `company-card.vue` con clave `companyId`. Los estados de error, carga y vacío están en catalán («Carregant empreses...», «No hi ha empreses.») y el error lleva `role="alert"`. No añadí vista de detalle ni toqué el backend.

## Por qué

La store copia exactamente la estructura de `challenges.store.js` (mismo patrón de `loading`/`error`, captura en la store y `?? []`) para no introducir un estilo nuevo y para que el montaje de la vista nunca deje una promesa rechazada sin manejar. `fetchCompany` expone el endpoint de detalle que pide la spec aunque el MVP no tenga vista: queda cubierto por los tests de backend. La vista refleja el mismo orden de ramas que `challenge-list-view.vue` (error, carga, vacío, lista), así que el tester puede sembrar el estado directamente en Pinia. El handle se muestra tal cual llega de la API (`customUrl` de YouTube), sin anteponer `@`, para no duplicar el símbolo si el valor ya lo incluye. Los textos siguen las convenciones: catalán en la interfaz, identificadores en inglés y `q`/`companyId` en camelCase.

## Archivos

- creado: `frontend/src/stores/companies.store.js`
- creado: `frontend/src/components/company-card.vue`
- modificado: `frontend/src/views/company-list-view.vue`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/013_frontend-empresas.md`
- leído: spec 012, `AGENTS.md`, `workflow.md`, `CodigoBiel.md`, skills `github-24h` y `codigo-biel`, módulos `frontend` y `companies`, `api.js`, `challenges.store.js`, `challenge-card.vue`, `challenge-list-view.vue`, `challenge-ranking-view.vue`, `router/index.js`, `company-list-view.vue` (placeholder), `package.json`, `eslint.config.js`, `vitest.config.js`, `tests/T001-scaffold.spec.js`, `tests/T002-json-store.test.js` y el log 012.

## Resultado

Criterios 1 y 2: cumplidos por la implementación; criterio 3: no comprobado porque `tests/T012-company-list-view.spec.js` aún no existe (lo creará el tester). Verificación local: `npm --prefix frontend run lint` sin avisos, `npm --prefix frontend test` en verde (1 archivo, 1 test), `npm --prefix frontend run build` en verde (48 módulos). `npm --prefix backend test` falla 1 de 71 tests: `T002-datos iniciales de data/ existen y son JSON válido` espera `data/users.json` vacío y ya contiene un administrador. Ese fichero estaba modificado en el árbol de trabajo antes de empezar esta tarea y no lo toqué: el fallo es previo y ajeno al cambio. No se actualizó el «Estado actual» de los módulos ni el estado de T012 en `plan.md`: corresponde al orquestador.

## Problemas y pendientes

- El tester debe crear `tests/T012-company-list-view.spec.js` con Pinia y `api.js` simulado para comprobar la carga inicial, el filtro por `q`, el estado vacío, los errores y la tarjeta con miniatura opcional.
- El orquestador debe decidir qué hacer con el administrador real en `data/users.json`: el test T002 exige que esté vacío y ese dato no se tocó aquí por prohibición explícita.
- No se incluyeron en el commit los cambios ajenos ya presentes en `.opencode/agents/orquestador.md`, `opencode.jsonc`, `data/challenges.json` y `data/users.json`.
- No se tocó `.env`, las reales `data/` (salvo lectura), el backend ni la CI.
