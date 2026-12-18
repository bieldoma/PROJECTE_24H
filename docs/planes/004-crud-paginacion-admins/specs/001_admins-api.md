# Spec 001 — API de múltiples administradores

## Objetivo

Permitir que un administrador autenticado liste, cree y elimine otros administradores sin abrir el registro público.

## Requisitos

- `POST /api/auth/register` se mantiene igual: solo crea el primer admin si `users.json` está vacío; si ya hay alguno responde `409 ADMIN_ALREADY_EXISTS`.
- Nuevas rutas, todas protegidas con `requireAdmin` (`401 UNAUTHORIZED` sin token o con token inválido):
  - `GET /api/admins` → `200` lista de `{ userId, email, createdAt }` sin `passwordHash`, ordenada por `createdAt` ascendente (empates por `email`).
  - `POST /api/admins` con `{ email, password }` → `201` con `{ userId, email, createdAt }`. Valida email y contraseña (mínimo 8 caracteres) con `400 VALIDATION_ERROR`; si el email ya existe (sin distinguir mayúsculas/minúsculas tras recortar) responde `409 EMAIL_ALREADY_EXISTS`. Guarda el hash con bcrypt (rondas 10) y genera `userId` UUID.
  - `DELETE /api/admins/:userId` → `204` sin cuerpo. `404 NOT_FOUND` si no existe; `409 CANNOT_DELETE_SELF` si es el mismo `userId` del token; `409 LAST_ADMIN` si es el último administrador.
- `requireAdmin` comprueba que el `userId` del JWT existe todavía en `users.json`; si no existe responde `401 UNAUTHORIZED`. Los tokens de administradores eliminados dejan de servir inmediatamente.
- Los errores mantienen la forma `{ error: { code, message } }` con mensajes técnicos en inglés.
- El frontend traduce los códigos nuevos a catalán en `frontend/src/services/api.js`.

## Criterios de aceptación

- Test backend `tests/T001-admins-api.test.js`: lista sin hashes; creación válida y errores de validación/duplicado; 401 sin token; borrado correcto, 404, autoborrado y último admin; token de admin eliminado devuelve 401; el registro inicial sigue bloqueado con un admin existente.
- `npm test` de backend y `npm run lint` en verde.
