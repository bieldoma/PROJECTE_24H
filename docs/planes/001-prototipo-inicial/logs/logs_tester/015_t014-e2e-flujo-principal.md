# 015 — Test E2E del flujo principal con Playwright MCP

- Plan: 001-prototipo-inicial
- Tarea: T014
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: integración

## Qué se hizo

Se creó `tests/INT-001-flujo-principal.spec.js` (spec Playwright con prefijo `INT-001-`) y se ejecutó el flujo completo con Playwright MCP contra `http://localhost:5173` y backend en `3000`.

Entorno:
- Se pararon los contenedores dev existentes con `docker compose stop` porque montaban `./data` real.
- Arranque local equivalente con datos temporales en `%TEMP%/projecte24h-e2e-data` (`users/challenges/companies/videos.json` = `[]` y `materials.json` copiado de `data/materials.json`).
- Backend: `DATA_DIR=<temp> JWT_SECRET=e2e-test-secret YOUTUBE_API_KEY= PORT=3000 FRONTEND_URL=http://localhost:5173 NODE_ENV=development npm --prefix backend run dev`.
- Frontend: `VITE_API_URL=http://localhost:3000/api npm --prefix frontend run dev`.
- Al terminar: se pararon los servidores locales, se borró la carpeta temporal y se volvieron a arrancar los contenedores dev con `docker compose up -d`.

Pasos comprobados con MCP (URLs y resultado):
1. `http://localhost:5173/login`: formularios "Iniciar sessió" y "Registrar administrador", etiquetas "Correu electrònic"/"Contrasenya" y botón "Registrar-se" visibles.
2. Registro `admin@example.com` / `password123`: redirige a `/challenges`, header admin con "Crear repte" y "Tancar sessió".
3. `Crear repte`: rellenado `#reciclatge`, `2099-12-31`, material `plástico`; redirige a `/challenges/cb451082-ef62-4897-8301-b419c66259d5` y muestra hashtag, material, fecha y "No hi ha vídeos.".
4. `/challenges`: filtro `#reciclatge` con botón "Filtrar" muestra una tarjeta con enlace "Veure classificació" a `/challenges/cb451082-...`.
5. Ranking del reto: estado vacío "No hi ha vídeos." visible (no se pulsó "Cercar").
6. `/companies`: búsqueda "Nom", botón "Cercar" visible y estado vacío "No hi ha empreses." (no se pulsó "Cercar").
7. "Tancar sessió": header pasa a "Iniciar sessió"; navegar a `/challenges/new` redirige a `/login`.

Comprobaciones adicionales:
- `browser_network_requests` filtrando `youtube|googleapis`: sin peticiones.
- Consola: único error `404` de `/favicon.ico` (no relevante de la app).
- `data/` real sin cambios (`git diff --stat -- data` vacío); el admin y reto se guardaron en la carpeta temporal.

## Por qué

- `@playwright/test` no está instalado (no figura en el stack/plan); el spec queda como documentación ejecutable estándar y el flujo se verificó con Playwright MCP, como indica `workflow.md`.
- Se usó arranque local equivalente porque el compose monta `./data` real y el requisito es `DATA_DIR` temporal.

## Archivos

- creado: `tests/INT-001-flujo-principal.spec.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/015_t014-e2e-flujo-principal.md`
- leído: skill `github-24h`, `plan.md`, spec 014, `docker-compose.yml`, `frontend/src/router/index.js`, `frontend/src/views/*.vue`

### Archivos de test ejecutados y comandos exactos

- `tests/INT-001-flujo-principal.spec.js` — E2E con Playwright MCP (no lo ejecuta Vitest: `frontend/vitest.config.js` solo incluye `tests/T*.spec.js`); flujo manual automatizado con `browser_navigate`, `browser_snapshot`, `browser_fill_form`, `browser_select_option`, `browser_click`, `browser_network_requests` y `browser_console_messages`.
- Frontend Vitest: `tests/T001-scaffold.spec.js`, `tests/T008-auth-view.spec.js`, `tests/T009-challenge-list-view.spec.js`, `tests/T010-challenge-create-view.spec.js`, `tests/T011-challenge-ranking-view.spec.js`, `tests/T012-company-list-view.spec.js` con `npm --prefix frontend test`.
- Backend Vitest: `tests/T001-scaffold.test.js` … `tests/T007-challenges-api.test.js` con `npm --prefix backend test`.
- lint/build: `npm --prefix backend run lint`, `npm --prefix frontend run lint`, `npm --prefix frontend run build`.

## Resultado

Criterio de aceptación: **cumplido** (flujo E2E verde con MCP, sin YouTube real y sin modificar `data/`).

- `npm --prefix backend run lint`: verde.
- `npm --prefix backend test`: `Test Files 7 passed (7)`, `Tests 71 passed (71)` (T002 pasa tras restaurar `data/users.json` a `[]`).
- `npm --prefix frontend run lint`: verde.
- `npm --prefix frontend test`: `Test Files 6 passed (6)`, `Tests 33 passed (33)`.
- `npm --prefix frontend run build`: verde (`vite build` correcto).

## Problemas y pendientes

- Sin bugs de aplicación detectados.
- Pendiente: ejecución automática del spec Playwright en CI/local requeriría añadir `@playwright/test` y configurar el navegador (no está en el stack/plan); hoy la verificación E2E se hace con Playwright MCP.
- `favicon.ico` devuelve 404 en dev; no afecta al flujo ni es error de la aplicación.
- Pendiente revisión del revisor y CI (no consultado). Cambios preexistentes en `.opencode/agents/orquestador.md` y `opencode.jsonc` sin tocar ni commitear.
