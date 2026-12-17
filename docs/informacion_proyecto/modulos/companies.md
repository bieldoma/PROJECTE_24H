# Módulo companies

## Responsabilidad

Consultar los participantes (empresas = canales de YouTube).

## Especificación

- Las empresas las crea el módulo `youtube` durante la búsqueda; aquí solo se leen.
- `GET /api/companies?q=`: filtra por nombre (comparación sin distinguir mayúsculas/minúsculas con `includes`) y devuelve la lista ordenada por nombre. Sin `q`, devuelve todas.
- `GET /api/companies/:companyId`: detalle básico; `404 NOT_FOUND` si no existe.
- Una empresa es global: un `youtubeChannelId` = una empresa aunque participe en varios retos.

## API

| Método | Ruta | Acceso | Salida |
| --- | --- | --- | --- |
| GET | `/api/companies?q=` | público | `200` lista de empresas |
| GET | `/api/companies/:companyId` | público | `200` empresa |

Empresa: `{ companyId, youtubeChannelId, name, handle, thumbnailUrl, description, createdAt, updatedAt }`.

## Datos

`data/companies.json`.

## Flujo

El público busca empresas por nombre; el ranking de un reto las enlaza por `companyId`.

## Permisos

Lectura pública.

## Estado actual

No implementado.
