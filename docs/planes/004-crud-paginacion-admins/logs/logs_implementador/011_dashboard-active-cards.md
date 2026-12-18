# 011 — retos activos como tarjetas enlazadas en el panel

- Plan: 004-crud-paginacion-admins
- Tarea: T004/extra del panel (fuera de alcance del plan pero pedido por el usuario)
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-18
- Intento: integración

## Qué se hizo

En `dashboard-view.vue`, la sección «Reptes actius» dejó de usar `.dashboard-list__items` y `.dashboard-list__item` y pasó a mostrar una rejilla de tarjetas pequeñas. Cada tarjeta es un `RouterLink` que envuelve todo su contenido y navega a `/challenges/${challenge.challengeId}/videos`, por lo que es clicable entera y accesible con teclado. Se conserva la información visible: hashtag y `Material: ... · Data límit: ...` con el mismo formato que antes. La sección «Reptes acabats» y el resto de la vista quedan sin cambios.

En `dashboard.css` se añadieron las clases de la rejilla (`display: grid` con `repeat(auto-fill, minmax(220px, 1fr))`), las tarjetas (borde, radio, sombra y fondo suaves con variables existentes) y estados hover y focus visible. No se renombraron clases existentes ni se añadió ninguna librería.

## Por qué

El usuario pidió que los retos activos del panel de administrador dejen de ser una lista y se muestren como tarjetas pequeñas enlazadas al detalle del reto. Se usó `RouterLink` como raíz de la tarjeta para mantener la navegación y el acceso por teclado sin duplicar enlaces. La rejilla con `auto-fill` adapta el número de columnas al ancho disponible sin media queries adicionales.

## Archivos

- modificado: frontend/src/views/dashboard-view.vue
- modificado: frontend/src/assets/dashboard.css
- creado: docs/planes/004-crud-paginacion-admins/logs/logs_implementador/011_dashboard-active-cards.md

## Resultado

Petición del usuario: cumplida. Los retos activos se muestran como tarjetas enlazadas; los acabados mantienen su lista original. `npm run lint` en `frontend/` termina sin incidencias. No se ejecutaron tests ni se tocó ningún archivo de tests: el tester está adaptando T002/T006/T007.

## Problemas y pendientes

Cambio fuera del alcance original del plan 004, solicitado directamente por el usuario. El tester puede decidir si añade cobertura para la nueva rejilla del panel; no se hicieron cambios en tests por indicación expresa.
