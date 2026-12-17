# Plan base de arquitectura

- Estado: aprobada
- Fecha de aprobación: 2026-12-17

Arquitectura base del prototipo. Las decisiones de aquí no cambian sin un plan de cambio.

## Stack fijado

| Parte | Stack |
| --- | --- |
| Backend | Node.js 24 LTS, Express 5, npm, ESM, JavaScript, capas rutas → servicios → repositorios, JSON en `data/`, validación manual, JWT + bcrypt, consola, ESLint 9 + Prettier, Vitest + supertest |
| Frontend | Vue 3 + Vite, Pinia, Vue Router 4, CSS propio, wrapper `fetch`, ESLint 9 + Prettier, Vitest (y Playwright MCP para E2E) |
| API | REST `/api`, respuestas directas, errores `{ error: { code, message } }`, fechas ISO 8601 UTC, sin paginación, CORS por `FRONTEND_URL`, cuerpo máx. 1 MB |
| Datos | JSON en `data/`: users, materials, challenges, companies, videos. UUID para `userId`/`challengeId`; ids de YouTube para empresas y vídeos |
| Ejecución | Docker: `docker-compose.yml` (dev) y `docker-compose.prod.yml` (producción con Nginx) |
| Tests | `tests/` en la raíz con prefijo `TXXX-` / `INT-NNN-`; JSON temporales y YouTube mockeado |
| CI | GitHub Actions (`.github/workflows/ci.yml`), lo crea la primera tarea del plan 001 |

Versiones y comandos: `informacion_proyecto/stack.md`. Convenciones: `informacion_proyecto/convenciones.md`.

## Módulos

| Módulo | Responsabilidad | Documento |
| --- | --- | --- |
| auth | Registro inicial del admin, login, JWT | [auth](informacion_proyecto/modulos/auth.md) |
| materials | Lista de materiales desde JSON | [materials](informacion_proyecto/modulos/materials.md) |
| challenges | Retos, búsqueda y ranking | [challenges](informacion_proyecto/modulos/challenges.md) |
| companies | Consulta de empresas (canales) | [companies](informacion_proyecto/modulos/companies.md) |
| youtube | Cliente de YouTube Data API v3 | [youtube](informacion_proyecto/modulos/youtube.md) |
| frontend | Interfaz Vue (pública y admin) | [frontend](informacion_proyecto/modulos/frontend.md) |

## Decisiones que no cambian sin plan

- El prototipo no usa base de datos: persistencia en JSON (`data/`). El paso a BD será un plan posterior.
- Una empresa = un canal de YouTube (global entre retos).
- Empresa y vídeos se crean solo en la búsqueda manual ("Buscar"); no hay búsqueda automática todavía.
- Solo YouTube (vídeos + Shorts). Sin Instagram ni posts de comunidad.
- Un solo administrador; el público tiene lectura total.
- Ranking por reto: visitas desc, likes desc, nombre asc; calculado al vuelo.
- Sin borrado, edición ni campo ganador guardado.
- Sin ramas de tarea: una rama por plan (skill `github-24h`).
- Documentación en español; interfaz y errores visibles en catalán.
