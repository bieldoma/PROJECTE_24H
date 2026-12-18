# Módulo auth

## Responsabilidad

Registro inicial del administrador, login, consulta de la sesión con JWT y gestión de múltiples administradores.

## Especificación

- No hay registro público. `POST /api/auth/register` solo crea el primer administrador si `users.json` está vacío; si ya hay alguno responde `409 ADMIN_ALREADY_EXISTS`. Los administradores restantes los crea un admin autenticado con `POST /api/admins`.
- Contraseña guardada con `bcrypt` (10 rondas).
- Login devuelve un JWT firmado con `JWT_SECRET` que caduca a las 24 h.
- Las rutas de administración validan `Authorization: Bearer <token>`. Token ausente o inválido: `401 UNAUTHORIZED`.
- Validación manual: email con formato válido y contraseña de 8 caracteres como mínimo (`400 VALIDATION_ERROR`).
- Un admin puede listar, crear y eliminar otros administradores mediante `/api/admins`.- `GET /api/admins` devuelve `{ userId, email, createdAt }` ordenados por `createdAt` ascendente (empates por `email`), sin `passwordHash`.
- `POST /api/admins` con `{ email, password }` valida email y contraseña; si el email ya existe (sin distinguir mayúsculas/minúsculas tras recortar) responde `409 EMAIL_ALREADY_EXISTS`. Genera `userId` UUID y guarda el hash con bcrypt.
- `DELETE /api/admins/:userId` responde `404 NOT_FOUND` si no existe, `409 CANNOT_DELETE_SELF` si es el propio admin del token y `409 LAST_ADMIN` si es el último administrador. No se puede eliminar a uno mismo ni al último admin.
- `requireAdmin` comprueba que el `userId` del JWT sigue existiendo en `users.json`. Un administrador eliminado pierde el acceso de inmediato con su token actual (`401 UNAUTHORIZED`).
- Mensajes de error técnicos en inglés; el frontend muestra su texto en catalán.

## API

| Método | Ruta | Acceso | Entrada | Salida |
| --- | --- | --- | --- | --- || POST | `/api/auth/register` | público | credenciales | `201` token |
| POST | `/api/auth/login` | público | credenciales | `200` token || GET | `/api/auth/me` | admin | - | `200` usuario |
| GET | `/api/admins` | admin | - | `200` lista || POST | `/api/admins` | admin | `{ email, password }` | `201` admin |
| DELETE | `/api/admins/:userId` | admin | - | `204` sin cuerpo |

Errores: `400 VALIDATION_ERROR`, `401 INVALID_CREDENTIALS`, `401 UNAUTHORIZED`, `404 NOT_FOUND`, `409 ADMIN_ALREADY_EXISTS`, `409 EMAIL_ALREADY_EXISTS`, `409 CANNOT_DELETE_SELF`, `409 LAST_ADMIN`.## Datos

`data/users.json` - `{ userId, email, passwordHash, createdAt }`.

## Flujo

Registro inicial, login y peticiones con `Authorization: Bearer`. El middleware `requireAdmin` protege las rutas de admin y verifica que el usuario del token siga existiendo. Un admin gestiona a los demás desde `/admins`: lista, alta y borrado con modal de confirmación, deshabilitado para uno mismo.

## Permisos

Público: registro del primer admin (solo si `users.json` está vacío) y login. Admin: `/me`, `/api/admins` y todo lo marcado como admin.

## Estado actual

Implementado en T004 (plan 001): registro único, login, `/me`, bcrypt, JWT 24h y `requireAdmin`. Ampliado en el plan 004: múltiples administradores con `GET/POST/DELETE /api/admins`, reglas de último admin y autoborrado, token revocado al eliminar al dueño y vista `/admins` (T001 y T002; tests `tests/T001-admins-api.test.js` y `tests/T002-admins-view.spec.js`).