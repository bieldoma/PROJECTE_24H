# 009 — Test E2E del flujo del sprint 2 con Playwright MCP

- Plan: 002-detalles-ganador-dashboard
- Tarea: T008
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: integración

## Qué se hizo

Se creó `tests/INT-002-sprint2-flujo.spec.js` (spec Playwright con prefijo `INT-002-`) y se ejecutó el flujo completo del sprint 2 con Playwright MCP contra `http://localhost:5173` y backend en `3000`.

Entorno:
- Se pararon los contenedores dev existentes con `docker compose stop` porque montaban `./data` real.
- Datos temporales en `%TEMP%/projecte24h-e2e-002`: `users.json` vacío, `materials.json` copiado de `data/materials.json`, dos empresas (`co-alfa` "Reciclatges SA", `co-beta` "Verd Net"), un reto activo (`ch-active`, `#vidre`, fin 2027-01-31, 2 vídeos) y un reto acabado (`ch-finished`, `#reciclatge`, fin 2026-11-30, 3 vídeos; sin `winner` inicial para probar el guardado perezoso).
- Backend: `DATA_DIR=%TEMP%/projecte24h-e2e-002 JWT_SECRET=e2e-test-secret YOUTUBE_API_KEY= PORT=3000 FRONTEND_URL=http://localhost:5173 NODE_ENV=development node src/index.js` desde `backend/`.
- Frontend: `VITE_API_URL=http://localhost:3000/api npm run dev -- --port 5173 --strictPort` desde `frontend/`.
- Admin registrado por API: `POST http://localhost:3000/api/auth/register` con `admin@example.com` / `password123`.
- Al terminar: se pararon los servidores locales, se borró la carpeta temporal y se volvieron a arrancar los contenedores dev con `docker compose up -d`. `data/` real sin cambios.

Pasos comprobados con MCP (URLs y resultado):
1. `http://localhost:5173/login`: visibles "Iniciar sessió"; login como `admin@example.com` / `password123` redirige a `/challenges` y muestra "Panell" en el header; clic en "Panell" abre `http://localhost:5173/dashboard`. Contadores: Reptes 2, Actius 1, Acabats 1, Empreses 2. Listas: "Reptes actius" con `#vidre` → `/challenges/ch-active/videos` (vidrio, 2027-01-31); "Reptes acabats" con `#reciclatge` → `/challenges/ch-finished/videos` (aluminio, 2026-11-30, `Guanyador: Reciclatges SA`).
2. Clic en `#vidre` → `http://localhost:5173/challenges/ch-active/videos`: cabecera `#vidre`, "Material: vidrio", "Data límit: 2027-01-31", botón "Cercar" visible con admin. Tabla con 2 filas: "Reciclatge de vidre" enlazado a `https://www.youtube.com/watch?v=act-1`, canal "Reciclatges SA" → `/companies/co-alfa`, 1200/90; "Repte curt de vidre" con marca "Short", canal "Verd Net" → `/companies/co-beta`, 300/30. Sin `.winner-card`.
3. `http://localhost:5173/dashboard` → clic en `#reciclatge` → `http://localhost:5173/challenges/ch-finished/videos`: cabecera `#reciclatge`, botón "Cercar" visible, `.winner-card` con "Guanyador", enlace "Reciclatges SA" → `/companies/co-alfa` y "Visites: 1500 · M'agrada: 120"; 3 vídeos en tabla. El `winner` quedó persistido en el `challenges.json` temporal (`co-alfa`, totalViews 1500, totalLikes 120, videoCount 2).
4. `http://localhost:5173/challenges/ch-active/videos` → clic en el canal "Reciclatges SA" de la primera fila → `http://localhost:5173/companies/co-alfa`: cabecera "Reciclatges SA", `@reciclatges`, "Empresa de reciclatge", "Victòries: 1"; tabla "Reptes en què participa" con 2 filas: `#vidre` (sin marca, 1200/90/1) y `#reciclatge` con "Guanyador" (1500/120/2).
5. Clic en "Tancar sessió": header pasa a "Iniciar sessió" sin "Panell", "Crear repte" ni "Tancar sessió". `http://localhost:5173/dashboard` redirige a `http://localhost:5173/login`. Como público: `/challenges/ch-active/videos` accesible (2 vídeos, sin botón "Cercar") y `/companies/co-alfa` accesible (Victòries 1, 2 retos).

