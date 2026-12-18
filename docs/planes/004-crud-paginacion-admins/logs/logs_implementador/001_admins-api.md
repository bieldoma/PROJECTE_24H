# 001 — API de múltiples administradores

- Plan: 004-crud-paginacion-admins
- Tarea: T001
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se añadieron las rutas `GET`, `POST` y `DELETE /api/admins` en un router nuevo montado en `backend/src/index.js`. El servicio lista solo `userId`, `email` y `createdAt` ordenados por `createdAt` ascendente y `email` como desempate; crea admins con UUID y hash bcrypt de 10 rondas; y elimina con los códigos `NOT_FOUND`, `CANNOT_DELETE_SELF` y `LAST_ADMIN`. El repositorio incorpora búsqueda de email insensible a mayúsculas y borrado de usuario. `requireAdmin` verifica que el `userId` del JWT siga en `users.json`, por lo que los tokens de admins eliminados dejan de servir. El frontend traduce los tres códigos nuevos al catalán. `POST /api/auth/register` queda intacto.

## Por qué

- `LAST_ADMIN` se comprueba antes que `CANNOT_DELETE_SELF`: con un solo admin cualquier borrado es el propio, así que ese orden es el único que hace alcanzables ambos códigos de la spec.
- El email se recorta antes de validar y se compara en minúsculas solo para detectar duplicados; se guarda recortado, sin alterar `login` ni el registro inicial.
- No se añadió `COMPANY_ALREADY_EXISTS`: pertenece a T005, fuera de esta spec.
- No se debilitó `requireAdmin` para mantener verdes tests antiguos: la comprobación de existencia es un requisito explícito de la spec.

## Archivos

- creado: `backend/src/modules/auth/admins.route.js`
- creado: `backend/src/modules/auth/admins.service.js`
- modificado: `backend/src/index.js`
- modificado: `backend/src/modules/auth/auth.repo.js`
- modificado: `backend/src/modules/auth/auth.middleware.js`
- modificado: `frontend/src/services/api.js`
- leído: spec 001, plan 004, `AGENTS.md`, `workflow.md`, `convenciones.md`, `arquitectura.md`, módulo `auth`, código de auth/config y tests de auth existentes

## Resultado

Criterio de aceptación: código completo según la spec. Autocomprobación temporal fuera del repo con 18 aserciones (lista sin hashes, 401, validación, duplicado, borrado 204/404, autoborrado, último admin, token caducado por borrado, registro bloqueado y ordenación) en verde. `npm run lint` de backend: sin incidencias.

`npm test` de backend: 85/101 pasan, 16 fallos. Quince son de tests anteriores (`T001-materials-catala`, `T002-challenge-winner`, `T004-dashboard`, `T007-challenges-api`) que firman JWT con un `userId` sintético ausente en el `users.json` temporal y ahora reciben 401; uno (`T002-json-store`) es preexistente porque `data/users.json` contiene un admin, cambio ajeno que se dejó intacto. No se modificaron tests ni datos.

## Problemas y pendientes

- El tester debe adaptar las fixtures de los tests antiguos (sembrar el `userId` del token en `users.json` o usar tokens de registro) y escribir `tests/T001-admins-api.test.js`.
- `T002-json-store` sigue en rojo mientras `data/users.json` no esté vacío; fichero ajeno al plan, no tocado.
