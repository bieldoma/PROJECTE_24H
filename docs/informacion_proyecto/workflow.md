# Flujo de trabajo

Documento del proyecto. Describe cómo se encadenan los agentes, cómo se tratan los fallos y las convenciones de nombres. Las reglas de GitHub (ramas, PR, CI, protección) están en la skill `github-24h`.

## Roles

| Rol           | Tipo               | Modelo                   | Función                                                                                                            |
| ------------- | ------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| refinador     | primary (opcional) | deepseek-v4.1-flash high | Convierte una idea en un encargo claro para el bootstrap. No crea archivos                                         |
| bootstrap     | primary            | claude-haiku-5-5 medium  | Entrevista, genera documentación y planes. Crea la rama de cada plan                                               |
| orquestador   | primary            | deepseek-v4.1-flash max  | Planifica, delega, verifica el CI, clasifica fallos, hace commit y abre el PR del plan. No lee código para decidir |
| implementador | subagent           | hy4-flash high           | Escribe el código de una tarea o de un arreglo, y hace su commit                                                   |
| tester        | subagent           | deepseek-v4.1-flash high | Escribe y ejecuta tests de tarea e integración, con Playwright MCP                                                 |
| revisor       | subagent           | hy4-flash high           | Revisa el commit de la tarea contra su spec. No modifica nada                                                      |
| analista      | subagent           | claude-haiku-5-5 high    | Analiza un grupo de fallos sin leer código, lanza localizadores y escribe el diagnóstico                           |
| localizador   | subagent           | hy4-flash high           | Lee el código de un grupo de fallos y devuelve la causa. Solo lectura. Lo lanza el analista                        |

Modelos en opencode: `opencode-go/<modelo>#<variante>`.

## Fases

1. **Refinado (opcional):** el usuario describe una idea al refinador, que devuelve un encargo para el bootstrap.
2. **Base:** el bootstrap crea `plan/000-base`, genera la documentación, pide aprobación, hace commit y abre PR a dev.
3. **Plan:** el bootstrap crea `plan/NNN-nombre` desde dev, genera el plan y sus specs, pide aprobación y hace commit.
4. **Primer plan:** su primera tarea crea `.github/workflows/ci.yml` con el stack fijado y comprueba que pasa en verde.
5. **Tareas:** por cada tarea en orden, el orquestador encarga al implementador (código y commit), al tester (tests y commit) y al revisor (revisión). Después consulta el CI. Si pasa, marca la tarea hecha. Si falla, se aplica la sección "Fallos".
6. **Integración:** cuando todas las tareas están hechas, el tester escribe los tests `INT-NNN` de extremo a extremo. Si fallan, se aplica la sección "Fallos".
7. **Cierre:** el orquestador marca el plan como completado, actualiza módulos y memoria, consulta el CI y abre PR de `plan/NNN-nombre` a dev.
8. **Publicación:** el PR a dev se fusiona cuando el CI está en verde. Un PR de dev a main lo decide el usuario.

## Ubicaciones

- Agentes: `.opencode/agents/`
- Skill de GitHub: `.opencode/skills/github-24h/SKILL.md`
- Documentación del proyecto: `docs/informacion_proyecto/`
- Módulos: `docs/informacion_proyecto/modulos/`
- Plan base de arquitectura: `docs/plan.md`
- Planes de cambio: `docs/planes/NNN-nombre/`
- Plan: `docs/planes/NNN-nombre/plan.md`
- Specs: `docs/planes/NNN-nombre/specs/NNN_nombre.md`
- Diagnósticos de fallos: `docs/planes/NNN-nombre/fallos/`
- Logs: `docs/planes/NNN-nombre/logs/logs_<rol>/NNN_nombre.md`
- CI: `.github/workflows/ci.yml`

## Numeración

- Planes: `NNN` secuencial, empezando por 000 para la base.
- Tareas: `T001`, `T002`... en `plan.md`.
- Specs: `NNN` secuencial dentro del plan, igual que el número de su tarea.
- Logs: número secuencial por rol dentro de cada plan (`logs_implementador/001`...). Cada rol empieza en 001.
- Diagnósticos: `TXXX_NNN_fallos.md`, con NNN secuencial por tarea (001, 002...). Los de integración son `INT_NNN_fallos.md`.

## Nombres de tests

Todo archivo de test lleva el id de su tarea al principio del nombre:

```
tests/T003-login-api.test.js        ← tarea T003, backend
tests/T004-login-pantalla.spec.js   ← tarea T004, cliente con Playwright
tests/INT-001-flujo-login.spec.js   ← integración del plan 001
```

- El prefijo es `TXXX-` o `INT-NNN-`, con tres dígitos.
- Cada tarea crea solo sus propios archivos de test. No se renombran tests de tareas anteriores.
- Los helpers que no contienen casos de test van en `tests/helpers/` y no llevan prefijo.
- Un archivo de test sin prefijo válido no se asigna a ninguna tarea. Ver "Fallos".

## Commits