Comprobaciones adicionales:
- `browser_network_requests` filtrando `googleapis|youtube`: sin peticiones (YouTube nunca llamado).
- Consola: solo `favicon.ico` (404 local y 403 externo), no relevante; el spec los filtra por `favicon.ico`.
- `node --check tests/INT-002-sprint2-flujo.spec.js`: sin errores de sintaxis.

## Por qué

- `@playwright/test` no está instalado (no figura en el stack/plan); el spec queda como documentación ejecutable estándar y el flujo se verificó con Playwright MCP, como indica `workflow.md`.
- Se usó arranque local porque el compose monta `./data` real y la spec exige `DATA_DIR` temporal.

## Archivos

- creado: `tests/INT-002-sprint2-flujo.spec.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/009_e2e-sprint2.md`
- leído: `AGENTS.md`, `.opencode/skills/github-24h/SKILL.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/stack.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `specs/008_e2e-sprint2.md`, `tests/INT-001-flujo-principal.spec.js`, `frontend/src/views/dashboard-view.vue`, `frontend/src/views/challenge-detail-view.vue`, `frontend/src/views/company-detail-view.vue`, `frontend/src/components/app-header.vue`, `frontend/src/router/index.js`, `frontend/src/views/login-view.vue`

### Archivos de test ejecutados y comandos exactos

- `tests/INT-002-sprint2-flujo.spec.js` — E2E con Playwright MCP (`browser_navigate`, `browser_find`, `browser_fill_form`, `browser_click`, `browser_network_requests`, `browser_console_messages`); no lo ejecuta Vitest porque `frontend/vitest.config.js` solo incluye `tests/T*.spec.js`.
- `node --check tests/INT-002-sprint2-flujo.spec.js` → exit 0.
- Backend Vitest: `npm --prefix backend test` → 11 archivos passed, 97 tests passed (exit 0): `tests/T001-challenge-videos.test.js`, `tests/T001-scaffold.test.js`, `tests/T002-challenge-winner.test.js`, `tests/T002-json-store.test.js`, `tests/T003-company-detail.test.js`, `tests/T003-materials-api.test.js`, `tests/T004-auth-api.test.js`, `tests/T004-dashboard.test.js`, `tests/T005-companies-api.test.js`, `tests/T006-youtube-service.test.js`, `tests/T007-challenges-api.test.js`.
- Frontend Vitest: `npm --prefix frontend test` → 9 archivos passed, 56 tests passed (exit 0): `tests/T001-scaffold.spec.js`, `tests/T005-challenge-detail-view.spec.js`, `tests/T006-company-detail-view.spec.js`, `tests/T007-dashboard-view.spec.js`, `tests/T008-auth-view.spec.js`, `tests/T009-challenge-list-view.spec.js`, `tests/T010-challenge-create-view.spec.js`, `tests/T011-challenge-ranking-view.spec.js`, `tests/T012-company-list-view.spec.js`.
- Build frontend: `npm --prefix frontend run build` → built in 145ms (exit 0).

## Resultado

Criterio de aceptación: **cumplido**.
- Pasos 1 a 5 del flujo E2E en verde con Playwright MCP; sin errores de consola relevantes (solo `favicon.ico`) y sin peticiones a YouTube.
- `tests/INT-002-sprint2-flujo.spec.js` existe con el prefijo `INT-002-`.
- Log en `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/009_e2e-sprint2.md`.
- Suites existentes backend (97/97), frontend (56/56) y build en verde.

## Problemas y pendientes

- Sin bugs de aplicación detectados.
- Pendiente revisión del revisor y CI (no consultado).
- `favicon.ico` devuelve 404/403 en consola; no afecta al flujo ni es error de la aplicación.
