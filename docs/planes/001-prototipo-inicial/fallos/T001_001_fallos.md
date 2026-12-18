# Fallos T001 — diagnóstico 001

- Plan: 001-prototipo-inicial
- Tarea: T001
- Fuente: local | CI (run 50172429122)
- Fecha: 2026-12-17

## Resumen

- Fallos 1 y 2: una sola causa. Los tests están en `tests/` (raíz del repo), pero sus dependencias se instalan por paquete en `backend/node_modules` y `frontend/node_modules`. Node y Vite resuelven los imports desde la carpeta del archivo que importa, y `tests/` no tiene `node_modules` a su alcance. Confirmado por el localizador.
- Fallo 3: `frontend/eslint.config.js` no ignora `dist/`. Solo aparece en local; en CI pasa porque `dist/` no existe antes del lint.
- Decisión que necesita el usuario: la spec 001 no define cómo llegan las dependencias a los tests de `tests/` (ver "Observación sobre la spec").

## Fallo 1
- Test: tests/T001-scaffold.test.js > (suite, 0 tests ejecutados)
- Error (resumen): `Cannot find package 'supertest' imported from .../tests/T001-scaffold.test.js` (ERR_MODULE_NOT_FOUND, línea 1). Ocurre antes de ejecutar ningún caso.
- Causa probable: el archivo está en `tests/` de la raíz, que no tiene `package.json` ni `node_modules`. `supertest` y `vitest` están en `backend/node_modules`, fuera de la cadena de resolución de `tests/`. `backend/vitest.config.js` fija `root` en la raíz y no tiene `resolve.alias` ni `server.deps`.
- Localización: `backend/vitest.config.js` (configuración de `root` y `include`, líneas 9 y 12). Los imports bare están en `tests/T001-scaffold.test.js` líneas 1-2 (no se toca el test).
- Arreglo propuesto: dar al runner de backend una forma de resolver `supertest` y `vitest` desde `backend/node_modules`. Opción A (mínima, mantiene la spec tal cual): `resolve.alias` en `backend/vitest.config.js` hacia `backend/node_modules/<paquete>`. Opción B: mover el test a `backend/tests/` (cambia la ubicación que fija la spec). Opción C: `package.json` en raíz con workspaces y `npm ci` en raíz (contradice el `npm ci` por paquete de la spec). Recomendación: A, con confirmación del usuario y comprobación en CI.
- Tamaño: mediano (decisión de mecanismo y verificación en CI; el cambio de código es de pocas líneas)
- Confianza: alta (causa confirmada por el localizador: sin `package.json` en raíz, deps verificadas en `backend/node_modules`)

## Fallo 2
- Test: tests/T001-scaffold.spec.js > (suite, 0 tests ejecutados)
- Error (resumen): `Failed to resolve import "@vue/test-utils" from "../tests/T001-scaffold.spec.js". Does the file exist?` (vite:import-analysis, línea 1).
- Causa probable: el mismo mecanismo que en el fallo 1. `@vue/test-utils` y `vitest` están en `frontend/node_modules`, y `tests/` no los alcanza. `frontend/vitest.config.js` fija `root` en la raíz (línea 10) y no tiene `resolve`.
- Localización: `frontend/vitest.config.js` (líneas 10 y 14). Import bare en `tests/T001-scaffold.spec.js` línea 1.
- Arreglo propuesto: el mismo criterio que el fallo 1 en `frontend/vitest.config.js`: alias de `@vue/test-utils` y `vitest` hacia `frontend/node_modules`. Mismo análisis de opciones B y C.
- Tamaño: mediano (mismo mecanismo que el fallo 1; se resuelven juntos)
- Confianza: alta (causa confirmada; `frontend/node_modules/@vue/test-utils` presente)

## Fallo 3
- Test: lint local, `frontend` > `npm run lint` (no es un test; criterio 1 de la spec)
- Error (resumen): `ESLint: 31 errors, 0 warnings in 1 files`, todos en `frontend/dist/assets/index-KKK4bbRB.js`.
- Causa probable: `frontend/eslint.config.js` no tiene `ignores` ni `globalIgnores` (líneas 5-18). `eslint .` recorre `dist/`, que es un artefacto de build local. `.gitignore` excluye `dist/`, pero ESLint flat config no lee `.gitignore`. En CI pasa porque no hay `dist/` antes del lint.
- Localización: `frontend/eslint.config.js`, líneas 5-18 (array de configuración).
- Arreglo propuesto: añadir `ignores: ['dist/**']` como primer objeto del array (o `globalIgnores(['dist/**'])`). Opcional: `coverage/**`, que la spec también lista como artefacto.
- Tamaño: pequeño (1-3 líneas en un archivo)
- Confianza: alta

## Observación sobre la spec (decisión del usuario)

La spec 001 fija tres cosas a la vez, sin decir cómo se resuelven los imports bare de los tests: (1) tests en `tests/` de la raíz (líneas 13-14 y 29), (2) `root` del repo en los dos configs de Vitest (13-14), (3) `npm ci` y dependencias por paquete (línea 20). Con las tres, los tests de raíz no pueden importar `supertest`, `vitest` ni `@vue/test-utils` sin un mecanismo extra. La opción A del fallo 1 cumple las tres sin cambiar la spec, pero es un workaround de configuración. El usuario debe elegir A, B o C antes de implementar.

## Notas para el implementador

- Los cambios de los fallos 1 y 2 tocan dos configs de Vitest; son de configuración, no de los tests. Los tests `tests/T001-*` son del tester y no deben modificarse.
- Verificar en local con `cd backend; npm test`, `cd frontend; npm test`, `cd frontend; npm run lint`, y después en CI.
