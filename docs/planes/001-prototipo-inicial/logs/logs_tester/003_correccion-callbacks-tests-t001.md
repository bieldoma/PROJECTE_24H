# 003 — Corrección de callbacks en tests de T001

- Plan: 001-prototipo-inicial
- Tarea: T001
- Agente: tester (opencode-go/deepseek-v4.1-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo

Se sustituyeron las funciones flecha de los callbacks de `describe`/`it` por `function` con nombre en `tests/T001-scaffold.test.js` y `tests/T001-scaffold.spec.js`, sin cambiar la lógica ni las aserciones. Se reejecutaron lint y tests en backend y frontend: todo en verde.

## Por qué

- Nota no bloqueante del revisor: CodigoBiel §3.1/§7.2 prohíbe funciones flecha en callbacks de `describe`/`it`. Los tests son responsabilidad del tester.

## Archivos

- modificado: `tests/T001-scaffold.test.js`
- modificado: `tests/T001-scaffold.spec.js`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_tester/003_correccion-callbacks-tests-t001.md`

### Archivos de test ejecutados y comandos exactos

- `tests/T001-scaffold.test.js` — backend: `npm run lint` y `npm test` (cwd `backend`)
- `tests/T001-scaffold.spec.js` — frontend: `npm run lint` y `npm test` (cwd `frontend`)

## Resultado

Criterio de aceptación: **cumplido**.

- Backend `npm run lint`: verde — `ESLint: No issues found`.
- Backend `npm test`: verde — `Test Files 1 passed (1)`, `Tests 1 passed (1)`.
- Frontend `npm run lint`: verde — `ESLint: No issues found`.
- Frontend `npm test`: verde — `Test Files 1 passed (1)`, `Tests 1 passed (1)`.

No hay errores textuales.

## Problemas y pendientes

- Ninguno pendiente por parte del tester.
