# 001 — Backend: vídeos de un reto

Tarea: T001. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Exponer los vídeos de un reto para el detalle de reto.

## Requisitos

- `GET /api/challenges/:challengeId/videos`, acceso público.
- Reto inexistente: `404 NOT_FOUND`.
- Salida: `200` array de `{ videoId, challengeId, companyId, companyName, title, url, thumbnailUrl, isShort, publishedAt, views, likes, fetchedAt }`.
- `companyName` sale de `companies.repo`; si la empresa no existe, cadena vacía.
- Orden: `views` desc, `likes` desc, `publishedAt` desc.
- Reto sin vídeos: `200 []`.
- Usar `listVideosByChallenge` (ya existe en `videos.repo.js`). Capas: ruta sin lógica, servicio con la regla.
- Si el reto ya pasó la fecha fin y no tiene ganador, reutilizar la lógica del ganador si T002 ya está hecha; si no, no añadirla aquí.

## Criterios de aceptación

1. Endpoint público con la forma y el orden indicados.
2. `404 NOT_FOUND` con reto inexistente.
3. `tests/T001-challenge-videos.test.js` pasa (incluye lista vacía, orden y `companyName`).
