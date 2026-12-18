# 009 — Frontend base, router, auth y login/registro

- Plan: 001-prototipo-inicial
- Tarea: T008
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Monté la base del frontend Vue 3. `services/api.js` envuelve `fetch` con base `VITE_API_URL` (por defecto `/api`), cabecera `Authorization: Bearer` cuando hay token en `localStorage`, cuerpo JSON automático, errores `ApiError` con `code` y `status` y mensajes visibles en catalán, incluido el error de red. `stores/auth.store.js` expone `token`, `email`, `isAdmin` y las acciones `register`, `login`, `fetchMe` y `logout`, leyendo la sesión de `localStorage` al crear el store y persistiendo cada cambio. `router/index.js` define las seis rutas, redirige `/` a `/challenges` y protege `/challenges/new` con un guard que envía a `/login` sin token. `login-view.vue` ofrece ambos formularios con textos y errores en catalán y redirige al autenticar; `app-header.vue` muestra Reptes, Empreses, Iniciar sessió/Tancar sessió y Crear repte solo con sesión admin. Actualicé `App.vue` y `main.js`, añadí `assets/main.css` propio y creé las cuatro vistas placeholder con «Pendent» para T009–T012.

## Por qué

`api.js` lee el token directamente de `localStorage` en lugar de importar la store: evita una dependencia circular y permite probar el wrapper sin Pinia. Las claves se exportan desde `api.js` y la store las reutiliza, de modo que no se duplican literalmente. `register` y `login` guardan el email recibido en el formulario en vez de llamar a `fetchMe`: el endpoint solo devuelve `{ token }` y así se evita una petición extra que el tester no tendría que simular. El guard usa `isAdmin` (presencia de token) y es solo de interfaz; la autorización real sigue en el backend. `AppHeader` se registra globalmente en `main.js` y no se importa en `App.vue`: el test `T001-scaffold.spec.js` monta `App.vue` sin plugins, y así el componente no ejecuta `useAuthStore()` sin Pinia mientras que en la app real sí se renderiza. Añadí alias de `pinia`, `vue` y `vue-router` en `vitest.config.js` porque los tests de la raíz `tests/` no pueden resolver esos imports bare: solo estaba aliado `@vue/test-utils`. Mantuve `<h1>Projecte 24H</h1>` en `App.vue` para no romper ese test de T001.

## Archivos

- creado: `frontend/src/services/api.js`
- creado: `frontend/src/stores/auth.store.js`
- creado: `frontend/src/router/index.js`
- creado: `frontend/src/views/login-view.vue`
- creado: `frontend/src/components/app-header.vue`
- creado: `frontend/src/assets/main.css`
- creado: `frontend/src/views/challenge-list-view.vue`
- creado: `frontend/src/views/challenge-create-view.vue`
- creado: `frontend/src/views/challenge-ranking-view.vue`
- creado: `frontend/src/views/company-list-view.vue`
- modificado: `frontend/src/App.vue`
- modificado: `frontend/src/main.js`
- modificado: `frontend/vitest.config.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/009_frontend-base-auth.md`
- leído: spec 008, `plan.md`, `workflow.md`, `AGENTS.md`, `convenciones.md`, `proyecto.md`, módulos `auth` y `frontend`, configuración y rutas del frontend, `auth.route.js`, `auth.service.js`, `index.js` y `error-handler.js` del backend, `tests/T001-scaffold.spec.js`.

## Resultado

Criterio de aceptación: cumplido por la implementación. Verificación local en verde: `npm --prefix frontend run lint`, `npm --prefix frontend test` (1 archivo, 1 test), `npm --prefix frontend run build`, `npm --prefix backend run lint` y `npm --prefix backend test` (7 archivos, 71 tests). Autocomprobación temporal con Vitest (5 casos: URL y cabeceras, mapeo de `ADMIN_ALREADY_EXISTS`, persistencia y logout, guard sin token, textos del header y del login) ejecutada en verde y eliminada después; no se dejó ningún test de T008 en el repositorio. El test `tests/T008-auth-view.spec.js` lo escribe el tester.

## Problemas y pendientes

- El tester debe crear `tests/T008-auth-view.spec.js`; los alias añadidos permiten que importe `pinia`/`vue-router` desde `tests/`.
- `VITE_API_URL` puede venir definida del entorno, por lo que las comprobaciones deben mirar el sufijo `/api/...`, no la URL absoluta.
- Las vistas de T009–T012 son solo «Pendent» y se sustituirán en sus tareas; no se crearon stores ni componentes de retos/empresas porque sus rutas ya compilan con los placeholders.
- No se tocó `.env`, `data/`, el backend ni los cambios preexistentes en `.opencode/agents/orquestador.md` y `opencode.jsonc`.
- No se actualizó el «Estado actual» de `modulos/frontend.md` ni el estado de T008 en `plan.md`: corresponde al orquestador.
