# 005 — Frontend: detalle de reto

Tarea: T005. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Mostrar los vídeos de un reto, el ganador si existe y permitir la búsqueda al admin.

## Requisitos

- Ruta nueva `/challenges/:challengeId/videos` (name `challenge-detail`, pública) en `router/index.js` → `views/challenge-detail-view.vue`.
- `challenges.store.js`: acción para `GET /api/challenges/:id/videos` y estado `videos` (error en `error`).
- Vista:
  - Carga reto (`GET /api/challenges/:id`), vídeos y ranking no es necesario.
  - Cabecera con hashtag, material y fecha límite (formato de `challenge-ranking-view.vue`).
  - Si `currentChallenge.winner`: cartel de guanyador con nombre, visitas y likes.
  - Tabla o lista de vídeos: título como enlace al `url` (nueva pestaña, `rel="noopener noreferrer"`), canal (enlace a `/companies/:companyId`), visitas, likes, marca de Short si `isShort`.
  - Estado vacío en catalán si no hay vídeos.
  - Botón "Cercar" solo con sesión admin; al pulsar llama a la búsqueda existente, muestra resumen en catalán y recarga reto y vídeos.
  - Errores (reto inexistente, búsqueda, red) en catalán.
  - Enlace de vuelta a Reptes y enlace al ranking del reto.
- `challenge-ranking-view.vue`: añadir enlace a `/challenges/:challengeId/videos` ("Veure vídeos") y, si `currentChallenge.winner`, cartel de guanyador con nombre y enlace a la empresa. No cambiar el resto.
- Estilos en `assets/challenge-detail.css`; reutilizar clases existentes (`card`, `badge`, `btn`, etc.).
- Todos los textos visibles en catalán; identificadores en inglés.

## Criterios de aceptación

1. La ruta muestra cabecera, ganador si lo hay y tabla de vídeos enlazados.
2. Estado vacío y errores en catalán.
3. "Cercar" solo aparece con admin y refresca los datos.
4. `tests/T005-challenge-detail-view.spec.js` pasa y el build sigue en verde.
