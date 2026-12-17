# 007 — Módulo backend `challenges`

Tarea: T007. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Gestionar retos: crear, listar, consultar, lanzar la búsqueda en YouTube y calcular el ranking.

## Requisitos

- `POST /api/challenges` (admin):
  - `hashtag` obligatorio: se normaliza a minúsculas, sin espacios alrededor y con `#` delante; si queda vacío o contiene espacios, `400 VALIDATION_ERROR`.
  - `endDate` obligatorio `YYYY-MM-DD`, fecha válida, hoy o futura en UTC; se guarda como `YYYY-MM-DDT23:59:59.999Z`.
  - `material` obligatorio y debe existir en `materials.json`; si no, `400 VALIDATION_ERROR`.
  - Crea `{ challengeId, hashtag, endDate, material, createdBy, createdAt, lastSearchAt: null }` con UUID y fecha ISO UTC; responde `201`.
- `GET /api/challenges?hashtag=` (público): filtro opcional por hashtag normalizado exacto; resultado ordenado por `createdAt` descendente (más reciente primero).
- `GET /api/challenges/:challengeId` (público): reto o `404 NOT_FOUND`.
- `POST /api/challenges/:challengeId/search` (admin): reto existente o `404`; delega en `youtube.service.searchForChallenge`; responde `200 { videosFound, newVideos, newCompanies }`; errores de YouTube se propagan (`502 YOUTUBE_API_ERROR`, `500 CONFIG_ERROR`).
- `GET /api/challenges/:challengeId/ranking` (público): reto existente o `404`; agrega vídeos del reto por empresa: suma `views`, suma `likes` y cuenta vídeos; ordena por `totalViews` descendente, `totalLikes` descendente y `name` ascendente; asigna `position` desde 1.
- Elemento de ranking: `{ position, companyId, name, handle, thumbnailUrl, totalViews, totalLikes, videoCount }`.
- Los mensajes técnicos de error van en inglés.

## Criterios de aceptación

1. Creación `201` con normalización, `endDate` a fin de día UTC y validaciones `400`.
2. Crear o buscar sin token admin devuelve `401 UNAUTHORIZED`.
3. Listado con filtro y orden correctos; detalle inexistente `404`.
4. Búsqueda con YouTube mockeado actualiza `lastSearchAt` y devuelve contadores; sin resultados devuelve ceros.
5. Ranking agregado, ordenado y con posiciones; reto inexistente `404`.
6. `tests/T007-challenges-api.test.js` pasa con JSON temporales y fetch mockeado.
