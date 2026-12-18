# Módulo companies

## Responsabilidad

Consultar los participantes (empresas = canales de YouTube).

## Especificación

- Las empresas las crea el módulo `youtube` durante la búsqueda; aquí solo se leen.
- `GET /api/companies?q=`: filtra por nombre (comparación sin distinguir mayúsculas/minúsculas con `includes`) y devuelve la lista ordenada por nombre. Sin `q`, devuelve todas.
- `GET /api/companies/:companyId`: detalle básico; `404 NOT_FOUND` si no existe.
- `GET /api/companies/:companyId/detail`: detalle con la empresa, sus retos (aquellos con vídeos de la empresa y totales sumados, orden `createdAt` desc), `won` (retos con `winner.companyId` = empresa) y `wins`; `404 NOT_FOUND` si no existe.
- Una empresa es global: un `youtubeChannelId` = una empresa aunque participe en varios retos.

## API

| Método | Ruta | Acceso | Salida |
| --- | --- | --- | --- |
| GET | `/api/companies?q=` | público | `200` lista de empresas |
| GET | `/api/companies/:companyId` | público | `200` empresa |
| GET | `/api/companies/:companyId/detail` | público | `200 { company, challenges, won, wins }` |

Empresa: `{ companyId, youtubeChannelId, name, handle, thumbnailUrl, description, createdAt, updatedAt }`.

## Datos

`data/companies.json`.

## Flujo

El público busca empresas por nombre; el ranking de un reto las enlaza por `companyId`.

## Permisos

Lectura pública.

## Estado actual

Implementado en T005 (plan 001): listado con filtro `q`, orden por nombre, detalle y 404; tests `tests/T005-companies-api.test.js` verdes. Ampliado en el plan 002 con `/api/companies/:companyId/detail` (T003, `tests/T003-company-detail.test.js`).
