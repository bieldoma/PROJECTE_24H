# 010 — Tests frontend de auth, store y guard

- Plan: 001-prototipo-inicial
- Tarea: T008
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se creó `tests/T008-auth-view.spec.js` con 13 casos (Vitest + Vue Test Utils + jsdom, `fetch` mockeado con `vi.stubGlobal`, stores/router/componentes reales) y prefijo `T008-` en cada caso:

- Store auth: `register` guarda token, correo y sesión en `localStorage` y activa `isAdmin`; `login` persiste y `logout` borra la sesión; al inicializar carga la sesión de `localStorage`; `fetchMe` envía `Authorization: Bearer` y actualiza el correo.
- `apiFetch`: traduce error de red y `VALIDATION_ERROR` al catalán.
- Vista login: muestra los dos formularios con textos catalanes; login y registro redirigen a `/challenges`; errores catalanes de `ADMIN_ALREADY_EXISTS`, `INVALID_CREDENTIALS` y red visibles en `[role="alert"]`.
- Router real: `/challenges/new` sin token redirige a `/login`; con token permite `/challenges/new` y `/` redirige a `/challenges`.
- `AppHeader`: muestra estado de sesión admin, botón de logout y vuelve a "Iniciar sessió" al cerrar sesión.

## Por qué

- Se usan los stores, router y componentes reales; los routers de vista se crean con `createMemoryHistory` y `routes` exportadas, y el guard se prueba sobre el router exportado.
- Los mocks de `fetch` aceptan tanto `/api/...` como la URL absoluta de `VITE_API_URL` para no depender del entorno.
- Callbacks `describe`/`it` y auxiliares con `function`. No se tocó código de la aplicación.

## Archivos

- creado: `tests/T008-auth-view.spec.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/010_t008-auth-view.md`
- leído: AGENTS.md, skill `github-24h`, `workflow.md`, `stack.md`, `plan.md`, spec 008, `modulos/auth.md`, `modulos/frontend.md`, `frontend/src/**`, `tests/T001-scaffold.spec.js`, `frontend/vitest.config.js`

### Archivos de test ejecutados y comandos exactos

- `tests/T008-auth-view.spec.js` — frontend: `npm --prefix frontend test`
- `tests/T001-scaffold.spec.js`, `tests/T009-challenge-list-view.spec.js`, `tests/T010-challenge-create-view.spec.js`, `tests/T011-challenge-ranking-view.spec.js`, `tests/T012-company-list-view.spec.js` — frontend (misma ejecución de `npm --prefix frontend test`)
- `tests/T001-scaffold.test.js`, `tests/T002-json-store.test.js`, `tests/T003-materials-api.test.js`, `tests/T004-auth-api.test.js`, `tests/T005-companies-api.test.js`, `tests/T006-youtube-service.test.js`, `tests/T007-challenges-api.test.js` — backend (regresión): `npm --prefix backend test`
- lint/build: `npm --prefix backend run lint`, `npm --prefix frontend run lint`, `npm --prefix frontend run build`

## Resultado

Criterio de aceptación: **cumplido**. T008 en verde.

- `npm --prefix frontend test`: `Test Files 6 passed (6)`, `Tests 33 passed (33)` (T008 incluido).
- `npm --prefix backend test`: `Test Files 7 passed (7)`, `Tests 71 passed (71)` (T002 en verde tras restaurar `data/users.json` a `[]`, coincidente con HEAD).
- `npm --prefix backend run lint`, `npm --prefix frontend run lint` y `npm --prefix frontend run build`: en verde.

## Problemas y pendientes

- Sin fallos de T008. Pendiente revisión del revisor y CI (no consultado).
- Se restauraron `data/users.json` y `data/challenges.json` a `[]` (contenido de HEAD) sin commitear `data/`; T002 pasa. Los cambios preexistentes en `.opencode/agents/orquestador.md` y `opencode.jsonc` quedan fuera del commit.
