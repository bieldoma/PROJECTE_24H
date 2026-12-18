# 001 — Revisión de materiales del desplegable en catalán

- Plan: 003-mejoras-ui
- Tarea: T001
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Revisé el cumplimiento de la spec 001 sobre el código y los tests presentes en la rama: `data/materials.json`, las capas `materials.route/service/repo.js`, la validación de `challenges.service.js`, la vista `challenge-create-view.vue` y los tests `T001-materials-catala.test.js` y `T001-materials-dropdown.spec.js`, además de los logs del implementador y del tester.

## Por qué

El cambio es de configuración, no de lógica: la validación ya existente (`listMaterials().includes(material)`) y el desplegable data-driven (`challengesStore.materials`) heredan el contenido del JSON, así que no había nada que editar en las capas de código.

## Archivos

- leído: data/materials.json
- leído: backend/src/modules/materials/materials.route.js
- leído: backend/src/modules/materials/materials.service.js
- leído: backend/src/modules/materials/materials.repo.js
- leído: backend/src/modules/challenges/challenges.service.js
- leído: frontend/src/views/challenge-create-view.vue
- leído: tests/T001-materials-catala.test.js
- leído: tests/T001-materials-dropdown.spec.js
- leído: docs/planes/003-mejoras-ui/logs/logs_implementador/001_materials-catala.md
- leído: docs/planes/003-mejoras-ui/logs/logs_tester/001_materials-dropdown.md

## Resultado

**Veredicto: APROBADO.**

- `data/materials.json` contiene exactamente `plastic`, `alumini`, `cartró`, `paper` en ese orden: cumplido.
- `GET /api/materials` y la validación de `POST /api/challenges` leen ese JSON en cada petición; la validación lanza `400 VALIDATION_ERROR` / `Invalid material` para tildes, mayúsculas, variantes y espacios: cumplido y cubierto por tests.
- El desplegable `#challenge-material` itera `challengesStore.materials` con `:value="item"`, sin transformación; los tests comprueban las cuatro opciones y que se envía `cartró` tal cual: cumplido.
- Nomenclatura de tests con prefijo `T001-`, datos temporales en los tests y sin arrow functions ni ternarios: convenciones y CodigoBiel respetados.

## Problemas y pendientes

Nota: el permiso de shell estaba denegado, así que no pude ejecutar `git show` sobre los commits indicados; la revisión se hizo sobre el árbol de trabajo de la rama y los logs de implementador/tester. Los logs reportan backend 101 tests y frontend 61 tests en verde, pero yo no los ejecuté (compete al tester).
