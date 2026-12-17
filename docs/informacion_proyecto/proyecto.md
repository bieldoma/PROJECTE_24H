# Proyecto

## Objetivo

Prototipo web para el concurso 12-24H: el administrador crea un reto, la aplicación busca en YouTube los vídeos y Shorts publicados con el hashtag del reto, agrupa las publicaciones por canal de YouTube (empresa) y muestra qué empresa suma más visitas.

## Usuarios

- **Administrador** (una sola cuenta, se registra): crea retos y lanza la búsqueda en YouTube.
- **Público sin cuenta** (lectura total): consulta retos, ranking por reto (filtrable por hashtag) y busca empresas por nombre.

No hay más roles.

## Funcionalidades (MVP, sprint 1)

1. Registro inicial del administrador (solo si no existe ninguno) e inicio de sesión con JWT.
2. Crear un reto con hashtag, fecha de fin y material (dropdown desde `data/materials.json`).
3. Buscar en YouTube con un botón ("Buscar"): obtiene vídeos y Shorts con el hashtag publicados desde la creación del reto (máx. 50), crea/actualiza empresas y vídeos y refresca visitas y likes.
4. Listado de retos con filtro por hashtag.
5. Ranking de un reto: empresas participantes ordenadas por visitas sumadas (likes desempatan).
6. Listado/búsqueda de empresas por nombre.

## Fuera de alcance del MVP (sprints posteriores)

- Búsqueda automática/periódica.
- Dashboard.
- Detalle de reto con vídeos, links, títulos... y detalle de empresa con sus retos y victorias.
- Guardar ganador al pasar la fecha de fin (el ranking ya muestra primero al de más visitas).
- Instagram, Reels, posts de comunidad u otras redes (solo YouTube).
- Base de datos, edición, borrado, múltiples administradores, paginación, rate limiting.

## Plataforma

Aplicación web (backend Node/Express + frontend Vue), ejecutada con Docker: `docker-compose.yml` de desarrollo y `docker-compose.prod.yml` con Nginx para el servidor Linux.

## Idiomas

- Documentación `.md`: español.
- Interfaz de la app y errores visibles al usuario: catalán.
- Código e identificadores: inglés; comentarios: español.
- Logs y mensajes técnicos de la API: inglés.
- Tests (nombres y descripciones) y descripciones de commits: español; tipos de commit en inglés.

## Decisiones

Formato: fecha | bloque | decisión | origen. Un **supuesto** es una elección del bootstrap que el usuario puede cambiar.

