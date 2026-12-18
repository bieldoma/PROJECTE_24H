# Módulo frontend

## Responsabilidad

Interfaz web en Vue 3 (en catalán) para el administrador y para el público.

## Especificación

Rutas (Vue Router 4):

- `/` → redirige a `/challenges`.
- `/challenges` → listado de retos con filtro por hashtag (público).
- `/challenges/new` → formulario crear reto (solo admin; requiere token).
- `/challenges/:challengeId` → ranking del reto (público).
- `/challenges/:challengeId/videos` → detalle del reto con vídeos, ganador y botón "Cercar" solo admin (público).
- `/companies` → búsqueda de empresas por nombre (público).
- `/companies/:companyId` → detalle de empresa con victorias y retos (público).
- `/dashboard` → panel admin con contadores y listas (solo admin; enlace "Panell" en la cabecera).
- `/login` → login del admin; si no hay admin todavía, formulario de registro inicial.

Partes:

- Stores Pinia: `auth` (token y usuario en `localStorage`), `challenges`, `companies`.
- `src/services/api.js`: wrapper de `fetch` con `VITE_API_URL`, `Authorization: Bearer` y manejo común de errores `{ error: { code, message } }`.
- Los botones "Crear reto" y "Buscar" solo se muestran con sesión de admin.
- Todos los textos y errores visibles en catalán.

## API

Consume los endpoints de `auth`, `materials`, `challenges`, `companies` y `dashboard` (ver cada módulo).

## Datos

`localStorage`: token JWT y email del admin.

## Flujo

1. El admin entra, crea el reto y pulsa "Buscar".
2. El público filtra retos, ve el ranking y busca empresas.

## Permisos

Las rutas de admin se protegen en el router con la store `auth`; la seguridad real está en el backend.

## Estado actual

Implementado en T008–T012 (plan 001): router con guard admin, store auth, vistas de login, listado, creación, ranking y empresas en catalán; tests T008–T012 verdes y build correcto. Ampliado en el plan 002: detalle de reto (T005), detalle de empresa (T006) y dashboard admin (T007), con tests `T005`–`T007` y E2E `INT-002` verdes. Ampliado en el plan 003: desplegable de materiales en catalán (T001) y retos de empresa como tarjetas clicables a `/challenges/:id/videos` (T002).
