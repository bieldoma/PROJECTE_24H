# Agentes

Fuente: definiciones en `.opencode/agents/`. Los permisos se aplican desde ahí; este documento es un resumen. Modelos en formato `opencode-go/<modelo>#<variante>`.

## Roles

| Rol | Tipo | Modelo | Función | Escritura / permisos clave |
| --- | --- | --- | --- | --- |
| refinador | primary | deepseek-v4.1-flash#high | Convierte una idea en encargo para bootstrap. | Sin escritura, sin shell, sin Playwright. |
| bootstrap | primary | claude-haiku-5-5#medium | Entrevista, documentación base y planes; crea ramas de plan. | `AGENTS.md` y `docs/`; `git` de lectura/ramas y commit/push de `plan/*`; `gh pr create --base dev` y `gh pr view`. |
| orquestador | primary | deepseek-v4.1-flash#max | Delega tareas, consulta CI, clasifica fallos, cierre y PR del plan. | `docs/`; git de lectura, checkout/pull de `plan/*`, commit y push a `plan/*`; `gh` de PR y CI. |
| implementador | subagent | hy4-flash#high | Código de una tarea o arreglo y su commit. | Código (no `docs/` salvo su log); shell del proyecto; `git add`, `git commit`, `git push origin plan/*`. Sin `gh`, sin Playwright. |
| tester | subagent | deepseek-v4.1-flash#high | Tests de tarea e integración (backend y Playwright MCP) y su log. | `tests/**`, `**/*.test.*`, `**/*.spec.*`, `logs_tester/`; shell del proyecto; `git add/commit/push origin plan/*`; sin `gh`; sin checkout/merge/reset. |
| revisor | subagent | hy4-flash#high | Revisa el código de la tarea contra su spec y convenciones. | Solo su log en `logs_revisor/`; shell solo `git status/diff/log/show`; sin Playwright. |
| analista | subagent | claude-haiku-5-5#high | Diagnóstico de fallos de nivel 2 sin leer código; lanza localizadores. | `fallos/**` y `logs_analista/`; shell solo `gh run view*` y `git show/log/diff`; puede lanzar el subagente `localizador`; sin Playwright. |
| localizador | subagent | hy4-flash#high | Localiza la causa de un grupo de fallos en el código. Solo lectura. Lo lanza el analista. | Sin escritura; shell solo `git show/log/diff`; sin subagentes; sin Playwright. |

## Prohibiciones comunes

- Force push, borrar ramas, reset, rebase, stash, merge local, push a `main` o `dev`, PR hacia `main`, `gh pr merge --admin`.
- `gh` solo con las órdenes permitidas a cada rol (ver skill `github-24h` y `workflow.md`).
- Nadie escribe fuera de la rama del plan; solo el bootstrap crea ramas (`plan/000-base`, `plan/NNN-nombre`).
- Playwright MCP: solo el tester. Los demás roles lo tienen denegado.
- No modificar planes `completado` ni el alcance aprobado sin ok del usuario.

## Flujo

Ver `workflow.md` (fases, sección "Fallos", logs y numeración).
