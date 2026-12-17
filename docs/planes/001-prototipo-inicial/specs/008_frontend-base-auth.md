# 008 — Frontend base, router, auth y login/registro

Tarea: T008. Subagente principal: implementador; tester y revisor según workflow.

## Objetivo

Montar la base del frontend Vue 3 y la autenticación del admin con textos y errores visibles en catalán.

## Requisitos

- `services/api.js`: wrapper de `fetch` con base `VITE_API_URL` (por defecto `/api`), JSON, `Authorization: Bearer <token>` cuando existe token, extracción de `{ error: { code, message } }` y mensajes visibles en catalán. Envuelve errores de red con mensaje catalán.
- `stores/auth.store.js` (Pinia): estado `token`, `email`; persiste en `localStorage`; acciones `register`, `login`, `fetchMe`, `logout`; getter `isAdmin`. Al iniciar carga la sesión de `localStorage`.
- `router/index.js` (Vue Router 4):
  - `/` redirige a `/challenges`.
  - `/challenges`, `/companies`, `/challenges/:challengeId` públicos.
  - `/challenges/new` solo admin (`meta.requiresAdmin`); si no hay token redirige a `/login`.
  - `/login` login/registro del admin.
- `views/login-view.vue`: formulario de login y formulario de registro inicial (ambos accesibles); textos y errores en catalán; al autenticar redirige a `/challenges`. Si el registro devuelve `ADMIN_ALREADY_EXISTS`, muestra el mensaje catalán correspondiente.
- `components/app-header.vue`: navegación "Reptes" y "Empreses"; "Iniciar sessió"/"Tancar sessió"; "Crear repte" solo con sesión admin.
- `App.vue`, `main.js` y CSS propio mínimo; `main.js` instala Pinia y router.
- Crear vistas placeholder mínimas para las rutas de T009–T012 (solo un texto "Pendent" en catalán) para que el router compile; se sustituirán en sus tareas.
- Seguridad real en el backend; el guard del router es solo de interfaz.

## Criterios de aceptación

1. Register/login guardan token y el header muestra el estado de sesión.
2. El guard redirige a `/login` al entrar en `/challenges/new` sin token.
3. Los textos y errores visibles están en catalán.
4. `tests/T008-auth-view.spec.js` pasa; lint y build del frontend en verde.
