# 006 — Revisión de detalle de empresa (T006)

- Plan: 002-detalles-ganador-dashboard
- Tarea: T006
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Revisé la implementación y los tests de T006 contra `specs/006_frontend-detalle-empresa.md`, el `plan.md` del plan 002, `workflow.md`, `convenciones.md`, la skill `CodigoBiel` (referencia completa y su uso de `@ponytail`) y los logs del implementador (`008_frontend-detalle-empresa.md`) y del tester (`007_company-detail.md`).

El shell está denegado en esta sesión, así que no pude ejecutar `git status`/`git show` sobre los commits `ace9bf0` (feat) y `a99d4e1` (test). Revisé directamente los archivos del árbol de trabajo, que son el resultado de esos commits.

## Por qué

Verifiqué cada requisito de la spec y el contrato del backend del que depende la vista:

- La ruta `company-detail` se declara en `router/index.js` con `path: '/companies/:companyId'`, sin `meta.requiresAdmin` y con importación estática, así que es pública. No colisiona con `/companies` ni con las rutas de retos.
- `fetchCompanyDetail` sigue el patrón existente de `fetchCompany` (limpia `error`, guarda `null` si falla) y usa `encodeURIComponent` sobre el id; la vista carga el detalle en `onMounted` sin pedir nada más.
- El `computed` `challenges` comprueba `Array.isArray`, de modo que un detalle sin la lista no rompe la tabla. Los datos se interpolan tal cual vienen de `GET /api/companies/:id/detail` (T003): `wins`, `challenges` con `challengeId`, `hashtag`, `material`, `endDate`, `totalViews`, `totalLikes`, `videoCount` y `won`. No se transforman ni se duplica la lógica del backend.
- Los textos visibles están en catalán («Victòries», «Reptes en què participa», «Data límit», «Guanyador», «No participa en cap repte», «Tornar a Empreses»). Los errores llegan del mapa de `api.js` (`NOT_FOUND`, `NETWORK_ERROR`) y se muestran con `role="alert"`, sin filtrar el mensaje técnico inglés.
- `company-card.vue` enlaza solo el nombre a `/companies/:companyId`, sin cambiar su interfaz de props ni el resto de la tarjeta; por eso no hacía falta tocar `company-list-view.vue`.
- Los estilos nuevos en `company-detail.css` reutilizan `card`, `badge`, `error-message`, `page`, `empty-state`, `num-col` y `num-cell`, y siguen el mismo formato de encabezados de bloque en catalán que `challenge-detail.css` (convención ya establecida en T005).

## Archivos

- leído: `AGENTS.md`, `docs/informacion_proyecto/workflow.md`, `docs/informacion_proyecto/convenciones.md`, `docs/planes/002-detalles-ganador-dashboard/plan.md`, `docs/planes/002-detalles-ganador-dashboard/specs/006_frontend-detalle-empresa.md`
- leído: `docs/planes/002-detalles-ganador-dashboard/logs/logs_implementador/008_frontend-detalle-empresa.md`, `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/007_company-detail.md`, `docs/planes/002-detalles-ganador-dashboard/logs/logs_revisor/005_detalle-reto.md`
- leído: `frontend/src/views/company-detail-view.vue`, `frontend/src/assets/company-detail.css`, `frontend/src/router/index.js`, `frontend/src/stores/companies.store.js`, `frontend/src/components/company-card.vue`, `frontend/src/services/api.js`, `frontend/src/assets/challenge-detail.css`
- leído: `tests/T006-company-detail-view.spec.js`, `tests/T005-challenge-detail-view.spec.js`
- creado: `docs/planes/002-detalles-ganador-dashboard/logs/logs_revisor/006_frontend-detalle-empresa.md`

## Resultado

**Veredicto: APROBADO (con una nota menor).** Cumplimiento de la spec:

1. Ruta `/companies/:companyId`, name `company-detail`, pública, a `company-detail-view.vue` → ✅
2. Store con estado `companyDetail` y acción `fetchCompanyDetail` → ✅
3. Empresa con nombre, handle, descripción y avatar condicional; «Victòries» visible; tabla de retos con hashtag enlazado a `/challenges/:challengeId/videos`, material, data límit, visites, m'agrada, vídeos y badge «Guanyador» si `won` → ✅
4. Estado vacío y errores en catalán → ✅
5. Enlace «Tornar a Empreses» y nombre de la tarjeta enlazado al detalle → ✅
6. Estilos en `company-detail.css` reutilizando clases existentes → ✅
7. `tests/T006-company-detail-view.spec.js` (6/6 según el log del tester), suite frontend sin regresiones (50 tests) y build en verde → ✅ según el log del tester; yo no ejecuté tests ni build.

Convenciones y CodigoBiel: identificadores en inglés, textos visibles en catalán, nombres de archivos en kebab-case, manejo de errores con `try/catch`, sin lógica de negocio en la vista, sin cambios fuera de alcance (`app-header.vue` y `data/` intactos, como reserva para T007). No hay funciones flecha (`=>`) en los archivos de T006.

Nota menor (no bloqueante): `tests/T006-company-detail-view.spec.js`, función `apiPath` (línea 22), usa un operador ternario (`index >= 0 ? text.slice(index + 4) : text`), prohibido por CodigoBiel §3.1/§7.2. Es el mismo helper que ya tenía `tests/T005-challenge-detail-view.spec.js` y que pasó la revisión de T005; se conservó por coherencia con el patrón del plan. No afecta a la spec, a la funcionalidad ni a la siguiente tarea.

## Problemas y pendientes

Sin pendientes de código ni riesgos para T007. La nota del ternario queda registrada como deuda de estilo menor; si el orquestador quiere exigir la regla de forma estricta, debe aplicarla también al helper de T005 para no dejar los dos tests desalineados. Esta revisión no pudo usar `git show` por permisos de shell denegados; se revisó el contenido del árbol de trabajo entregado por los commits indicados.