| Fecha | Bloque | Decisión | Origen |
| --- | --- | --- | --- |
| 2026-12-17 | A | Publicaciones = vídeos + Shorts de YouTube; sin posts de comunidad ni Instagram | respuesta |
| 2026-12-17 | A | Empresa = canal de YouTube, global entre retos | respuesta |
| 2026-12-17 | A | Reto con una sola fecha: fecha de fin (`YYYY-MM-DD`, fin de día UTC) | respuesta |
| 2026-12-17 | A | Material = lista configurada en JSON, mostrada en dropdown | respuesta |
| 2026-12-17 | A | Los likes se muestran y desempatan el ranking | respuesta |
| 2026-12-17 | A | MVP = crear reto, botón buscar, listados y ranking; el resto para sprints posteriores | respuesta |
| 2026-12-17 | A | Web con Docker (dev + prod); un admin registrado; público con lectura total; ranking por reto | respuesta |
| 2026-12-17 | A | Persistencia en JSON; sin base de datos en el prototipo | respuesta |
| 2026-12-17 | B | Documentos `.md` en español; interfaz y errores visibles en catalán | respuesta |
| 2026-12-17 | B | Identificadores, archivos y JSON en inglés; comentarios en español | respuesta |
| 2026-12-17 | B | Logs/API técnica en inglés; tests y descripciones de commits en español (tipos en inglés) | respuesta |
| 2026-12-17 | C | Archivos y directorios en kebab-case; backend con sufijo de capa (`.route.js`, `.service.js`, `.repo.js`) | respuesta |
| 2026-12-17 | C | Rutas API plurales kebab-case; JSON/query camelCase; tipos PascalCase; constantes y env UPPER_SNAKE_CASE; BD futura snake_case; tests `TXXX-` / `INT-NNN-` | respuesta |
| 2026-12-17 | D | Monorepo con `backend/`, `frontend/`, `data/`, `tests/`, `docs/` y docker compose en la raíz | respuesta |
| 2026-12-17 | D | Backend por módulos de funcionalidad; frontend por tipo; tests en `tests/` de la raíz | respuesta |
| 2026-12-17 | D | Una rama por plan, sin ramas de tarea (skill `github-24h`) | respuesta |
| 2026-12-17 | D | Arranque de desarrollo con `docker compose up` desde la raíz (y `npm run dev` en cada proyecto) | respuesta |
| 2026-12-17 | E | Node 24 LTS + Express 5; npm; ESM; JavaScript | respuesta |
| 2026-12-17 | E | Capas rutas → servicios → repositorios; validación manual | respuesta |
| 2026-12-17 | E | Consola con niveles info/warn/error; puerto 3000 (`PORT`) | respuesta |
| 2026-12-17 | E | ESLint 9 (flat config) + Prettier | respuesta |
| 2026-12-17 | E | Librerías backend: `jsonwebtoken`, `bcrypt`, `cors`; YouTube con `fetch` nativo | supuesto |
| 2026-12-17 | F | Vue 3 + Vite, Composition API, JavaScript ESM | respuesta |
| 2026-12-17 | F | Pinia, Vue Router 4, CSS propio, wrapper propio con `fetch` | respuesta |
| 2026-12-17 | F | Vitest (componentes si la spec lo pide) y Playwright MCP para E2E | respuesta |
| 2026-12-17 | G | REST bajo `/api`, respuestas directas, errores `{ error: { code, message } }`, fechas ISO 8601 UTC | respuesta |
| 2026-12-17 | G | JWT (`Authorization: Bearer`) + bcrypt; registro inicial único del admin | respuesta |
| 2026-12-17 | G | Sin paginación; CORS solo `FRONTEND_URL`; cuerpo máx. 1 MB; sin rate limit | respuesta |
| 2026-12-17 | G | Endpoints MVP: auth (register/login/me), materials, challenges (CRUD mínimo + search + ranking), companies (list + get) | respuesta |
| 2026-12-17 | G | YouTube: `search.list` con el hashtag, hasta 50 resultados, publicados desde la creación del reto | respuesta |
| 2026-12-17 | G | Expiración del JWT: 24 h | supuesto |
| 2026-12-17 | H | JSON en `data/`: users, materials, challenges, companies, videos; UUID para `userId` y `challengeId`, ids de YouTube para empresas y vídeos; ranking al vuelo | respuesta |
| 2026-12-17 | H | Sin borrado ni edición; sin campo ganador guardado | respuesta |
| 2026-12-17 | I | Retos ordenados del más reciente al más antiguo; ranking por visitas desc, likes desc, nombre asc | respuesta |
| 2026-12-17 | I | Hashtag normalizado a minúsculas con `#`; material debe existir en `materials.json` | respuesta |
| 2026-12-17 | I | Errores cubiertos: 400 validación, 401 auth, 404 inexistente, 409 admin ya existe, 502 YouTube | respuesta |
| 2026-12-17 | J | Vitest + supertest; solo los casos de cada spec; JSON temporales y YouTube mockeado | respuesta |
| 2026-12-17 | K | Windows en desarrollo / Linux en producción; Node 24 instalado directamente (sin nvm) | respuesta |
| 2026-12-17 | K | Docker local para desarrollo y Docker de producción con Nginx preparado; subida al servidor por el usuario | respuesta |
| 2026-12-17 | K | Env: `YOUTUBE_API_KEY`, `JWT_SECRET`, `PORT`, `FRONTEND_URL`, `DATA_DIR`, `NODE_ENV`, `VITE_API_URL`; `.env` fuera de git y `.env.example` en la raíz | respuesta |
| 2026-12-17 | L | CI con GitHub Actions en `.github/workflows/ci.yml`, creado en la primera tarea del plan 001 | respuesta |
