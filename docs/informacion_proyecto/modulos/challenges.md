# Módulo challenges

## Responsabilidad

Crear, editar, eliminar, listar, consultar y paginar retos, lanzar la búsqueda y mostrar el ranking de empresas de un reto.

## Especificación

- Crear reto (admin): `hashtag` (obligatorio; normalizado a minúsculas con `#`), `endDate` (`YYYY-MM-DD`, hoy o futura, guardada como `23:59:59.999Z`) y `material` (debe existir en `materials.json`). Errores: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`.
- Editar reto (admin): `PUT /api/challenges/:challengeId` con `{ hashtag, endDate, material }` (obligatorios), con las mismas validaciones que la creacion. Conserva `challengeId`, `createdBy`, `createdAt`, `lastSearchAt` y `winner`. Errores: `400`, `401`, `404 NOT_FOUND`. Devuelve `200` con el reto actualizado.
- Eliminar reto (admin): `DELETE /api/challenges/:challengeId` borra el reto y todos sus vídeos de `videos.json`; conserva las empresas de `companies.json`. Errores: `401`, `404`. Devuelve `204` sin cuerpo.- Listado publico paginado: `GET /api/challenges?hashtag=&page=&limit=` devuelve `{ items, total, page, limit, totalPages }`. `page` entero >= 1 (por defecto 1) y `limit` entero entre 1 y 50 (por defecto 10); valores invalidos dan `400 VALIDATION_ERROR`. El filtro `hashtag` (normalizado) se aplica antes de ordenar y paginar. `totalPages = Math.ceil(total / limit)` (0 si `total` es 0).
- Orden: primero los retos activos (`endDate` posterior al instante actual) por `endDate` ascendente (el que acaba antes, primero); despues los caducados por `endDate` descendente (el mas reciente, primero). Empates: `createdAt` descendente y `challengeId` ascendente.
- Ranking publico de un reto: suma `views` y `likes` de sus vídeos agrupados por empresa; orden: visitas desc, likes desc, nombre asc. Reto inexistente: `404 NOT_FOUND`.
- La búsqueda se delega al módulo `youtube` y actualiza `lastSearchAt`. Sin resultados: `200` con ceros.- Vídeos de un reto (publico): los vídeos del reto con `companyName` (vacio si la empresa no existe) ordenados por `views` desc, `likes` desc, `publishedAt` desc; reto inexistente `404 NOT_FOUND`; sin vídeos `200` con lista vacia.
- Ganador perezoso: al leer un reto terminado (`endDate` pasada) con vídeos y sin `winner`, se guarda la primera entrada del ranking en `challenges.json` (una sola vez, sin recalcular, sin cron). `winner` es `null` o `{ companyId, name, handle, thumbnailUrl, totalViews, totalLikes, videoCount, savedAt }`. La resolucion perezosa se aplica también a cada reto devuelto por el listado paginado.## API

| Metodo | Ruta | Acceso | Entrada | Salida |
| --- | --- | --- | --- | --- |
| POST | `/api/challenges` | admin | `{ hashtag, endDate, material }` | `201` reto |
| GET | `/api/challenges?hashtag=&page=&limit=` | publico | - | `200` pagina || PUT | `/api/challenges/:challengeId` | admin | `{ hashtag, endDate, material }` | `200` reto |
| DELETE | `/api/challenges/:challengeId` | admin | - | `204` sin cuerpo |
| GET | `/api/challenges/:challengeId` | publico | - | `200` reto |
| POST | `/api/challenges/:challengeId/search` | admin | - | `200` resultado || GET | `/api/challenges/:challengeId/ranking` | publico | - | `200` ranking |
| GET | `/api/challenges/:challengeId/videos` | publico | - | `200` videos |

Reto: `{ challengeId, hashtag, endDate, material, createdBy, createdAt, lastSearchAt, winner }` (`winner` puede faltar en JSON antiguos y se devuelve como `null`).

Errores: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `502 YOUTUBE_API_ERROR`.

## Datos

`data/challenges.json`. El ranking se calcula al vuelo desde `videos.json` y `companies.json`; solo el `winner` de retos terminados se persiste en `challenges.json`. Al eliminar un reto se borran sus videos de `videos.json`.## Flujo

1. Admin crea el reto y puede editarlo o eliminarlo.
2. Admin pulsa "Cercar" y la busqueda se delega a `youtube`.
3. Publico consulta el listado paginado, el detalle y el ranking.

## Permisos

Lectura publica; creacion, edicion, borrado y busqueda solo admin.

## Interfaz

El listado `/challenges` muestra controles "Anterior" / "Següent" e indicador "Pàgina X de Y", y mantiene el filtro `hashtag` al cambiar de pagina. El detalle `/challenges/:challengeId/videos` ofrece a los admins los botones Editar y Eliminar: la edicion usa el modal `challenge-edit-modal.vue` y el borrado el modal de confirmacion `challenge-delete-modal.vue`. En el listado, las tarjetas de los admins muestran botones Editar/Eliminar. Las paginas `/challenges/:challengeId/edit` siguen existiendo.## Estado actual

Implementado en T007 (plan 001) con busqueda (T006): creacion, listado/filtro, detalle, busqueda y ranking. Ampliado en el plan 002 con vídeos de reto (T001) y ganador perezoso (T002). Ampliado en el plan 004: PUT y DELETE de retos (T003), paginacion y ordenacion con respuesta `{ items, total, page, limit, totalPages }` (T004) e interfaz con modales y botones de admin (T006); tests `tests/T003-challenges-crud-api.test.js`, `tests/T004-challenges-pagination.test.js` y `tests/T006-challenge-crud-view.spec.js`, con `T007-challenges-api.test.js`, `T002-challenge-winner.test.js` y `T009-challenge-list-view.spec.js` adaptados.