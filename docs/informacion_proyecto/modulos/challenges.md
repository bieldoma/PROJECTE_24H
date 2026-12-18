# Módulo challenges

## Responsabilidad

Crear retos, listarlos, consultarlos, lanzar la búsqueda y mostrar el ranking de empresas de un reto.

## Especificación

- Crear reto (admin): `hashtag` (obligatorio; normalizado a minúsculas con `#` delante), `endDate` (`YYYY-MM-DD`, hoy o futura, guardada como `23:59:59.999Z` de ese día) y `material` (debe existir en `materials.json`). Errores: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`.
- Listado público con filtro opcional `hashtag` (se normaliza igual). Orden: más recientes primero (`createdAt` desc).
- Ranking público de un reto: suma `views` y `likes` de sus vídeos agrupados por empresa; orden: visitas desc, likes desc, nombre asc. Reto inexistente: `404 NOT_FOUND`.
- La búsqueda se delega al módulo `youtube` y actualiza `lastSearchAt`.
- Búsqueda sin resultados: `200` con ceros.

## API

| Método | Ruta | Acceso | Entrada | Salida |
| --- | --- | --- | --- | --- |
| POST | `/api/challenges` | admin | `{ hashtag, endDate, material }` | `201` reto |
| GET | `/api/challenges?hashtag=` | público | — | `200` lista de retos |
| GET | `/api/challenges/:challengeId` | público | — | `200` reto |
| POST | `/api/challenges/:challengeId/search` | admin | — | `200 { videosFound, newVideos, newCompanies }` |
| GET | `/api/challenges/:challengeId/ranking` | público | — | `200 [{ position, companyId, name, handle, thumbnailUrl, totalViews, totalLikes, videoCount }]` |

Reto: `{ challengeId, hashtag, endDate, material, createdBy, createdAt, lastSearchAt }`.

Errores: `400 VALIDATION_ERROR`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `502 YOUTUBE_API_ERROR`.

## Datos

`data/challenges.json`. El ranking se calcula al vuelo desde `videos.json` y `companies.json`; no se guarda.

## Flujo

1. Admin crea el reto.
2. Admin pulsa "Buscar" → `search` (delegado a `youtube`).
3. Público consulta retos y ranking.

## Permisos

Lectura pública; creación y búsqueda solo admin.

## Estado actual

Implementado en T007 (plan 001) junto con la búsqueda de youtube (T006): creación con validaciones, listado/filtro, detalle, búsqueda y ranking; tests `tests/T007-challenges-api.test.js` verdes.
