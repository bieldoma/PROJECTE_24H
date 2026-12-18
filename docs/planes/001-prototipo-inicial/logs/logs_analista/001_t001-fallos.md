# 001 — Diagnóstico de fallos T001

- Plan: 001-prototipo-inicial
- Tarea: T001
- Agente: analista (claude-haiku-5-5#high)
- Fecha: 2026-12-17
- Intento: 1 de 3

## Qué se hizo

Se leyeron la spec 001, el log del tester y el log del orquestador, sin abrir código. Se formuló la hipótesis: los tests en `tests/` de la raíz no resuelven las dependencias instaladas por paquete. Se lanzaron dos localizadores en paralelo (solo lectura): uno para la resolución de imports de los dos tests, y otro para el lint de `dist/`. Ambos respondieron con causa confirmada y evidencia. Se escribió `fallos/T001_001_fallos.md`.

## Por qué

- Fallos 1 y 2 agrupados: mismo mecanismo de resolución, mismo módulo de configuración de Vitest.
- Fallo 3 separado: causa independiente en `frontend/eslint.config.js`.
- Dos localizadores, no tres: hay dos grupos independientes.
- Se marca la spec como ambigua en el mecanismo de resolución; la elección la hace el usuario.

## Archivos

- leído: `docs/planes/001-prototipo-inicial/specs/001_andamiaje-ci-compose-dev.md`, `logs/logs_tester/001_tests-scaffold.md`, `logs/logs_orquestador/002_t001-fallos.md`, `docs/informacion_proyecto/workflow.md`
- creado: `docs/planes/001-prototipo-inicial/fallos/T001_001_fallos.md`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_analista/001_t001-fallos.md`

## Resultado

Diagnóstico completo para los tres fallos. Confianza alta en los tres. Causa de 1 y 2: resolución de dependencias desde `tests/`. Causa de 3: `dist/` no ignorado por ESLint. Pendiente de decisión del usuario: mecanismo de resolución (opciones A, B o C en el diagnóstico).

## Problemas y pendientes

- El usuario debe elegir entre alias en configs (A), mover tests a `backend/tests` y `frontend/tests` (B), o workspaces en raíz (C).
- Tras el arreglo, el tester debe repetir los tests de T001 y el lint local.
