# 009 — Frontend: listado de retos con filtro

Tarea: T009. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Mostrar los retos públicamente y permitir filtrar por hashtag.

## Requisitos

- Añadir al `challenges.store.js` el estado de listado (`challenges`, `loading`, `error`) y la acción que llama a `GET /api/challenges?hashtag=`.
- `views/challenge-list-view.vue`:
  - Al montar carga todos los retos.
  - Campo de filtro por hashtag y botón "Filtrar" (o envío del formulario) que vuelve a consultar con `hashtag`.
  - Lista de retos con `challenge-card.vue`; estado vacío en catalán.
  - Errores visibles en catalán.
  - Botón "Crear repte" visible solo con sesión admin, enlazando a `/challenges/new`.
- `components/challenge-card.vue`: muestra hashtag, material, fecha límite y enlace "Veure classificació" a `/challenges/:challengeId`; textos en catalán.
- Sustituir el placeholder de T008 de `challenge-list-view.vue`.

## Criterios de aceptación

1. La vista muestra los retos devueltos y aplica el filtro por hashtag.
2. Cada tarjeta enlaza al ranking del reto.
3. "Crear repte" solo aparece con admin.
4. `tests/T009-challenge-list-view.spec.js` pasa.
