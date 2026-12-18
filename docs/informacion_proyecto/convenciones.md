# Convenciones

## Idiomas

| Elemento | Idioma |
| --- | --- |
| Documentos `.md` | Español |
| Interfaz de la app | Catalán |
| Errores visibles al usuario | Catalán |
| Comentarios de código | Español |
| Identificadores (variables, funciones, clases, campos) | Inglés |
| Campos JSON (petición y respuesta) | Inglés |
| Nombres de archivos y directorios | Inglés |
| Logs y mensajes técnicos de la API | Inglés |
| Nombres y descripciones de tests | Español |
| Descripciones de commits | Español (tipos `feat`, `fix`, `test`, `chore` en inglés) |

## Nomenclatura

| Elemento | Formato | Ejemplo |
| --- | --- | --- |
| Directorios | kebab-case | `youtube-client/` |
| Archivos backend | kebab-case + sufijo de capa | `challenge.route.js`, `challenge.service.js`, `challenge.repo.js` |
| Archivos frontend | kebab-case | `company-list.vue`, `challenges.store.js` |
| Rutas API | plural, kebab-case, sin versión | `/api/challenges`, `/api/challenges/:challengeId/ranking` |
| Parámetros de ruta y query | camelCase | `:challengeId`, `?hashtag=`, `?q=` |
| Variables y funciones | camelCase | `totalViews`, `createChallenge` |
| Clases, tipos e interfaces | PascalCase | `ChallengeRepository` |
| Constantes | UPPER_SNAKE_CASE | `MAX_SEARCH_RESULTS` |
| Campos JSON | camelCase inglés, igual que el código | `hashtag`, `endDate`, `totalViews` |
| Variables de entorno | UPPER_SNAKE_CASE | `YOUTUBE_API_KEY` |
| Tablas y columnas (BD futura) | snake_case; tablas en plural | `challenges`, `total_views` |
| Tests | `TXXX-` o `INT-NNN-` + nombre en kebab-case | `T003-create-challenge.test.js`, `INT-001-ranking-flow.spec.js` |
| Helpers de test | `tests/helpers/`, sin prefijo | `tests/helpers/temp-data.js` |

Sufijos backend obligatorios: `.route.js`, `.service.js`, `.repo.js`. Stores del frontend: `*.store.js`.

## Reglas

- Un archivo, una responsabilidad clara. Los repositorios son la única capa que toca los JSON de `data/`.
- Las rutas no contienen lógica de negocio.
- Los tests nunca escriben en `data/` real: usan una carpeta temporal.
- Fechas siempre en ISO 8601 UTC.
- Hashtag normalizado: minúsculas y `#` delante.
- Sin código de más: nada fuera de la spec de la tarea.
- Comentarios solo para el "por qué" que el código no muestra, en español y en una línea.
