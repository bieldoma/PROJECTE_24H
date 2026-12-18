# 015 — Mover Eliminar al hero y ajustes de interfaz

- Plan: 004-crud-paginacion-admins
- Tarea: T006 / T007
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Se quitó el botón «Eliminar» de las tarjetas del listado de retos, conservando «Editar» y su modal; se eliminaron el estado, el import, el handler y el modal de borrado que quedaron sin uso en `challenge-list-view.vue`. El borrado de retos pasó al hero del ranking: botón de administrador «Eliminar repte» en la esquina superior derecha de `.ranking-hero__panel` (posicionamiento absoluto con `position: relative` en el panel y respeto del padding; en pantallas estrechas se reserva altura para evitar solapes), con `ChallengeDeleteModal` y navegación a `/challenges` tras `deleted`. Se eliminó el div decorativo `.ranking-hero__dosis` y sus reglas CSS, sin tocar el arte de `challenge-card.vue` ni el detalle con vídeos.

Se unificaron los tokens de radio en `main.css` (`--radius-full: 8px`, `--radius-lg: 10px`, `--radius-md: 8px`, `--radius: 8px`, `--radius-sm: 4px`). Las tarjetas, paneles, modales, alertas, inputs y badges ya usaban estos tokens, por lo que no hizo falta añadir reglas nuevas: desaparecieron las formas circulares y los radios quedaron moderados y coherentes. Se revisaron `challenge-list.css`, `challenge-ranking.css`, `company-list.css`, `company-detail.css`, `dashboard.css`, `admins.css` y `main.css`; no había cards/paneles sin radio que añadir.

Se rediseñó `company-detail-view.vue` con un hero azul oscuro (avatar, nombre, handle, descripción, badge de victorias y botones de administrador «Editar empresa»/«Eliminar empresa»), un resumen de tres métricas («Reptes participants», «Total de visites», «Vídeos») calculadas desde `companyDetail.challenges`, y tarjetas de retos con formato podium (panel según índice: navy, mint, azul claro y neutro; badges de material y «Guanyador», número de vídeos, hashtag, fecha y fila Visites/Likes). Se conservaron el back-link dinámico,Handlers y modales, las clases usadas por los tests y el estado vacío.

Se hicieron clicables las filas de la tabla de clasificación y las tarjetas del podium hacia `/companies/:companyId?from=challenge&challengeId=<id>`: la celda de empresa lleva un `RouterLink`, la fila tiene manejador de clic y teclado (Enter y Espacio) con `cursor: pointer`, y las tarjetas del podium son `RouterLink`. No se cambiaron los datos ni el orden de la tabla.

Se rediseñaron las tarjetas de «Reptes actius» del panel con una versión compacta de la tarjeta de reto: cabecera azul con badge de material y «12-24H», hashtag y fecha corta `dd/mm/aa` con icono de calendario; se mantuvieron `dashboard-active-card`, `dashboard-active-grid`, `.dashboard-active-card__hashtag` y `.dashboard-active-card__meta`, y el resto del panel (contadores y «Reptes acabats») quedó igual. Se definieron estilos propios en `dashboard.css` sin importar `challenge-list.css`.

## Por qué

Mover el borrado al detalle evita acciones destructivas en el listado y concentra la gestión del reto en su vista de detalle, manteniendo el control de administrador. El cambio de tokens resuelve de una vez los botones y badges circulares y las cards con radios dispares sin tocar reglas por archivo. El rediseño de empresa y del panel reutiliza los patrones visuales ya existentes (hero y podium del ranking, tarjeta de reto) para mantener coherencia con menos CSS nuevo. La navegación desde la clasificación usa el query `from=challenge` para que el back-link de empresa vuelva al detalle del reto.

## Archivos

- modificado: `frontend/src/views/challenge-list-view.vue`
- modificado: `frontend/src/views/challenge-ranking-view.vue`
- modificado: `frontend/src/assets/challenge-ranking.css`
- modificado: `frontend/src/assets/main.css`
- modificado: `frontend/src/views/company-detail-view.vue`
- modificado: `frontend/src/assets/company-detail.css`
- modificado: `frontend/src/views/dashboard-view.vue`
- modificado: `frontend/src/assets/dashboard.css`
- creado: `docs/planes/004-crud-paginacion-admins/logs/logs_implementador/015_mover-eliminar-reto-hero.md`

## Resultado

Criterio de aceptación cumplido: el botón «Eliminar» ya no está en las tarjetas del listado y sí en el hero del ranking solo para administradores; la cajita `.ranking-hero__dosis` desapareció; los radios son moderados y no circulares; el detalle de empresa, la navegación desde la clasificación y las tarjetas compactas del panel están implementados. `npm run lint` y `npm run build` en verde.

## Problemas y pendientes

El tester debe adaptar los tests que buscaban «Eliminar» en el listado y los de detalle de empresa/panel por los cambios de maquetación: en `tests/T007-dashboard-view.spec.js` las aserciones sobre `Material:` dentro de `.dashboard-active-card__meta` ahora deben leer el badge `.dashboard-active-card__material` y la fecha corta en `__meta`. No se ejecutó la suite completa de tests. El log se escribe en el plan 004 aunque la rama de trabajo sea `plan/005-eliminar-reto-detalle`, según el encargo recibido.
