# 010 — Frontend: crear reto

Tarea: T010. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Permitir al admin crear un reto con hashtag, fecha de fin y material.

## Requisitos

- Añadir al `challenges.store.js` el estado de materiales y la acción que llama a `GET /api/materials`; añadir la acción de creación con `POST /api/challenges` usando el token admin.
- `views/challenge-create-view.vue`:
  - Al montar carga los materiales y los muestra en un `<select>`.
  - Campos: hashtag, fecha límite (`input type="date"`) y material.
  - Botón "Crear repte"; al enviar llama al store y, si va bien, navega a `/challenges/:challengeId`.
  - Muestra error de validación del backend en catalán.
  - Textos en catalán.
- La ruta `/challenges/new` ya está protegida en el router; el backend sigue validando el token.
- Sustituir el placeholder de T008 de `challenge-create-view.vue`.

## Criterios de aceptación

1. Los materiales se cargan desde la API y se pueden seleccionar.
2. El envío manda `{ hashtag, endDate, material }` y redirige al ranking creado.
3. Un error del backend se muestra en catalán.
4. `tests/T010-challenge-create-view.spec.js` pasa.
