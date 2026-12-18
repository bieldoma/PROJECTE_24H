# Módulo materials

## Responsabilidad

Servir la lista de materiales para el dropdown del formulario de reto.

## Especificación

- Lee `data/materials.json` (array de strings) en cada petición.
- No hay endpoint para modificarla: se edita el JSON a mano (configuración del concurso).

## API

| Método | Ruta | Acceso | Salida |
| --- | --- | --- | --- |
| GET | `/api/materials` | público | `200 ["aluminio", ...]` |

## Datos

`data/materials.json`.

## Flujo

El frontend carga los materiales al abrir el formulario de crear reto.

## Permisos

Lectura pública.

## Estado actual

Implementado en T003 (plan 001): `GET /api/materials` lee `data/materials.json` en cada petición; tests `tests/T003-materials-api.test.js` verdes.
