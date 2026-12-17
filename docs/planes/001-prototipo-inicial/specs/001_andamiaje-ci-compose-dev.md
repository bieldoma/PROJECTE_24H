# 001 — Andamiaje, CI y Docker de desarrollo

Tarea: T001. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Crear el esqueleto del monorepo backend/frontend, las herramientas de calidad, el CI y el Docker de desarrollo, con todo en verde.

## Requisitos

- `backend/package.json`: ESM (`"type": "module"`), Node 24, Express 5, cors, bcrypt, jsonwebtoken; dev: Vitest, supertest, ESLint 9 flat config, Prettier. Scripts: `dev` (`node --watch src/index.js`), `test` (`vitest run`), `lint` (`eslint .`).
- `frontend/package.json`: ESM, Vue 3 Composition API, Pinia, Vue Router 4; dev: Vite, `@vitejs/plugin-vue`, Vitest, `@vue/test-utils`, jsdom, ESLint 9 + Prettier. Scripts: `dev`, `build`, `test` (`vitest run`), `lint`.
- `backend/vitest.config.js`: root del repo, incluye `tests/T*.test.js`, entorno node.
- `frontend/vitest.config.js`: root del repo, incluye `tests/T*.spec.js`, entorno jsdom.
- `backend/src/index.js`: `createApp()` con `express.json({ limit: '1mb' })`, CORS y 404 JSON `{ error: { code: 'NOT_FOUND', message: 'Route not found' } }`; arranca en `PORT` (3000 por defecto).
- `frontend/src/App.vue` mínimo renderizable; `main.js` monta la app.
- `.gitignore`: `node_modules/`, `.env`, `dist/`, `coverage/`, logs y temporales.
- `.env.example` en raíz con `NODE_ENV`, `PORT=3000`, `JWT_SECRET`, `FRONTEND_URL=http://localhost:5173`, `DATA_DIR=./data`, `YOUTUBE_API_KEY=` y `VITE_API_URL=http://localhost:3000/api`.
- `docker-compose.yml` de desarrollo: servicios `backend` (3000) y `frontend` (5173), código montado, recarga con `node --watch` y Vite `--host 0.0.0.0`, `VITE_API_URL=http://localhost:3000/api`, `DATA_DIR=/data`, volumen `./data:/data` y volúmenes de `node_modules`.
- `.github/workflows/ci.yml`: GitHub Actions, Node 24, `npm ci`, `npm run lint` y `npm test` en backend y frontend. Sin secretos.
- `package-lock.json` generados y versionados.
- No se crea todavía Docker de producción ni código de módulos.

## Criterios de aceptación

1. `npm run lint` y `npm test` pasan en backend y frontend.
2. El workflow de CI pasa en GitHub.
3. `docker compose up` levanta backend en 3000 y frontend en 5173 con recarga (validado con Docker MCP).
4. `tests/T001-scaffold.test.js` y `tests/T001-scaffold.spec.js` pasan.