- `feat(TXXX): descripción` o `fix(TXXX): descripción`: implementación o arreglo, con su log.
- `test(TXXX): descripción`: tests de una tarea, con su log.
- `test(INT-NNN): descripción`: tests de integración.
- `chore(TXXX): marca hecha`, `chore(TXXX): intento N de 3, reabierta` o `chore(TXXX): bloqueada`: estado de la tarea.
- `chore(plan NNN): cierre`: estado final del plan.

Cada log va en el mismo commit que la acción que documenta. Los formatos de rama y PR están en la skill `github-24h`.

## Estados

- Plan: `pendiente de aprobación`, `en curso`, `completado`. Solo uno `en curso` a la vez.
- Tarea: `pendiente`, `en curso`, `hecha`, `reabierta (intento N de 3)`, `bloqueada`.
- Un plan `completado` no se modifica. Los cambios van en un plan nuevo.

## Formato de log

```
# NNN — título corto

- Plan: NNN-nombre
- Tarea: T00X
- Agente: rol (modelo y variante)
- Fecha: AAAA-MM-DD
- Intento: N de 3 (o "integración" o "cierre")

## Qué se hizo
Pocas frases.

## Por qué
Decisiones tomadas y alternativas descartadas.

## Archivos
- creado | modificado | leído: ruta

## Resultado
Criterio de aceptación: cumplido o no cumplido, con motivo.

## Problemas y pendientes
Lo que queda para la siguiente tarea.
```

Los logs se escriben en el idioma de `docs/informacion_proyecto/proyecto.md`. Máximo unas 150 líneas.

## Fallos

### 1. Obtener los fallos

- En local: la salida del tester, que lo registra en su log.
- En CI: según la skill `github-24h`, `gh run list`, `gh run watch` y `gh run view --log-failed`.

### 2. Asignar cada fallo a una tarea (orquestador)

- Se toma el prefijo del archivo de test que falla: `TXXX` o `INT-NNN`.
- Se agrupan los fallos por prefijo.
- Un fallo sin prefijo válido, o con un prefijo que no existe en el plan, va a "sin asignar": se anota en el log del orquestador y se avisa al usuario. No se asigna a ninguna tarea.
- Antes de seguir, se comprueba que cada tarea asignada está `en curso` o `reabierta`.

### 3. Triaje (orquestador, sin leer código)

- **Nivel 1:** un solo test fallido, con un error que indica la causa en una línea (valor esperado frente a obtenido, o un error explícito). Va directo al implementador, con el error como nota. No pasa por el analista.
- **Nivel 2:** más de un test, error sin línea clara o causa no evidente. Pasa al analista.

### 4. Intentos

- Máximo tres intentos por tarea. Un intento es una pasada del implementador, seguida del tester y del revisor.
- Cada fallo vuelve a pasar por el triaje.
- Al tercer fallo, la tarea queda `bloqueada`.

### 5. Diagnóstico (solo nivel 2)

- El analista recibe el grupo: tarea, tests fallidos, error y ruta de la spec.
- No lee código. Formula una hipótesis de causa.
- Lanza localizadores: uno si el fallo está en un módulo o función, hasta tres en paralelo si hay grupos independientes. Cada localizador recibe los tests, el error, la hipótesis y qué debe buscar.
- Escribe `docs/planes/NNN-nombre/fallos/TXXX_NNN_fallos.md` con esta estructura:

```
# Fallos TXXX — diagnóstico NNN

- Plan: NNN-nombre
- Tarea: TXXX
- Fuente: local | CI (run <id>)
- Fecha: AAAA-MM-DD

## Fallo 1
- Test: tests/TXXX-nombre.test.js > "nombre del caso"
- Error (resumen): ...
- Causa probable: ...
- Localización: archivo, función
- Arreglo propuesto: ...
- Tamaño: pequeño | mediano | grande
- Confianza: alta | media | baja
```

### 6. Corrección

- El orquestador pasa al implementador la ruta del diagnóstico (nivel 2) o el error (nivel 1) como nota del encargo.
- Si hay varios arreglos independientes, se encargan uno detrás de otro, nunca en paralelo. Cada uno tiene su commit `fix(TXXX): ...`.
- Después, el tester vuelve a ejecutar los tests de la tarea y los de sus módulos afectados.

### 7. Bloqueo

- Si la tarea falla al tercer intento, queda `bloqueada`. El orquestador deja el plan en curso sin avanzar, avisa al usuario con la ruta del último diagnóstico y no pasa a la tarea siguiente.

## Git

Las reglas de ramas, PR, CI y protección están en la skill `github-24h`. Resumen para los agentes:

- Todo el trabajo de un plan va en `plan/NNN-nombre`.
- No hay ramas de tarea.
- Ningún agente hace merge, force push, rebase, reset ni stash, ni push a main o dev.

## Escalado

Ver "Fallos". El analista no escribe código ni tests, y los localizadores no escriben nada.

## Cambios de alcance

Nadie modifica un plan aprobado ni su alcance sin el ok del usuario. Si una tarea lo necesita, el orquestador se detiene, registra el motivo en su log y pregunta.

## Playwright MCP

Solo el tester usa Playwright. Los demás agentes lo tienen denegado. El tester registra en su log la URL, los pasos y lo comprobado.

## Contexto

Cada agente lee `AGENTS.md`, después solo los documentos enlazados que necesita y el plan activo. Nunca carga el proyecto completo.
