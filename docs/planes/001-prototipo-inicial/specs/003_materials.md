# 003 — Módulo backend `materials`

Tarea: T003. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Exponer de solo lectura la lista de materiales de `data/materials.json`.

## Requisitos

- `materials.service.js`: obtiene los materiales desde el repositorio; no hay escritura.
- `materials.route.js`: `GET /api/materials`, público, responde `200` con el array de strings leído de `materials.json` en cada petición.
- Montar la ruta en `backend/src/index.js`.
- Sin endpoint de creación, edición ni borrado.
- Errores inesperados delegan en el manejador común.

## API

`GET /api/materials` → `200 ["aluminio", ...]`.

## Criterios de aceptación

1. Con `DATA_DIR` temporal, `GET /api/materials` devuelve los materiales del archivo.
2. Cambiar el archivo temporal cambia la respuesta de la siguiente petición.
3. `tests/T003-materials-api.test.js` pasa.
