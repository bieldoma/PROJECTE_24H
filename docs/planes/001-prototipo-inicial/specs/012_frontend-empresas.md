# 012 — Frontend: empresas

Tarea: T012. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Permitir al público listar y buscar empresas por nombre.

## Requisitos

- `stores/companies.store.js` (Pinia): estado de empresas, carga y error; acciones para `GET /api/companies?q=` y `GET /api/companies/:companyId`.
- `views/company-list-view.vue`:
  - Al montar carga todas las empresas.
  - Campo de búsqueda por nombre y botón "Cercar" que consulta con `q`.
  - Lista con `company-card.vue`; estado vacío y errores en catalán.
- `components/company-card.vue`: muestra nombre, handle, descripción y miniatura si existen; textos en catalán.
- Sustituir el placeholder de T008 de `company-list-view.vue`.
- No hay vista de detalle de empresa en el MVP; el endpoint de detalle queda cubierto por tests de backend.

## Criterios de aceptación

1. La vista lista empresas y filtra por nombre al enviar la búsqueda.
2. Muestra estado vacío y errores en catalán.
3. `tests/T012-company-list-view.spec.js` pasa.
