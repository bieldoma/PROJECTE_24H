# 001 — Tests de andamiaje

- Plan: 001-prototipo-inicial
- Tarea: T001
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo

Se crearon los dos tests de T001 en la raíz del repo: `tests/T001-scaffold.test.js` (backend, Vitest node + supertest: la app Express responde 404 con `{ error: { code: 'NOT_FOUND', message: 'Route not found' } }`) y `tests/T001-scaffold.spec.js` (frontend, Vitest jsdom + Vue Test Utils: `App.vue` monta y muestra el `h1` `Projecte 24H`). Se ejecutaron lint y tests en backend y frontend.

## Por qué

- Los tests usan imports estándar (`supertest`, `@vue/test-utils`, `vitest`) e importan la app desde `../backend/src/index.js` y `../frontend/src/App.vue`, respetando el `root` del repo que fijan `backend/vitest.config.js` y `frontend/vitest.config.js`.
- No se tocó código de aplicación ni configuración de Vitest/ESLint: los fallos se registran para que el orquestador los derive.

## Archivos

- creado: `tests/T001-scaffold.test.js`
- creado: `tests/T001-scaffold.spec.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/001_tests-scaffold.md`
- leído: AGENTS.md, skill `github-24h`, `workflow.md`, `plan.md`, spec 001, `backend/vitest.config.js`, `frontend/vitest.config.js`, `backend/src/index.js`, `backend/package.json`, `backend/eslint.config.js`, `frontend/src/App.vue`, `frontend/src/main.js`, `frontend/package.json`, `frontend/eslint.config.js`, `.github/workflows/ci.yml`, `.gitignore`, `.env.example`, `docker-compose.yml`, log del implementador 001

### Archivos de test ejecutados y comandos exactos

- `tests/T001-scaffold.test.js` — backend: `npm run lint` y `npm test` (cwd `backend`)
- `tests/T001-scaffold.spec.js` — frontend: `npm run lint` y `npm test` (cwd `frontend`)

## Resultado

Criterio de aceptación: **no cumplido** (tests rojos por configuración, lint de frontend rojo por artefacto local).

### Backend — `npm run lint` (cwd `backend`)

VERDE.

```
ESLint: No issues found
```

### Backend — `npm test` (cwd `backend`)

ROJO.

```
 RUN  v5.1.2

 ❯ tests/T001-scaffold.test.js (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/T001-scaffold.test.js [ tests/T001-scaffold.test.js ]
Error: Cannot find package 'supertest' imported from .../tests/T001-scaffold.test.js
 ❯ tests/T001-scaffold.test.js:1:1
      1| import request from 'supertest';
       | ^
      2| import { describe, expect, it } from 'vitest';
      3| import { createApp } from '../backend/src/index.js';

 Test Files  1 failed (1)
      Tests  no tests
```

Causa probable: los tests viven en `tests/` (raíz del repo) y no existe `node_modules` en la raíz; `backend/vitest.config.js` fija `root` a la raíz pero no resuelve paquetes de `backend/node_modules` desde archivos de `tests/`. Lo mismo afectaría a `vitest`.

### Frontend — `npm run lint` (cwd `frontend`)

ROJO.

```
ESLint: 31 errors, 0 warnings in 1 files
Top rules:
  no-unused-vars (23x)
  no-setter-return (3x)
  no-empty (3x)
  no-prototype-builtins (1x)
  no-undef (1x)

Top files:
  index-KKK4bbRB.js (31 issues)
```

Causa probable: existe un `frontend/dist/` local sin trackear (ignorado por `.gitignore`) y `frontend/eslint.config.js` no ignora `dist/`. En CI no existe `dist` antes del lint porque se ejecuta antes de cualquier build.

### Frontend — `npm test` (cwd `frontend`)

ROJO.

```
 RUN  v5.1.2

 ❯ tests/T001-scaffold.spec.js (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/T001-scaffold.spec.js [ tests/T001-scaffold.spec.js ]
Error: Failed to resolve import "@vue/test-utils" from "../tests/T001-scaffold.spec.js". Does the file exist?
  Plugin: vite:import-analysis
  File: .../tests/T001-scaffold.spec.js:1:23
  1  |  import { mount } from '@vue/test-utils';
     |                         ^
  2  |  import { describe, expect, it } from 'vitest';
  3  |  import App from '../frontend/src/App.vue';

 Test Files  1 failed (1)
      Tests  no tests
```

Causa probable: mismo problema de resolución de paquetes; `frontend/vitest.config.js` fija `root` a la raíz pero los archivos de `tests/` no encuentran `frontend/node_modules`.

## Problemas y pendientes

- Backend: resolver la resolución de dependencias para `tests/` (p. ej. alias o `resolve` en `backend/vitest.config.js` hacia `backend/node_modules`, o configuración equivalente) para que `supertest` y `vitest` se importen desde tests en la raíz. No lo corrige el tester.
- Frontend: igual para `@vue/test-utils` y `vitest` en `frontend/vitest.config.js`, y añadir `dist/` a los ignores de `frontend/eslint.config.js` para que el lint local no falle con artefactos de build.
- Reproducción: `cd backend; npm test`, `cd frontend; npm test`, `cd frontend; npm run lint`.
- No se verificó Docker, CI ni `.env` (fuera del alcance del tester en esta pasada).
