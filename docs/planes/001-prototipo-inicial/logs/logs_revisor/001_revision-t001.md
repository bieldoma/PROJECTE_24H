# 001 — Revisión de T001 (andamiaje, CI y compose dev)

- Plan: 001-prototipo-inicial
- Tarea: T001
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se revisó

La implementación completa de T001: los commits `9bc59e7` (andamiaje), `d686df9` (tests), `5819c82` (arreglo de imports e ignores) y `bb6dea7` (reejecución), confrontados con la spec `001_andamiaje-ci-compose-dev.md`, el plan 001, `convenciones.md`, la skill `CodigoBiel` y la guía de ramas `github-24h`. Se leyeron los logs del implementador (001 y 002), del tester (001 y 002) y el diagnóstico `fallos/T001_001_fallos.md` con la decisión del usuario (opción A).

Nota de método: el permiso de shell está denegado para este rol, por lo que no se pudieron ejecutar `git show`, `git diff` ni `git status`. La revisión se hizo leyendo directamente el estado final de los archivos del cambio, que es equivalente para comprobar la spec. No se ejecutaron tests ni Docker: eso compete al tester y al orquestador.

## Comprobaciones

Requisitos de la spec (todos presentes en el estado final):

- `backend/package.json`: ESM, `engines` Node >=24, Express 5, cors, bcrypt, jsonwebtoken; dev con Vitest, supertest, ESLint 9 flat config y Prettier; scripts `dev` (`node --watch src/index.js`), `test` y `lint`. Cumplido.
- `frontend/package.json`: ESM, Vue 3, Pinia, Vue Router 4; dev con Vite, `@vitejs/plugin-vue`, Vitest, `@vue/test-utils`, jsdom, ESLint 9 y Prettier; scripts `dev`, `build`, `test`, `lint`. Cumplido.
- `backend/vitest.config.js`: `root` en la raíz, `include: ['tests/T*.test.js']`, entorno `node`. Cumplido.
- `frontend/vitest.config.js`: `root` en la raíz, `include: ['tests/T*.spec.js']`, entorno `jsdom`. Cumplido.
- `backend/src/index.js`: `createApp()` exportada, `express.json({ limit: '1mb' })`, CORS desde `FRONTEND_URL`, 404 JSON con `{ error: { code: 'NOT_FOUND', message: 'Route not found' } }`, arranque en `PORT` con valor por defecto 3000 y solo como punto de entrada. Cumplido.
- `frontend/src/App.vue` mínimo con `<h1>Projecte 24H</h1>` y `main.js` que monta la app. Cumplido.
- `.gitignore`: `node_modules/`, `.env`, `dist/`, `coverage/`, `/logs/`, `*.log`, `tmp/` y `temp/`. Cumplido.
- `.env.example` en raíz con las siete variables pedidas, con `PORT=3000`, `DATA_DIR=./data`, `FRONTEND_URL=http://localhost:5173`, `YOUTUBE_API_KEY=` y `VITE_API_URL=http://localhost:3000/api`. Cumplido.
- `docker-compose.yml`: servicios `backend` (3000) y `frontend` (5173), código montado, volúmenes anónimos de `node_modules`, `./data:/data`, `DATA_DIR=/data`, `VITE_API_URL=http://localhost:3000/api`; `npm run dev` usa `node --watch` y `vite --host 0.0.0.0`. Cumplido.
- `.github/workflows/ci.yml`: Node 24, `npm ci`, `npm run lint` y `npm test` por paquete; sin secretos. Cumplido.
- `backend/package-lock.json` y `frontend/package-lock.json` presentes con `lockfileVersion: 3` y dependencias coherentes con los `package.json`. Cumplido.
- Sin Dockerfile, `docker-compose.prod.yml`, módulos, stores, vistas ni componentes: no se amplía el alcance. Cumplido.
- Aliases de la opción A correctos: `supertest` hacia `backend/node_modules/supertest` y `@vue/test-utils` hacia `frontend/node_modules/@vue/test-utils`; no se aliasó `vitest` y el motivo está justificado en el log del arreglo. `passWithNoTests` retirado. Cumplido.

Criterios de aceptación: lint y test en verde según el log de reejecución del tester; CI del run 50173581770 en verde según el encargo; Docker validado por el implementador con Docker MCP; los dos tests `T001-*` pasan. Cumplido.

Convenciones y estándar: documentación en español ✅, errores e interfaz en catalán (`lang="ca"`, título y `h1` en catalán) ✅, identificadores en inglés ✅, comentarios en español y en mayúsculas ✅, nombres de archivos de test con prefijo `T001-` ✅, descripciones de tests en español ✅, logs del implementador y del tester presentes ✅. Sin operadores ternarios ni funciones flecha en el código de aplicación.

## Resultado

**Veredicto: APROBADO CON NOTAS.**

La spec 001 está completa, el alcance no se amplía, no hay secretos en los archivos revisados (`.env` existe solo en local y está cubierto por `.gitignore`), y los cinco criterios de aceptación están justificados en los logs y en el CI.

Incumplimiento no bloqueante (regla obligatoria de `CodigoBiel` §3.1 y §7.2):

- `tests/T001-scaffold.test.js`, callbacks de `describe` e `it` (líneas 5-6): usan funciones flecha `() =>` y `async () =>`.
- `tests/T001-scaffold.spec.js`, callbacks de `describe` e `it` (líneas 5-6): usan funciones flecha `() =>`.

La regla prohíbe funciones flecha en cualquier callback y no prevé excepción para tests. Debe corregirlo el tester (los tests son suyos, no del implementador) sustituyéndolas por funciones con nombre o declaraciones `function`, sin tocar la lógica ni los nombres de los casos. No afecta a la funcionalidad ni a la spec, por lo que no se rechaza la tarea, pero debe quedar resuelto antes del cierre del plan si se aplica el estándar con rigor.

## Problemas y pendientes

- No se pudo verificar con git la lista exacta de archivos versionados ni el historial de commits porque el shell está denegado para el revisor; la comprobación de `.env` no filtrado se apoya en `.gitignore` y en el `git check-ignore` registrado por el implementador en su log 002.
- Pendiente de confirmación por el orquestador: CI en verde (run 50173581770 comunicado en el encargo).
- El workflow (`workflow.md`, línea 76) exige que cada log va en el mismo commit que la acción que documenta. Este encargo prohíbe expresamente hacer commit al revisor: el log queda sin commitear y el orquestador debe decidir cómo incorporarlo.
- Corrección pendiente del tester: funciones flecha en los dos tests de scaffold, según el apartado "Resultado".
