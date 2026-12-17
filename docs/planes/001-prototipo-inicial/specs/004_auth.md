# 004 — Módulo backend `auth`

Tarea: T004. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Registro inicial del admin único, login con JWT de 24 h y protección de rutas de administración.

## Requisitos

- `POST /api/auth/register` (público): acepta `{ email, password }`; valida email con formato válido y password de al menos 8 caracteres (`400 VALIDATION_ERROR`); si ya existe un usuario en `users.json` responde `409 ADMIN_ALREADY_EXISTS`; crea `{ userId, email, passwordHash, createdAt }` con UUID, hash bcrypt y fecha ISO UTC; responde `201 { token }`.
- `POST /api/auth/login` (público): valida `{ email, password }`; comprueba bcrypt; si no coinciden `401 INVALID_CREDENTIALS`; si es correcto `200 { token }`.
- `GET /api/auth/me` (admin): requiere `Authorization: Bearer <token>`; responde `200 { userId, email }`.
- JWT firmado con `JWT_SECRET`, con `userId` y `email`, caducidad `24h`.
- `auth.middleware.js`: `requireAdmin`; cabecera ausente, token inválido o caducado → `401 UNAUTHORIZED`. Adjunta el usuario al request.
- Mensajes técnicos de error en inglés; el frontend los traduce al catalán.
- No se crea un segundo admin ni se permite registro con un usuario existente.

## Criterios de aceptación

1. Primer registro `201`; segundo `409`.
2. Validación inválida `400`; login incorrecto `401`; login correcto `200`.
3. `/me` con token válido `200` y sin token o token inválido `401`.
4. El token caduca a las 24 h y la contraseña se guarda con bcrypt.
5. `tests/T004-auth-api.test.js` pasa con `users.json` temporal.
