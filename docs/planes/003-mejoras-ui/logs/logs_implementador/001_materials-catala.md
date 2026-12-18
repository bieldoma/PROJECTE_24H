# 001 — Materiales del desplegable en catalán

- Plan: 003-mejoras-ui
- Tarea: T001
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

`data/materials.json` contiene ahora exactamente `plastic`, `alumini`, `cartró` y `paper`, en ese orden. `GET /api/materials` y la validación de `POST /api/challenges` ya leen ese archivo en cada petición, así que devuelven y aceptan los cuatro valores sin tocar código; el desplegable de crear reto es data-driven y envía el valor seleccionado tal cual. Se actualizó la constante `initialMaterials` de `tests/T002-json-store.test.js`, el único test que comparaba el contenido del JSON real con la lista antigua.

## Por qué

El cambio de requisito del usuario afecta a la configuración, no a la lógica: la validación existente ya es de igualdad exacta (`listMaterials().includes(material)`) y rechaza tildes, variantes y espacios. No se tocó `tests/helpers/temp-data.js`: sus materiales son un fixture arbitrario de los tests de repositorio, no el JSON real, y cambiarlo habría roto casos que usan valores antiguos a propósito.

## Archivos

- modificado: data/materials.json
- modificado: tests/T002-json-store.test.js
- creado: docs/planes/003-mejoras-ui/logs/logs_implementador/001_materials-catala.md

## Resultado

Criterio de aceptación: cumplido en la implementación. `data/materials.json` y, por tanto, la API y la validación usan los cuatro valores exactos; el desplegable los mostrará sin cambios de código. Backend: 11 archivos, 97 tests, todos verdes. Los tests específicos del plan 003 los escribe el tester.

## Problemas y pendientes

El tester debe añadir sus tests T001 (GET de los cuatro materiales y POST válido/inválido) y revisar que no haya más referencias a la lista antigua fuera de los fixtures.
