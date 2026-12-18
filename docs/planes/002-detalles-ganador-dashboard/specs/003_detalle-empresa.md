# 003 — Backend: detalle de empresa

Tarea: T003. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Devolver el detalle de una empresa con sus retos y victorias.

## Requisitos

- `GET /api/companies/:companyId/detail`, acceso público. `404 NOT_FOUND` si la empresa no existe. Se mantiene `GET /api/companies/:companyId` sin cambios.
- Salida `200`: `{ companyId, youtubeChannelId, name, handle, thumbnailUrl, description, createdAt, updatedAt, wins, challenges }`.
- `challenges`: retos en los que la empresa tiene al menos un vídeo, ordenados por `createdAt` desc, con `{ challengeId, hashtag, material, endDate, createdAt, totalViews, totalLikes, videoCount, won }`.
  - `totalViews`, `totalLikes`, `videoCount`: sumas de los vídeos de la empresa en ese reto.
  - `won`: `true` si el `winner` del reto tiene su `companyId`.
- `wins`: número de retos con `won: true`.
- Antes de calcular `won`, aplicar la lógica de ganador de T002 sobre cada reto acabado de la lista.
- No importar `challenges.service.js` desde `companies.service.js` si provoca dependencia circular; usar repos y una función auxiliar compartida o importar solo si no hay ciclo.

## Criterios de aceptación

1. Respuesta con la forma indicada, orden y sumas correctas.
2. `404 NOT_FOUND` si no existe la empresa.
3. `tests/T003-company-detail.test.js` pasa (incluye victoria de reto acabado y reto no ganado).
