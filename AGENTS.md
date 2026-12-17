# AGENTS.md

Índice del proyecto **PROJECTE_24H** (concurso 12-24H). Lee este archivo primero; después solo los documentos que necesites.

## Lectura obligatoria

1. Este `AGENTS.md`.
2. `docs/informacion_proyecto/proyecto.md` — objetivo, alcance, idiomas y decisiones.
3. `docs/informacion_proyecto/workflow.md` — roles, fases, fallos, logs y numeración.
4. `.opencode/skills/github-24h/SKILL.md` — reglas de ramas, commits, PR y CI. Manda sobre cualquier otra regla de GitHub.
5. Si hay un plan activo: `docs/planes/NNN-nombre/plan.md` y la spec de tu tarea.
6. Según el rol: `convenciones.md`, `arquitectura.md`, `stack.md` y el documento del módulo que toques.

## Documentación

| Archivo | Contenido |
| --- | --- |
| `docs/plan.md` | Arquitectura base aprobada (stack y decisiones fijas). |
| `docs/informacion_proyecto/arquitectura.md` | Árbol de directorios, capas, módulos y API. |
| `docs/informacion_proyecto/stack.md` | Versiones, comandos, Docker y variables de entorno. |
| `docs/informacion_proyecto/convenciones.md` | Nomenclatura e idiomas. |
| `docs/informacion_proyecto/proyecto.md` | Producto, alcance y decisiones. |
| `docs/informacion_proyecto/agentes.md` | Roles, modelos y permisos. |
| `docs/informacion_proyecto/memoria.md` | Estado actual e historial de planes. |
| `docs/informacion_proyecto/modulos/` | Un documento por módulo: `auth`, `materials`, `challenges`, `companies`, `youtube`, `frontend`. |
| `docs/informacion_proyecto/workflow.md` | Flujo de trabajo de los agentes. |
| `docs/planes/NNN-nombre/` | Plan de cambio: `plan.md`, `specs/`, `fallos/`, `logs/`. |

## GitHub

- Reglas completas en la skill `github-24h`. Léela antes de cualquier `git` o `gh`.
- Ramas: `main`, `dev`, `plan/000-base` (documentación base) y `plan/NNN-nombre` (una por plan). Sin ramas de tarea.
- Commits y PR según `workflow.md` y la skill. Nunca commit en `dev` o `main`.
- CI: GitHub Actions en `.github/workflows/ci.yml`; lo crea la primera tarea del primer plan de cambio.

## Agentes

| Rol | Tipo | Modelo | Función |
| --- | --- | --- | --- |
| refinador | primary | deepseek-v4.1-flash high | Idea → encargo para bootstrap. |
| bootstrap | primary | claude-haiku-5-5 medium | Entrevista, documentación y planes. |
| orquestador | primary | deepseek-v4.1-flash max | Delega tareas, CI, fallos y PR del plan. |
| implementador | subagent | hy4-flash high | Código y commit de una tarea. |
| tester | subagent | deepseek-v4.1-flash high | Tests de backend y Playwright MCP. |
| revisor | subagent | hy4-flash high | Revisa contra la spec. No modifica. |
| analista | subagent | claude-haiku-5-5 high | Diagnóstico de fallos sin leer código. |
| localizador | subagent | hy4-flash high | Localiza la causa en el código. Solo lectura. |

Detalle y permisos en `docs/informacion_proyecto/agentes.md`. Modelos como `opencode-go/<modelo>#<variante>`.

## Reglas

- Documentación en español; interfaz de la app y errores visibles en catalán; código e identificadores en inglés con comentarios en español. Ver `convenciones.md`.
- No inventar funcionalidades ni ampliar el alcance de una spec. Los cambios de alcance los aprueba el usuario.
- Cada agente escribe solo donde sus permisos lo permiten y solo en la rama del plan.
- Prohibido: force push, borrar ramas, reset, rebase, stash, merge local, push a `main` o `dev`, PR a `main`, `gh` fuera de las órdenes permitidas.
- Un plan `completado` no se modifica; los cambios van en un plan nuevo.
- No hay base de datos: la persistencia del prototipo son los JSON de `data/`.
- Los tests llevan el prefijo `TXXX-` o `INT-NNN-`. Playwright MCP es solo del tester.
- Contexto: carga solo lo que necesites; no leas el proyecto entero.
