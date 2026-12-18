---
name: github-24h
description: Reglas de ramas, commits, pull requests, CI, lectura de fallos de CI y protección de ramas del proyecto 12-24H. Léela antes de cualquier operación de git o gh.
---

# GitHub — proyecto 12-24H

Esta skill es la fuente única de las reglas de GitHub. Los agentes la leen antes de cualquier operación de git o gh. Si una regla de un agente la contradice, manda esta skill.

## Ramas

- `main`: producción. Solo recibe PR desde dev. Lo fusiona el usuario. Ningún agente la toca.
- `dev`: integración. Recibe PR desde `plan/NNN-nombre`. Se fusiona cuando el CI está en verde.
- `plan/000-base`: documentación base. Sale de dev y se crea una vez.
- `plan/NNN-nombre`: un plan de cambio completo. Sale de dev. Contiene su plan, sus specs, su código, sus tests, sus logs y sus diagnósticos de fallos. Es la única rama de trabajo.

No existen ramas de tarea. Las tareas son commits dentro de la rama del plan.

## Quién hace qué

- Crear `dev` desde `main`: el usuario, una vez.
- Crear `plan/000-base` y `plan/NNN-nombre` desde dev: bootstrap.
- Commits y push en la rama del plan: bootstrap (documentación y plan), orquestador (estado, cierre y logs), implementador (código), tester (tests y su log).
- Abrir PR a dev: bootstrap para la base, orquestador para cada plan.
- Fusionar un PR: auto-merge si el CI existe y está en verde; si no, el usuario.

## Commits

- `docs: documentación base del proyecto` (solo en plan/000-base).
- `docs(plan NNN): plan aprobado`.
- `feat(TXXX): descripción` o `fix(TXXX): descripción`: implementación, con su log.
- `test(TXXX): descripción`: tests de una tarea, con su log.
- `test(INT-NNN): descripción`: tests de integración del plan.
- `chore(TXXX): marca hecha`, `chore(TXXX): intento N de 3, reabierta` o `chore(TXXX): bloqueada`: estado de la tarea en plan.md.
- `chore(plan NNN): cierre`: estado final del plan y actualización de módulos y memoria.

Nunca se hace commit en `dev` ni en `main`.

## Pull requests

- Título: `plan NNN: nombre` para el PR del plan, `plan 000: documentación base` para la base.
- Base: siempre `dev`. Nunca `main`.
- Cuerpo: resumen del plan, lista de tareas con su commit y resultado del CI.
- Se abre una vez por plan, al completarlo. No hay PR por tarea.

## CI

- Archivo: `.github/workflows/ci.yml`.
- Lo crea la primera tarea del primer plan de cambio, con el stack fijado en `stack.md`.
- Se ejecuta en cada push a `plan/**` y en cada PR hacia dev.
- Debe ejecutar los tests del proyecto y pasar en verde antes de activar el auto-merge.
- Hasta que exista, ningún PR se fusiona automáticamente, y los fallos se detectan solo en local.

### Leer el CI (orquestador)

Estas tres órdenes son las únicas que se usan para leer el CI:

1. Obtener la última ejecución de la rama del plan:
   `gh run list --branch plan/NNN-nombre --limit 1 --json databaseId,status,conclusion`
2. Esperar a que termine:
   `gh run watch <databaseId> --exit-status`
3. Si falla, leer solo lo que falló:
   `gh run view <databaseId> --log-failed`

El orquestador usa el resultado para aplicar la sección "Fallos" de `workflow.md`. No decide si el CI pasa leyendo código.

## Auto-merge

- Se activa con `gh pr merge --auto --squash <número>`, solo si el CI existe.
- Solo espera al CI si la regla de `dev` exige el check. Sin esa regla, fusiona sin esperar.
- Nunca se usa `--admin`.

## Protección de ramas (configuración manual del usuario)

- `main`: PR obligatorio, sin force push, sin borrado.
- `dev`: PR obligatorio, check de CI obligatorio, sin force push, sin borrado.
- `plan/*`: sin force push, sin borrado.
- Auto-merge activado en el repositorio.

Estas reglas son la barrera real. Los permisos de los agentes son una barrera adicional.

## Prohibiciones para todos los agentes

- Force push, borrado de ramas, reset, rebase, stash.
- Merge local.
- Push a `main` o `dev`.
- PR hacia `main`.
- Merge con `--admin`.
- Comandos `gh` distintos de los que su rol tiene asignados en `workflow.md`.

## Si algo falla

- Fallo de test o de CI: se trata según la sección "Fallos" de `workflow.md`.
- Conflicto con dev al fusionar el PR del plan: el orquestador lo registra y avisa al usuario. No se resuelve en silencio.
- Tarea bloqueada: el plan queda en curso sin avanzar, y el usuario decide.
