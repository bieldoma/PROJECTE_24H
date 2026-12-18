# Log orquestador — Verificación T014 y cierre

Fecha: 2026-12-18
Tarea: T014 (tests E2E de integración) — intento 1 de 3
Rama: `plan/001-prototipo-inicial`

## Commits de la tarea

- Tester: `7428536 test(T008): tests de auth, store y guard`.
- Tester: `2289c36 test(T009): tests de listado de retos`.
- Tester: `cd947a9 test(T010): tests de crear reto`.
- Tester: `67a82de test(T011): tests de ranking y busqueda`.
- Tester: `7dba876 test(T012): tests de empresas`.
- Tester: `c6d1a03 test(INT-001): flujo principal E2E con Playwright MCP`.

## Verificación local (solo local, sin CI por petición del usuario)

- Backend lint: verde.
- Backend tests: 7 archivos, 71 tests verdes.
- Frontend lint: verde.
- Frontend tests: 6 archivos, 33 tests verdes.
- Frontend build: verde (48 módulos).
- `data/users.json` y `data/challenges.json` restaurados a `[]` (coincide con HEAD); `data/` real sin cambios.

## E2E (Playwright MCP)

- Ejecutado contra `http://localhost:5173` y backend en `3000` con `DATA_DIR` temporal (`%TEMP%/projecte24h-e2e-data`) y `YOUTUBE_API_KEY` vacío.
- Los 7 pasos de la spec pasaron: login/registro, redirección a `/challenges`, crear `#reciclatge` y redirección al ranking, filtro en `/challenges`, ranking vacío, empresas con estado vacío, logout y guard a `/login`.
- Sin llamadas a youtube/googleapis; único 404 de `/favicon.ico`.
- `tests/INT-001-flujo-principal.spec.js` usa sintaxis `@playwright/test`, no instalado en el proyecto: no se ejecuta automáticamente con Vitest ni CI. Queda como pendiente/riesgo documentado.

## Pendiente / no testeado

- Docker de producción real no levantado ni persistencia real de `data/` comprobada.
- Recarga caliente de Docker dev no verificada editando archivos.
- `@playwright/test` no instalado para automatizar INT-001.
- `.env` local ignorado por git; no se commitea.

## Decisión

Criterio de aceptación cumplido con Playwright MCP. T014 marcada como `hecha` en `plan.md`; plan 001 marcado como `completado`.
