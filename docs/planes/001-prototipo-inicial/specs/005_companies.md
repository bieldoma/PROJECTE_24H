# 005 — Módulo backend `companies`

Tarea: T005. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Exponer la lectura de empresas (canales de YouTube) creadas por el módulo `youtube`.

## Requisitos

- `GET /api/companies?q=`: público; sin `q` devuelve todas; con `q` filtra por `name` case-insensitive incluyendo el texto y ordena por `name` ascendente.
- `GET /api/companies/:companyId`: público; devuelve la empresa o `404 NOT_FOUND` si no existe.
- `companies.service.js`: contiene filtro y orden; `companies.route.js`: valida y responde.
- La empresa es global: `companyId` es el `youtubeChannelId` y no se duplica entre retos.
- Aquí no se crean ni modifican empresas.
- Campos de empresa: `companyId`, `youtubeChannelId`, `name`, `handle`, `thumbnailUrl`, `description`, `createdAt`, `updatedAt`.

## Criterios de aceptación

1. Listado completo ordenado por nombre.
2. Búsqueda `q` case-insensitive y por coincidencia parcial.
3. Detalle correcto y `404 NOT_FOUND` para id inexistente.
4. `tests/T005-companies-api.test.js` pasa con `companies.json` temporal.
