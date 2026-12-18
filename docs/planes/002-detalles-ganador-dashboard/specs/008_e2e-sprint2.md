# 008 — Tests E2E del sprint 2

Tarea: T008. Subagente principal: tester (revisor según workflow). Playwright MCP.

## Objetivo

Validar de extremo a extremo las funcionalidades del sprint 2.

## Requisitos

- Archivo `tests/INT-002-sprint2-flujo.spec.js`.
- Entorno: backend en `http://localhost:3000` y frontend en `http://localhost:5173` con `DATA_DIR` temporal; YouTube nunca real.
- Datos de prueba (creados por la API o con helpers de datos temporales): un admin, una empresa, un reto activo con vídeos (para detalle) y un reto acabado con vídeos (para ganador).
- Pasos:
  1. Login admin y visita a `/dashboard`: contadores y retos activos/acabados visibles.
  2. Desde el dashboard, abrir el detalle del reto activo: cabecera, vídeos con enlaces y canal; botón "Cercar" visible con admin.
  3. Abrir el detalle del reto acabado: ganador visible con el nombre de la empresa ganadora.
  4. Ir al detalle de la empresa desde un vídeo o ranking: victorias y retos visibles.
  5. Como público (sin sesión): detalle de reto y de empresa accesibles; `/dashboard` redirige a login y no se ve el enlace en el header.
- Grabar log en `logs/logs_tester/` con URL, pasos y lo comprobado.

## Criterios de aceptación

1. Los pasos 1 a 5 pasan sin errores de consola relevantes.
2. `tests/INT-002-sprint2-flujo.spec.js` existe con el prefijo correcto.
3. Log de la ejecución en `docs/planes/002-detalles-ganador-dashboard/logs/logs_tester/`.
