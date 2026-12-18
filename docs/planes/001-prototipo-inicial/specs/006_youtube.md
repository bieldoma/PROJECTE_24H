# 006 — Módulo backend `youtube`

Tarea: T006. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Buscar vídeos y Shorts en YouTube Data API v3 para un reto, actualizar empresas y vídeos sin duplicados y devolver los contadores de la búsqueda.

## Requisitos

- `youtube.client.js`: cliente con `fetch` nativo inyectable (`{ apiKey, fetchImpl = fetch }`). Llama a:
  - `search.list` con `part=snippet`, `type=video`, `q=<hashtag>`, `maxResults=50` (una página).
  - `videos.list` con `part=snippet,contentDetails,statistics&id=...`.
  - `channels.list` con `part=snippet&id=...`.
- `youtube.service.js`: `searchForChallenge(challenge)`:
  1. Si falta `YOUTUBE_API_KEY`, lanza `500 CONFIG_ERROR`.
  2. Ejecuta la búsqueda y descarta vídeos con `publishedAt` anterior a `challenge.createdAt`.
  3. Elimina `videoId` duplicados antes de consultar detalles.
  4. Convierte cada vídeo: `videoId`, `challengeId`, `companyId` (`channelId`), `title`, `url` (`https://www.youtube.com/watch?v=<videoId>`), `thumbnailUrl`, `isShort` (duración ISO 8601 ≤ 60 s), `publishedAt`, `views`, `likes`, `fetchedAt`.
  5. Obtiene canales únicos y hace upsert de empresas con `companyId = youtubeChannelId` (`name`, `handle`, `thumbnailUrl`, `description`, `createdAt`, `updatedAt`).
  6. Hace upsert de vídeos por `videoId` + `challengeId`: nuevos se insertan; existentes actualizan `views`, `likes` y `fetchedAt` (nunca duplican).
  7. Actualiza `lastSearchAt` del reto con la fecha actual.
  8. Devuelve `{ videosFound, newVideos, newCompanies }`; `videosFound` son los vídeos relevantes tras filtrar, `newVideos` los insertados y `newCompanies` las empresas nuevas.
- Sin resultados: devuelve contadores a cero y actualiza `lastSearchAt`.
- Fallo de red, HTTP no 2xx, cuota o clave inválida: `502 YOUTUBE_API_ERROR` con mensaje genérico; nunca exponer `YOUTUBE_API_KEY`.
- Cliente HTTP inyectable para tests; no se llama a YouTube real.

## Criterios de aceptación

1. `tests/T006-youtube-service.test.js` verifica `maxResults=50`, filtro por fecha, deduplicación, `isShort`, actualización de existentes, `lastSearchAt`, `502` y `500`.
2. Ninguna llamada real a YouTube en tests.
3. No se duplican vídeos ni empresas al repetir búsquedas.
