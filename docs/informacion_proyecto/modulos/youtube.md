# Módulo youtube

## Responsabilidad

Hablar con YouTube Data API v3 y convertir los resultados en empresas y vídeos del reto.

## Especificación

Cada búsqueda de un reto:

1. `search.list` con `part=snippet`, `type=video`, `q=<hashtag>`, `maxResults=50` (una sola página).
2. No se filtra por fecha: se incluyen los vídeos relevantes devueltos por la búsqueda.
3. `videos.list` con `part=snippet,contentDetails,statistics` para título, miniatura, duración, `viewCount` y `likeCount`.
4. `channels.list` con `part=snippet` para los canales de vídeos nuevos; se crea o actualiza la empresa con `companyId = youtubeChannelId`.
5. Se insertan los vídeos nuevos (`videoId` + `challengeId`) o se actualizan `views`, `likes` y `fetchedAt` en los existentes. Nunca se duplican.
6. Se actualiza `lastSearchAt` del reto.

Reglas:

- `isShort`: duración ≤ 60 s (se calcula desde `contentDetails.duration`, formato ISO 8601).
- `url`: `https://www.youtube.com/watch?v=<videoId>`.
- Búsqueda sin resultados: `200` con ceros; no es error.
- Fallo de la API (red, cuota, clave inválida): `502 YOUTUBE_API_ERROR` con mensaje genérico; nunca se expone `YOUTUBE_API_KEY`.
- `YOUTUBE_API_KEY` ausente: `500 CONFIG_ERROR`.
- Cliente HTTP: `fetch` nativo, inyectable para poder mockearlo en tests.

## API

No expone rutas propias. Lo usa `POST /api/challenges/:challengeId/search`.

## Datos

Escribe en `data/companies.json` y `data/videos.json` a través de sus repositorios.

## Flujo

Botón "Buscar" → `challenges` → `youtube` → repositorios → resumen al frontend.

## Permisos

Solo se invoca desde una ruta de administrador.

## Estado actual

Implementado en T006 (plan 001): cliente inyectable, deduplicación, `isShort`, upserts, `lastSearchAt`, contadores y errores 502/500; tests `tests/T006-youtube-service.test.js` verdes. En el fix `22c4cc5` se eliminó el filtro por fecha de creación para que la búsqueda devuelva vídeos reales del hashtag.
