# Módulo auth

## Responsabilidad

Registro inicial del administrador, login y consulta de la sesión con JWT.

## Especificación

- Solo puede existir un administrador. `POST /api/auth/register` solo funciona si `users.json` está vacío; si ya hay un admin responde `409 ADMIN_ALREADY_EXISTS`.
- Contraseña guardada con `bcrypt`.
- Login devuelve un JWT firmado con `JWT_SECRET` que caduca a las 24 h.
- Las rutas de administración validan `Authorization: Bearer <token>`. Token ausente o inválido: `401 UNAUTHORIZED`.
- Validación manual: email con formato válido y contraseña de 8 caracteres como mínimo (`400 VALIDATION_ERROR`).
- Mensajes de error técnicos en inglés; el frontend muestra su texto en catalán.

## API

| Método | Ruta | Acceso | Entrada | Salida |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | público (solo primer admin) | `{ email, password }` | `201 { token }` |
| POST | `/api/auth/login` | público | `{ email, password }` | `200 { token }` |
| GET | `/api/auth/me` | admin | — | `200 { userId, email }` |

Errores: `400 VALIDATION_ERROR`, `401 INVALID_CREDENTIALS`, `401 UNAUTHORIZED`, `409 ADMIN_ALREADY_EXISTS`.

## Datos

`data/users.json` — `{ userId, email, passwordHash, createdAt }`.

## Flujo

Registro inicial → login → peticiones con `Authorization: Bearer`. Un middleware `requireAdmin` protege las rutas de admin.

## Permisos

Público: registro (si falta admin) y login. Admin: `/me` y todo lo marcado como admin.

## Estado actual

Implementado en T004 (plan 001): registro único, login, `/me`, bcrypt, JWT 24h y middleware `requireAdmin`; tests `tests/T004-auth-api.test.js` verdes.
