# 006 — Frontend: detalle de empresa

Tarea: T006. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Mostrar una empresa con sus retos y victorias.

## Requisitos

- Ruta nueva `/companies/:companyId` (name `company-detail`, pública) en `router/index.js` → `views/company-detail-view.vue`.
- `companies.store.js`: acción para `GET /api/companies/:id/detail` y estado `companyDetail`.
- Vista:
  - Datos de la empresa (nombre, handle, descripción, avatar si hay `thumbnailUrl`).
  - Número de victorias (`wins`) visible, en catalán ("Victòries").
  - Lista de retos con hashtag (enlace a `/challenges/:challengeId/videos`), material, fecha límite, visitas, likes, vídeos y marca de guanyador si `won`.
  - Estado vacío en catalán si no participa en ningún reto.
  - Errores (empresa inexistente, red) en catalán.
  - Enlace de vuelta a Empreses.
- `company-card.vue`: el nombre enlaza a `/companies/:companyId`.
- Estilos en `assets/company-detail.css`; reutilizar clases existentes.

## Criterios de aceptación

1. La ruta muestra empresa, victorias y retos con enlace al detalle de reto.
2. Estado vacío y errores en catalán.
3. La tarjeta de empresa enlaza al detalle.
4. `tests/T006-company-detail-view.spec.js` pasa y el build sigue en verde.
