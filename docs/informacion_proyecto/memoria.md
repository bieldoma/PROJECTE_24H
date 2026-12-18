# Memoria del proyecto

## Estado

- Base: completada (plan 001)
- Plan 002: completado
- Plan 003: completado
- Plan 004: completado
- Fecha: 2026-12-18
- Plan activo: ninguno

## Historial de planes

| Plan | Nombre | Estado | Fecha inicio | Fecha fin | Resumen |
| --- | --- | --- | --- | --- | --- |
| 001 | prototipo-inicial | completado | 2026-12-17 | 2026-12-18 | MVP: auth, materials, challenges, companies, youtube, frontend Vue en catalán, Docker dev/producción y CI; tests locales backend 71 y frontend 33 verdes; E2E con Playwright MCP. |
| 002 | detalles-ganador-dashboard | completado | 2026-12-18 | 2026-12-18 | Detalle de reto con vídeos, guardado perezoso del ganador, detalle de empresa con victorias, dashboard admin; tests backend 97, frontend 56 y E2E `INT-002` con Playwright MCP verdes; CI en verde. |
| 003 | mejoras-ui | completado | 2026-12-18 | 2026-12-18 | Materiales en catalán (`plastic`, `alumini`, `cartró`, `paper`) y retos de empresa como tarjetas clicables al listado de vídeos; tests backend 101 y frontend 61 verdes; CI en verde. |
| 004 | crud-paginacion-admins | completado | 2026-12-18 | 2026-12-18 | Múltiples administradores (`/api/admins` y vista `/admins`, sin registro público, no se puede borrar a uno mismo ni al último admin, token de admin eliminado revocado), CRUD de retos (`PUT`/`DELETE /api/challenges/:id` con borrado de vídeos), paginación y ordenación de retos (`{ items, total, page, limit, totalPages }`), CRUD de empresas (`POST`/`PUT`/`DELETE /api/companies`, `companyId` inmutable, borrado de vídeos). Interfaz: modales reutilizables (`app-modal.vue`) de edición y borrado con cierre por «×», clic fuera y Escape; botones Editar/Eliminar en el listado y detalle de retos, empresas y admins (solo admin); panel con tarjetas de retos activos enlazadas; logo Prohima en header y favicon; navegación reto→empresa con «Tornar a Reptes» (`?from=challenge`); etiquetas en catalán («Desar canvis»). Tests backend 136/137 (falla `T002-json-store` por `data/users.json` ajeno al plan), frontend 97 en verde, lint correcto y E2E `INT-003` con Playwright MCP en verde. |
