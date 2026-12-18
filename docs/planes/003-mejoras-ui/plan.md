# Plan 003 — Mejoras UI (materiales y detalle de empresa)

estado: en curso

## Alcance

1. **Desplegable de materiales**: los valores visibles y válidos del selector de material deben ser exactamente `plastic`, `alumini`, `cartró` y `paper`, en catalán y sin faltas.
2. **Detalle de empresa**: los retos en los que participa una empresa se muestran como tarjetas (cards) enlazadas; al hacer clic se abre el listado de vídeos del reto (`/challenges/:challengeId/videos`).

Fuera de alcance: otras pantallas, otros cambios de datos, búsqueda automática, cron, BD.

## Tareas

| Tarea | Título | Responsable | Spec | Criterio | Estado |
| --- | --- | --- | --- | --- | --- |
| T001 | Materiales del desplegable en catalán | implementador (tester + revisor) | [001](specs/001_materials-dropdown.md) | El selector muestra y valida `plastic`, `alumini`, `cartró` y `paper`. | pendiente |
| T002 | Retos de empresa como tarjetas clicables | implementador (tester + revisor) | [002](specs/002_empresa-retos-cards.md) | Los retos del detalle de empresa son cards que enlazan al listado de vídeos del reto. | pendiente |
