# 001 — API de múltiples administradores

- Plan: 004-crud-paginacion-admins
- Tarea: T001
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se escribió `tests/T001-admins-api.test.js` cubriendo listado sin hashes y ordenado, creación con UUID y hash bcrypt de 10 rondas, validaciones, duplicado insensible a mayúsculas, 401, borrado 204/404, autoborrado, último administrador, invalidación del token de un admin eliminado y bloqueo del registro inicial con un admin existente. Se adaptaron las fixtures de los tests antiguos que firmaban JWT con un `userId` ausente en el `users.json` temporal (`T001-materials-catala`, `T004-dashboard`, `T007-challenges-api`, `T002-challenge-winner`) sembrando el admin en `DATA_DIR` temporal.

## Por qué

- `requireAdmin` comprueba ahora que el `userId` del token exista en `users.json`; los tests antiguos simulaban un admin sin sembrarlo. Se añadió un admin mínimo a sus fixtures sin cambiar el prefijo ni el propósito de cada test.
- En `T001-admins-api.test.js` no se añadió un test de snapshot de `data/` real: durante la ejecución había procesos externos escribiendo en `data/` (servidor de desarrollo en los puertos 3000/5173), lo que hace ese tipo de comprobación no determinista. Todos los casos usan `DATA_DIR` temporal.

## Archivos

- creado: `tests/T001-admins-api.test.js`
- modificado: `tests/T001-materials-catala.test.js` (fixture de admin en `DATA_DIR` temporal)
- modificado: `tests/T004-dashboard.test.js` (fixture de admin en `DATA_DIR` temporal)
- modificado: `tests/T007-challenges-api.test.js` (solo fixture de admin; la paginación se adapta en T004)
- modificado: `tests/T002-challenge-winner.test.js` (solo fixture de admin; la paginación se adapta en T004)
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_tester/001_admins-api.md`
- leído: spec 001, plan 004, `workflow.md`, `stack.md`, `convenciones.md`, log del implementador 001, módulos y tests de auth/challenges/companies

## Resultado

Comando ejecutado: `cd backend; npx vitest run ../tests/T001-admins-api.test.js ../tests/T001-materials-catala.test.js ../tests/T004-dashboard.test.js ../tests/T002-challenge-winner.test.js ../tests/T007-challenges-api.test.js`

Resultado: 46/49 tests en verde. `tests/T001-admins-api.test.js`, `T001-materials-catala` y `T004-dashboard` pasan completos. Quedan 3 fallos esperados por el contrato paginado de T004 (aún no adaptado): `T002-challenge-winner` > «T002-GET /api/challenges de reto acabado guarda winner en el listado» y `T007-challenges-api` > «T007-GET /api/challenges devuelve todos ordenados por createdAt descendente» y «T007-GET /api/challenges?hashtag filtra por hashtag normalizado exacto y orden descendente».

Suite completa de backend (`cd backend; npm test`): 109/113 pasan; los 4 fallos son los 3 anteriores y `T002-json-store` > «T002-datos iniciales de data/ existen y son JSON válido», explicado por los cambios sin commitear ajenos al plan en `data/users.json` (no tocado).

Criterio de aceptación: tests de T001 escritos y en verde; adaptaciones 401 resueltas.

## Problemas y pendientes

- La adaptación de la respuesta paginada de `GET /api/challenges` en `T007-challenges-api.test.js` y `T002-challenge-winner.test.js`, y de `T009-challenge-list-view.spec.js`, queda para T004.
- `T002-json-store` sigue fallando por `data/users.json` no vacío, archivo ajeno al plan; no se tocó ni se incluyó en el commit.
