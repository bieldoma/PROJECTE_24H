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

No implementado.
