# PROJECTE_24H

![Pantalla de inicio de sesión](frontend/public/login-cleanroom.png)

Aplicación web para el concurso 12-24H: el administrador crea un reto y la aplicación busca en YouTube los vídeos y Shorts publicados con el hashtag del reto, los agrupa por canal de YouTube (empresa) y muestra qué empresa suma más visitas. Está pensada para el administrador del concurso (crear retos y lanzar búsquedas) y para el público sin cuenta, que consulta retos, ranking y empresas en modo lectura.

## Características principales

- Registro inicial único del administrador e inicio de sesión con JWT.
- Creación de retos con hashtag, fecha límite y material (valores en catalán: `plastic`, `alumini`, `cartró`, `paper`).
- Búsqueda manual en YouTube Data API v3 de vídeos y Shorts con el hashtag del reto (máx. 50), con creación/actualización de empresas y vídeos.
- Listado de retos con filtro por hashtag y ranking por reto ordenado por visitas (likes como desempate).
- Listado y búsqueda de empresas, detalle de empresa con sus retos y victorias, y detalle de reto con sus vídeos.
- Dashboard de administrador con contadores y listados.
- Interfaz y errores visibles en catalán.

## Requisitos

- Node.js 24 LTS y npm (el backend usa ESM y JavaScript; el frontend usa Vue 3 + Vite).
- Docker Desktop / Docker Engine con Docker Compose v2 para el arranque con contenedores.
- Clave de YouTube Data API v3 (`YOUTUBE_API_KEY`).
- No hay base de datos: la persistencia son los ficheros JSON de `data/`.

## Instalación

Con Docker (desarrollo):

```bash
cp .env.example .env
docker compose up
```

Con Docker (producción):

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Sin Docker, por paquetes:

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

Tests y lint:

```bash
cd backend
npm test
npm run lint
```

```bash
cd frontend
npm run test
npm run lint
```

## Configuración y uso

Las variables se documentan en `.env.example`; el `.env` real está en `.gitignore`:

- `YOUTUBE_API_KEY`: clave de YouTube Data API v3 (backend).
- `JWT_SECRET`: secreto para firmar los JWT (backend).
- `PORT`: puerto del API, por defecto `3000` (backend).
- `FRONTEND_URL`: origen permitido por CORS (backend).
- `DATA_DIR`: carpeta de los JSON, por defecto `data/` en la raíz (backend).
- `NODE_ENV`: `development`, `production` o `test` (backend).
- `VITE_API_URL`: URL base de la API para el frontend (por defecto `http://localhost:3000/api` en desarrollo).

Uso básico: entrar en la interfaz (desarrollo en `http://localhost:5173`), registrar el primer administrador desde la pantalla de login, crear un reto en *Crear repte* y lanzar la búsqueda en el detalle del reto. El público puede ver retos, rankings y empresas sin iniciar sesión.

## Estructura del proyecto

- `backend/`: API Express 5 por capas (rutas → servicios → repositorios).
- `backend/src/index.js`: arranque de Express, CORS, rutas `/api` y manejo de errores.
- `backend/src/config/`: lectura de entorno, errores HTTP, validación y almacén JSON.
- `backend/src/modules/auth/`: registro inicial, login, JWT y middleware de autenticación.
- `backend/src/modules/materials/`: lista de materiales desde `data/materials.json`.
- `backend/src/modules/challenges/`: creación, listado, detalle, búsqueda y ranking de retos.
- `backend/src/modules/companies/`: consulta y detalle de empresas (canales de YouTube).
- `backend/src/modules/youtube/`: cliente de YouTube Data API v3, servicio y repositorio de vídeos.
- `backend/src/modules/dashboard/`: métricas del dashboard de administrador.
- `frontend/`: SPA Vue 3 con Composition API, Pinia, Vue Router 4 y CSS propio.
- `frontend/src/views/`: vistas de login, retos, crear reto, ranking, detalle, empresas y dashboard.
- `frontend/src/components/`: componentes reutilizables (cabecera, tarjetas de reto y empresa).
- `frontend/src/stores/`: stores de Pinia (`auth`, `challenges`, `companies`).
- `frontend/src/services/api.js`: wrapper propio sobre `fetch` con JWT y errores comunes.
- `frontend/src/router/index.js`: rutas públicas y rutas de admin protegidas.
- `frontend/public/login-cleanroom.png`: imagen usada en la pantalla de login y en este README.
- `data/`: persistencia JSON (`users`, `materials`, `challenges`, `companies`, `videos`).
- `tests/`: tests de backend y frontend (`TXXX-*`) y E2E (`INT-*`), con `tests/helpers/`.
- `docs/`: documentación del proyecto, módulos y planes.
- `docker-compose.yml`: entorno de desarrollo (backend + frontend con recarga).
- `docker-compose.prod.yml`: entorno de producción (backend + Nginx con el frontend).
- `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`: imágenes y proxy de `/api`.
- `.github/workflows/ci.yml`: CI de GitHub Actions (lint y tests de backend y frontend).
- `.env.example`: plantilla de variables de entorno.

## Estado actual

- Plan 001 (prototipo inicial): completado.
- Plan 002 (detalles ganador y dashboard): completado.
- Plan 003 (mejoras UI): completado.
- No hay plan activo (`docs/informacion_proyecto/memoria.md`).

## Problemas conocidos

- No hay errores abiertos documentados en `docs/planes/`.
- [PENDIENTE] Otros problemas conocidos fuera de los planes documentados.

## Pendientes

- Búsqueda automática o periódica en YouTube (fuera del MVP).
- Guardado del ganador al pasar la fecha de fin como proceso programado (el ranking ya ordena por visitas y el ganador se guarda de forma perezosa).
- Edición y borrado de retos, múltiples administradores, paginación y rate limiting (fuera del alcance actual).
- Integración con otras redes sociales distintas de YouTube (fuera del alcance actual).

## Documentación adicional

- `docs/plan.md`: arquitectura base aprobada.
- `docs/informacion_proyecto/proyecto.md`: producto, alcance y decisiones.
- `docs/informacion_proyecto/arquitectura.md`: árbol de directorios, capas y API.
- `docs/informacion_proyecto/stack.md`: versiones, comandos y variables de entorno.
- `docs/informacion_proyecto/convenciones.md`: nomenclatura e idiomas.
- `docs/informacion_proyecto/memoria.md`: estado e historial de planes.
- `docs/informacion_proyecto/modulos/`: documentación de `auth`, `materials`, `challenges`, `companies`, `youtube`, `dashboard` y `frontend`.
- `docs/planes/`: planes de cambio y sus specs.

## Licencia y autor

- Licencia: [PENDIENTE]
- Autor: [PENDIENTE]
