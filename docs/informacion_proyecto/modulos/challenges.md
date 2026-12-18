# Módulo challenges

## Responsabilidad

Crear retos, listarlos, consultarlos, lanzar la búsqueda y mostrar el ranking de empresas de un reto.

## Especificación

- Crear reto (admin): `hashtag` (obligatorio; normalizado a minúsculas con `#` delante), `endDate` (`YYYY-MM-DD`, hoy o futura, guardada como `23:59:59.999Z` de ese día) y `material` (debe existir en `materials.json`). Errores: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`.
- Listado público con filtro opcional `hashtag` (se normaliza igual). Orden: más recientes primero (`createdAt` desc).
- Ranking público de un reto: suma `views` y `likes` de sus vídeos agrupados por empresa; orden: visitas desc, likes desc, nombre asc. Reto inexistente: `404 NOT_FOUND`.
- La búsqueda se delega al módulo `youtube` y actualiza `lastSearchAt`.
- Búsqueda sin resultados: `200` con ceros.
- Vídeos de un reto (público): los vídeos del reto con `companyName` (vacío si la empresa no existe) ordenados por `views` desc, `likes` desc, `publishedAt` desc; reto inexistente `404 NOT_FOUND`; sin vídeos `200 []`.
- Ganador perezoso: al leer un reto terminado (`endDate` pasada) con vídeos y sin `winner`, se guarda la primera entrada del ranking en `challenges.json` (una sola vez, sin recalcular, sin cron). `winner` es `null` o `{ companyId, name, handle, thumbnailUrl, totalViews, totalLikes, videoCount, savedAt }`.

## API

| Método | Ruta | Acceso | Entrada | Salida |
| --- | --- | --- | --- | --- |
| POST | `/api/challenges` | admin | `{ hashtag, endDate, material }` | `201` reto |
| GET | `/api/challenges?hashtag=` | público | — | `200` lista de retos |
| GET | `/api/challenges/:challengeId` | público | — | `200` reto |
| POST | `/api/challenges/:challengeId/search` | admin | — | `200 { videosFound, newVideos, newCompanies }` |
| GET | `/api/challenges/:challengeId/ranking` | público | — | `200 [{ position, companyId, name, handle, thumbnailUrl, totalViews, totalLikes, videoCount }]` |
| GET | `/api/challenges/:challengeId/videos` | público | — | `200 [{ videoId, challengeId, companyId, companyName, title, url, thumbnailUrl, isShort, publishedAt, views, likes, fetchedAt }]` |

Reto: `{ challengeId, hashtag, endDate, material, createdBy, createdAt, lastSearchAt, winner }` (`winner` puede faltar en JSON antiguos y se devuelve como `null`).

Errores: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `502 YOUTUBE_API_ERROR`.

## Datos

`data/challenges.json`. El ranking se calcula al vuelo desde `videos.json` y `companies.json`; solo el `winner` de retos terminados se persiste en `challenges.json`.

## Flujo

1. Admin crea el reto.
2. Admin pulsa "Buscar" → `search` (delegado a `youtube`).
3. Público consulta retos y ranking.

## Permisos

Lectura pública; creación y búsqueda solo admin.

## Estado actual

Implementado en T007 (plan 001) junto con la búsqueda de youtube (T006): creación con validaciones, listado/filtro, detalle, búsqueda y ranking; tests `tests/T007-challenges-api.test.js` verdes. Ampliado en el plan 002: vídeos de un reto (T001, `tests/T001-challenge-videos.test.js`) y ganador perezoso (T002, `tests/T002-challenge-winner.test.js`); `T007-challenges-api.test.js` actualizado a 8 claves con `winner: null`.
