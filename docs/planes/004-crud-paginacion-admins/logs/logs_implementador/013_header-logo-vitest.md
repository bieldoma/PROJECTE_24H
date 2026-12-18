# 013 — logo del header resoluble a vitest

- Plan: 004-crud-paginacion-admins
- Tarea: extra del plan 004 (arreglo del logo del header del commit 8de630e)
- Agente: implementador (hy4-flash high)
- Fecha: 2026-12-18
- Intento: arreglo

## Qué se hizo

Se configuró el plugin de Vue en `frontend/vitest.config.js` con `template: { transformAssetUrls: false }`. Así, en los tests el atributo `src="/prohima-logo.png"` del header se conserva como texto y no se transforma en un import que vitest no puede resolver, porque la raíz de vitest es la raíz del repositorio y no `frontend/`.

No se modificaron `app-header.vue`, `index.html`, `vite.config.js` ni el archivo `frontend/public/prohima-logo.png`: la aplicación real sigue mostrando el logo igual y el favicon mantiene su ruta.

## Por qué

Se probó primero a apuntar `publicDir` a `frontend/public`, pero plugin-vue seguía convirtiendo el `src` en un import y vitest devolvía `file:///prohima-logo.png`, que provoca un `TypeError`. Desactivar la transformación de URLs de assets solo en la configuración de pruebas es el cambio más pequeño y no afecta a la app: en jsdom no se necesita cargar la imagen.

## Archivos

- modificado: frontend/vitest.config.js
- creado: docs/planes/004-crud-paginacion-admins/logs/logs_implementador/013_header-logo-vitest.md
- leído: frontend/src/components/app-header.vue
- leído: frontend/index.html

## Resultado

Criterio de aceptación: cumplido. `npm run lint` termina sin incidencias. Las tres suites indicadas (`T002-admins-view`, `T007-dashboard-view` y `T008-auth-view`) pasan: 3 archivos y 27 tests. La suite completa pasa: 15 archivos y 97 tests. El header y el favicon de la aplicación real no se tocaron.

## Problemas y pendientes

Sin pendientes. No se ejecutó `npm run build` para no modificar `frontend/dist`.
