# 002 — Retos de empresa como tarjetas clicables

- Plan: 003-mejoras-ui
- Tarea: T002
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

La tabla de retos del detalle de empresa se sustituyó por una rejilla de tarjetas. Cada tarjeta es un `RouterLink` a `/challenges/:challengeId/videos` y muestra hashtag, material, data límit, visites, m'agrada i vídeos, además del badge «Guanyador» cuando `won` es verdadero. Se conservaron el estado vacío y el enlace de vuelta, y se movieron los estilos a `company-detail.css` (rejilla adaptativa con `auto-fill`, bordes, hover y ajuste móvil).

## Por qué

Se aprovechó el `RouterLink` existente para que la tarjeta sea un enlace real y accesible desde teclado, sin envoltorios ni manejadores extra. Se mantuvieron las mismas clases `.winner-badge` y `.empty-state` para no romper el resto de la vista; el estilo del badge ya lo aporta `.badge` de `main.css`.

## Archivos

- modificado: frontend/src/views/company-detail-view.vue
- modificado: frontend/src/assets/company-detail.css
- creado: docs/planes/003-mejoras-ui/logs/logs_implementador/002_empresa-retos-cards.md

## Resultado

Criterio de aceptación: cumplido en la implementación (cards enlazadas al listado de vídeos, datos y badge visibles, estado vacío intacto). Lint de frontend y backend: sin incidencias. Build de frontend: correcto. Backend: 97 tests verdes. Frontend: 55 de 56 verdes; falla `tests/T006-company-detail-view.spec.js > T006-mostra empresa, victòries i retos amb enllaç al detall` porque sigue buscando `tbody tr` y `td a` de la tabla eliminada. Los tests nuevos del plan 003 los escribe el tester.

## Problemas y pendientes

El tester debe actualizar el caso T006 citado a la nueva estructura de tarjetas (o el orquestador debe decidir cómo se clasifica un fallo con prefijo de otro plan) y añadir sus tests T002 de tarjetas y estado vacío. No se modificó ningún test desde este rol.
