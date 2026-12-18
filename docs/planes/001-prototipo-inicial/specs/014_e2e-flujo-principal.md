# 014 — Tests E2E del flujo principal

Tarea: T014. Subagente principal: tester; revisor.

## Objetivo

Verificar con Playwright MCP el flujo principal de la interfaz contra el frontend en `http://localhost:5173` y el backend en marcha.

## Entorno

- Frontend en 5173 y backend en 3000.
- Backend con `DATA_DIR` a una carpeta temporal (nunca `data/` real) y sin llamadas reales a YouTube.
- Los contenedores de desarrollo se levantan/paran con Docker MCP.
- Todos los textos visibles esperados en catalán.

## Flujo a cubrir en `tests/INT-001-flujo-principal.spec.js`

1. Abrir `/login`, ver formularios de login y registro inicial en catalán.
2. Registrarse como admin inicial; comprobar redirección a `/challenges`.
3. Ir a `/challenges/new`, rellenar hashtag (por ejemplo `#reciclatge`), fecha límite futura y material del desplegable; enviar y comprobar que se abre el ranking del reto.
4. Ir a `/challenges`, filtrar por el hashtag creado y comprobar que aparece el reto.
5. Abrir el ranking del reto y comprobar el estado vacío sin vídeos.
6. Ir a `/companies` y comprobar la vista de búsqueda/estado vacío.
7. Cerrar sesión y comprobar que `/challenges/new` redirige a `/login`.

No se pulsa "Cercar" para no llamar a YouTube real; la búsqueda queda cubierta por tests de backend mockeados.

## Criterios de aceptación

1. El flujo anterior pasa con Playwright MCP.
2. No hay errores de consola relevantes ni llamadas a YouTube.
3. `data/` real no se modifica.
