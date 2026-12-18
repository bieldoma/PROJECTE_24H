# 014 — Etiquetes en català

- Plan: 004-crud-paginacion-admins
- Tarea: T006 (revisión del plan 004)
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se cambió el texto de los dos botones «Guardar» por «Desar canvis» en `frontend/src/components/challenge-edit-modal.vue` (modal de edición de reto) y en `frontend/src/views/company-detail-view.vue` (modal de edición de empresa). Son las dos únicas apariciones de «Guardar» en `frontend/src/`: una búsqueda posterior no devolvió ningún resultado. No se tocó la lógica, los atributos ni las interfaces de los componentes.

Se buscó también «Guardar» en `tests/`: aparece tres veces en `tests/INT-003-crud-paginacion-admins.spec.js` (líneas 177, 197 y 257). No se editó ningún test.

## Por qué

El resto de la interfaz usa la etiqueta catalana «Desar canvis»; dejar dos botones en español rompía la coherencia de idioma de la app. Se eligió el cambio textual mínimo, sin extraer constantes ni compartir etiquetas, porque solo afecta a dos líneas y no hay una convención de i18n en el proyecto.

## Archivos

- modificado: frontend/src/components/challenge-edit-modal.vue
- modificado: frontend/src/views/company-detail-view.vue
- creado: docs/planes/004-crud-paginacion-admins/logs/logs_implementador/014_labels-ca.md
- leído: docs/informacion_proyecto/workflow.md
- leído: .opencode/skills/github-24h/SKILL.md

## Resultado

Criterio de aceptación: cumplido. Ambos botones muestran «Desar canvis» y no queda texto «Guardar» en `frontend/src/`. `npm run lint` en `frontend/` termina con «ESLint: No issues found». No se ejecutó la suite completa de tests, según el encargo.

## Problemas y pendientes

Quedan tres localizadores de test `page.getByRole('button', { name: 'Guardar' })` en `tests/INT-003-crud-paginacion-admins.spec.js` (líneas 177, 197 y 257) que habrá que adaptar a `name: 'Desar canvis'`; se dejan para el tester o el orquestador. No se hizo push de la rama.
