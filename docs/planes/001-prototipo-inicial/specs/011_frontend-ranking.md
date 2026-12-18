# 011 — Frontend: ranking del reto y búsqueda

Tarea: T011. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Mostrar el reto y su ranking públicos, y permitir al admin lanzar la búsqueda en YouTube.

## Requisitos

- Ampliar `challenges.store.js` con el reto actual, ranking y resultado de búsqueda; acciones para `GET /api/challenges/:id`, `GET /api/challenges/:id/ranking` y `POST /api/challenges/:id/search` (con token admin).
- `views/challenge-ranking-view.vue`:
  - Al montar carga el reto y el ranking usando `:challengeId` de la ruta.
  - Muestra hashtag, material, fecha límite y la tabla de ranking con posición, empresa, visitas, likes y número de vídeos.
  - Estado vacío en catalán si no hay vídeos.
  - Solo con sesión admin muestra el botón "Cercar"; al pulsarlo llama a la búsqueda, muestra un resumen en catalán y recarga ranking y reto.
  - Errores de reto inexistente, búsqueda y red visibles en catalán.
- Sustituir el placeholder de T008 de `challenge-ranking-view.vue`.
- No se muestra llamada real a YouTube desde el navegador; la hace el backend.

## Criterios de aceptación

1. Muestra el ranking devuelto y el estado vacío correctamente.
2. "Cercar" solo aparece con admin y refresca el ranking tras la búsqueda.
3. Errores visibles en catalán.
4. `tests/T011-challenge-ranking-view.spec.js` pasa.
