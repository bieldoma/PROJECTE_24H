# Módulo dashboard

## Responsabilidad

Ofrecer al administrador un panel con contadores y listas de retos activos y acabados.

## Especificación

- `GET /api/dashboard` requiere token de admin; sin token o con token inválido: `401 UNAUTHORIZED`.
- Devuelve `{ counts: { challenges, activeChallenges, finishedChallenges, companies }, activeChallenges, finishedChallenges }`.
- Retos activos: `endDate` futura; acabados: `endDate` pasada. Se reutiliza el listado de retos (con `winner` perezoso) y el número de empresas de `companies.json`.
- En el frontend, `/dashboard` es solo admin (guard del router y enlace "Panell" visible solo con sesión admin).

## API

| Método | Ruta | Acceso | Salida |
| --- | --- | --- | --- |
| GET | `/api/dashboard` | admin | `200 { counts, activeChallenges, finishedChallenges }` |

## Datos

Lee `data/challenges.json` y `data/companies.json`; no escribe datos propios.

## Permisos

Solo admin.

## Estado actual

Implementado en T004 y T007 (plan 002): módulo `backend/src/modules/dashboard/`, montado en `src/index.js`, vista `frontend/src/views/dashboard-view.vue`; tests `tests/T004-dashboard.test.js` y `tests/T007-dashboard-view.spec.js` verdes.
