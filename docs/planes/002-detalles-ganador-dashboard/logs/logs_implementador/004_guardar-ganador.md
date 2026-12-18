# 004 — Guardar ganador (T002, reabierta)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T002
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 2 de 3

## Qué se hizo

- `createChallengeRecord` crea los retos con `winner: null`, tanto en la respuesta 201 como en `challenges.json`.
- `saveWinnerIfFinished` materializa `winner: null` en el reto devuelto cuando no hay ganador fijado: retos activos, acabados sin vídeos y existentes sin el campo. El valor se asigna al objeto leído del JSON, que se vuelve a parsear en cada petición, así que no se persiste: el guardado sigue siendo perezoso y solo escribe cuando hay un ganador real con `savedAt`.
- `tests/T007-challenges-api.test.js`: `BASE_CHALLENGE` incluye `winner: null`, la prueba de creación comprueba `challenge.winner` nulo y la lista de claves pasa de 7 a 8 con `winner`. No se renombró el archivo ni se tocó ningún otro test.

## Por qué

El diagnóstico del tester (intento 1) mostró que las tres aserciones en rojo exigían `winner: null` observable, y que el bloqueo venía del contrato de T007. El usuario decidió actualizar T007 en lugar de relajar la spec 002, manteniendo el resto del contrato (mismas rutas y 8 claves en vez de 7). No se escribió `winner: null` en `challenges.json` para los retos sin ganador porque la spec pide guardado perezoso del ganador, no normalización del archivo; las pruebas de T002 lo aceptan con `?? null`.

## Archivos

- modificado: `backend/src/modules/challenges/challenges.service.js`
- modificado: `tests/T007-challenges-api.test.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_implementador/004_guardar-ganador.md`
- leído: `.opencode/skills/github-24h/SKILL.md`, `CodigoBiel.md`, `tests/T002-challenge-winner.test.js`, `tests/T007-challenges-api.test.js`, `tests/T001-challenge-videos.test.js`, `backend/src/config/json-store.js`, `backend/vitest.config.js`, `backend/package.json`, `docs/informacion_proyecto/workflow.md` y los logs 003 (implementador) y 002_guardar-ganador (tester).

## Resultado

- Criterio 1 (reto acabado con vídeos guarda `winner` al leerlo; detalle, listado y ranking lo devuelven sin recalcularlo): cumplido; la suite sigue en verde.
- Criterio 2 (reto activo o sin vídeos no guarda ganador): cumplido, con `winner: null` observable y sin escritura en JSON.
- Criterio 3 (`tests/T002-challenge-winner.test.js`): cumplido, 8 de 8.
- `cd backend && npm test`: 9 archivos y 85/85 tests en verde. `cd backend && npm run lint`: sin incidencias.

## Problemas y pendientes

- Sin pendientes para T002. El revisor puede contrastar este arreglo con la spec 002 y con la decisión de actualizar T007.
