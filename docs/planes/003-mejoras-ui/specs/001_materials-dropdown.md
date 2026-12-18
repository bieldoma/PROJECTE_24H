# Spec 001 — Materiales del desplegable en catalán

## Objetivo

Que el desplegable de material (formulario de crear reto) y la validación del backend acepten y muestren exactamente los materiales en catalán y sin faltas: `plastic`, `alumini`, `cartró` y `paper`.

## Requisitos

- Los datos de materiales (`data/materials.json`) contienen exactamente esas cuatro cadenas, en ese orden: `plastic`, `alumini`, `cartró`, `paper`.
- `GET /api/materials` devuelve esas cuatro cadenas.
- El desplegable de creación de reto en el frontend muestra esas cuatro opciones y envía el valor seleccionado tal cual.
- La validación de `POST /api/challenges` acepta esos cuatro valores y rechaza otros con `400 VALIDATION_ERROR`.
- No se aceptan tildes incorrectas ni variantes (`plàstic`, `plastico`, `aluminio`, `carton`, `cartró ` con espacios, etc.).
- Textos visibles en catalán.

## Criterios de aceptación

- Test de backend: `GET /api/materials` devuelve las cuatro y `POST /api/challenges` acepta una de ellas y rechaza un valor inválido.
- Test de frontend: el desplegable de crear reto muestra las cuatro opciones.
