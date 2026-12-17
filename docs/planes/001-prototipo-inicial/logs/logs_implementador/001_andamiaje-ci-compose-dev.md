# 001 — Andamiaje, CI y Docker de desarrollo

- Plan: 001-prototipo-inicial
- Tarea: T001
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo

Se creó el andamiaje completo del monorepo: `backend/` con Express 5 en ESM, `createApp()` con `express.json({ limit: '1mb' })`, CORS desde `FRONTEND_URL` y 404 JSON con el formato común; arranque con `node --watch` en el puerto 3000 solo cuando el archivo es punto de entrada. `frontend/` con Vue 3, Pinia, Vue Router 4, Vite, `App.vue` mínimo y `main.js`. ESLint 9 flat config y Prettier en ambos proyectos, Vitest con root en la raíz del repo e `include` de `tests/T*.test.js` (node) y `tests/T*.spec.js` (jsdom). Se generaron y versionaron los `package-lock.json`. Se añadieron `.gitignore`, `.env.example`, `docker-compose.yml` de desarrollo y `.github/workflows/ci.yml` con Node 24, `npm ci`, lint y test por proyecto, sin secretos.

## Por qué

- Las configuraciones de Vitest apuntan a la raíz del repo porque los tests viven en `tests/`, fuera de `backend/` y `frontend/`.
- Se añadió `passWithNoTests: true` para que el andamiaje esté en verde antes de que el tester añada los archivos `T001-scaffold`; desaparece en cuanto existan tests.
- El compose de desarrollo usa directamente la imagen `node:24-alpine` con `npm install` en el `command`, sin Dockerfile: T013 creará los Dockerfiles de producción en esas mismas rutas y su spec exige mantener este compose sin cambios funcionales.
- `@eslint/js` se fijó a la rama 9 porque la versión 10 exige ESLint 10 como peer y el stack fija ESLint 9. No se usar ESLint 10 ni se relajaron peers con `--force`.
- No se crearon módulos funcionales ni Docker de producción, fuera del alcance de T001.

## Archivos

- creado: `.env.example`
- creado: `.github/workflows/ci.yml`
- creado: `.gitignore`
- creado: `backend/.prettierrc`
- creado: `backend/eslint.config.js`
- creado: `backend/package.json`
- creado: `backend/package-lock.json`
- creado: `backend/src/index.js`
- creado: `backend/vitest.config.js`
- creado: `docker-compose.yml`
- creado: `frontend/.prettierrc`
- creado: `frontend/eslint.config.js`
- creado: `frontend/index.html`
- creado: `frontend/package.json`
- creado: `frontend/package-lock.json`
- creado: `frontend/src/App.vue`
- creado: `frontend/src/main.js`
- creado: `frontend/vite.config.js`
- creado: `frontend/vitest.config.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/001_andamiaje-ci-compose-dev.md`
- leído: spec 001, plan 001, `workflow.md`, `stack.md`, `convenciones.md`, `proyecto.md`, `docs/plan.md`, spec 013, skill `github-24h` y `CodigoBiel.md`

## Resultado

Criterio de aceptación: cumplido en lo que compete a este agente.

- `npm run lint`: verde en backend y frontend.
- `npm test`: verde en ambos (sin archivos de test todavía; `passWithNoTests`).
- `npm run build` en frontend: correcto.
- `docker compose config`: válido.
- `docker compose up -d`: backend y frontend levantados; `GET /no-existe` devolvió 404 con `{"error":{"code":"NOT_FOUND","message":"Route not found"}}` y CORS; `GET /` en 5173 devolvió 200 con el HTML de Vite. Se paró con `docker compose down`.
- Comprobación adicional: `createApp()` importado sin abrir puerto; `bcrypt` carga correctamente.
- CI: workflow creado; su ejecución en GitHub la verifica el orquestador tras el push.
- `tests/T001-scaffold.test.js` y `tests/T001-scaffold.spec.js`: los escribe el tester, no este agente.

## Problemas y pendientes

- Pendiente: el tester debe crear los dos tests T001 y el revisor comprobar el commit contra la spec.
- Pendiente: confirmar en GitHub que el workflow pasa en verde (no ejecutable en local).
- No se verificó la recarga en caliente editando archivos; sí quedan configuradas `node --watch` y Vite `--host 0.0.0.0`.
- Avisos no bloqueantes de npm: ESLint 9.39.5 aparece como obsoleto aguas arriba (el stack fija ESLint 9) y hay 5 vulnerabilidades moderadas en dependencias de desarrollo del frontend.
- Se dejaron sin tocar, porque son cambios del usuario, `.opencode/agents/orquestador.md` y `opencode.jsonc`.
