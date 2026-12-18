# 002 — T001 fallos intento 1

- Plan: 001-prototipo-inicial
- Tarea: T001
- Agente: orquestador (deepseek-v4.1-flash max)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo
Tras el push del tester (`d686df9 test(T001): tests de andamiaje`), se consultó el CI (run 50172429122) y terminó en rojo. Fallos obtenidos con `gh run view 50172429122 --log-failed` y del log del tester.

Fallos asignados a T001 (prefijo `T001-` de `tests/T001-scaffold.test.js` y `tests/T001-scaffold.spec.js`):
- Backend test: `Cannot find package 'supertest' imported from .../tests/T001-scaffold.test.js` (no resuelve desde backend/node_modules).
- Frontend test: `Failed to resolve import "@vue/test-utils" from "../tests/T001-scaffold.spec.js"`.
- Frontend lint local: 31 errores en `frontend/dist/assets/index-KKK4bbRB.js` (ESLint no ignora dist/).
- Fallos sin asignar: ninguno.

## Por qué
Triaje sin leer código: dos tests fallidos en archivos distintos, con errores de resolución de dependencias desde la carpeta raíz `tests/`, causa no evidente en una línea. Nivel 2: se encarga al analista el diagnóstico (`fallos/T001_001_fallos.md`) y se lanzan localizadores.

## Archivos
- leído: log del tester y log del CI
- creado: docs/planes/001-prototipo-inicial/logs/logs_orquestador/002_t001-fallos.md

## Resultado
Criterio de aceptación: no cumplido, CI en rojo.

## Problemas y pendientes
Tarea T001 en curso, intento 1 de 3. Esperando diagnóstico del analista.
