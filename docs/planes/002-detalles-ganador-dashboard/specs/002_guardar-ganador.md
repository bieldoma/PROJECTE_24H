# 002 — Backend: guardar ganador

Tarea: T002. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Fijar el ganador de un reto cuando pasa su fecha de fin, sin cron.

## Requisitos

- Campo `winner` en el reto: `null` o `{ companyId, name, handle, thumbnailUrl, totalViews, totalLikes, videoCount, savedAt }`.
- Los retos nuevos se crean con `winner: null`. Los existentes sin `winner` se tratan como `null`.
- Al leer un reto (detalle, listado o ranking), si `endDate` es anterior al momento actual, `winner` es `null` y el ranking tiene entradas, se calcula el ranking con la lógica actual (visitas desc, likes desc, nombre asc), se toma la primera entrada, se guarda `winner` en `challenges.json` con `savedAt` ISO UTC y se devuelve el reto actualizado.
- Si el reto ha acabado y no hay vídeos, `winner` queda `null`.
- Una vez guardado, `winner` no se recalcula aunque haya búsquedas posteriores.
- Reto activo: `winner` siempre `null`.
- `challenges.repo`: añadir actualización de reto por id (o el método mínimo necesario) para guardar `winner`.

## Criterios de aceptación

1. Reto acabado con vídeos guarda `winner` al obtenerlo y lo devuelven `GET /api/challenges/:id` y el ranking no lo cambia.
2. Reto activo o sin vídeos no guarda ganador.
3. `tests/T002-challenge-winner.test.js` pasa (incluye no recalcular tras modificar vídeos y persistencia en JSON temporal).
