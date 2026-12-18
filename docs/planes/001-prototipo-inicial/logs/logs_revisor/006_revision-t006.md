# 006 — Revisión de T006 (módulo backend youtube)

- Plan: 001-prototipo-inicial
- Tarea: T006
- Agente: revisor (opencode-go/hy4-flash#high)
- Fecha: 2026-12-18
- Intento: 1 de 3

## Qué se hizo

Revisé la implementación y los tests de T006 presentes en HEAD (commits `f4e8cff` de implementador y `61ad4fd` de tester, confirmados en `.git/logs/HEAD`) contra la spec `006_youtube.md`, `convenciones.md`, CodigoBiel y su referencia obligatoria `@ponytail`. El rol no tiene shell: en lugar de `git status`/`git diff` revisé los archivos del árbol de trabajo y el reflog como archivos. No ejecuté tests (competencia del tester).

## Por qué

Se comprueba primero el cumplimiento literal de la spec, después el alcance, las convenciones y los riesgos para T007. La clave y el acceso a YouTube son fronteras de confianza, por eso se revisó con atención el mensaje de error 502 y el `DATA_DIR` de los tests.

## Archivos

- creado: `docs/planes/001-prototipo-inicial/logs/logs_revisor/006_revision-t006.md`
- leído: spec 006 y spec 005, `convenciones.md`, `workflow.md`, `modulos/youtube.md`, logs `007_youtube.md` y `008_t006-youtube-service.md`, `youtube.client.js`, `youtube.service.js`, `videos.repo.js`, `companies.repo.js`, `challenges.repo.js`, `env.js`, `http-error.js`, `json-store.js`, `T006-youtube-service.test.js`, `helpers/youtube-mock.js`, `helpers/temp-data.js`, `.git/HEAD`, `.git/logs/HEAD`, `data/*.json`.

## Resultado

**Veredicto: APROBADO CON NOTAS.** Criterio de aceptación: cumplido.

Comprobaciones de la spec 006:

| Requisito | Resultado |
| --- | --- |
| Cliente inyectable `{ apiKey, fetchImpl = fetch }` | Sí (`youtube.client.js`, constructor). |
| `search.list`: `part=snippet`, `type=video`, `q`, `maxResults=50`, una página | Sí (`searchVideos`). |
| `videos.list`: `part=snippet,contentDetails,statistics&id=...` | Sí (`getVideoDetails`). |
| `channels.list`: `part=snippet&id=...` | Sí (`getChannels`). |
| Sin clave → `500 CONFIG_ERROR` antes de cualquier `fetch` | Sí (`searchForChallenge`, con `getYouTubeApiKey() === ''`). |
| Filtro `publishedAt >= createdAt` | Sí (`filterByCreationDate`; descarta fechas no válidas). |
| Deduplicar `videoId` antes de `videos.list` | Sí (`deduplicateVideos`). |
| Conversión de campos e `isShort` ≤ 60 s desde duración ISO 8601 | Sí (`buildVideos`, `isShortDuration` con `PT45S`/`PT1M`/`PT1M1S`). |
| Canales únicos; upsert de empresa con `companyId = youtubeChannelId` y todos sus campos | Sí (`saveCompanies`; conserva `createdAt` del existente). |
| Upsert de vídeo por `videoId + challengeId`; existentes solo `views`/`likes`/`fetchedAt` | Sí (`findVideo`, `createVideo`, `updateVideoStats`). |
| `lastSearchAt` actualizado en JSON y en el objeto recibido | Sí (`updateChallengeSearchTime`). |
| Contadores `{ videosFound, newVideos, newCompanies }`; sin resultados → ceros | Sí, incluido el caso "todos filtrados". |
| Red/HTTP no 2xx/cuota/clave inválida → `502 YOUTUBE_API_ERROR`, mensaje genérico sin clave | Sí (`requestItems`: mensaje constante, nunca incluye la URL). |
| Repositorios de T002 sin modificar | Sí: el servicio solo importa sus funciones; no cambia firmas ni estructura. |

Convenciones y CodigoBiel: sufijos `.client.js`/`.service.js`/`.repo.js` correctos; identificadores en inglés y camelCase; comentarios y encabezados en español y en mayúsculas; mensajes técnicos de API en inglés (según `convenciones.md`); sin operadores ternarios y sin funciones flecha (`grep` de `=>` sin resultados en código y tests; el único `?` del servicio es una regex ISO 8601). Sin dependencias nuevas, sin `console.log` ni restos de depuración, sin cambios fuera del alcance de T006.

Tests: `tests/T006-youtube-service.test.js` usa prefijo `T006-` en los casos; `tests/helpers/youtube-mock.js` sin prefijo en `tests/helpers/`; `fetch` simulado vía `fetchImpl` inyectado y `vi.stubGlobal`, sin llamadas reales; `setupTempData()` con `DATA_DIR` temporal y restauración; snapshot de `data/` real antes/después. Cubre `maxResults=50`, filtro de fecha, deduplicación, `isShort`, conversión de campos, upsert de empresas/vídeos, repetición sin duplicados, `lastSearchAt`, sin resultados, `500` y `502` (red, 403, 400, fallo en `videos.list`) sin fuga de clave. Logs de implementador y tester presentes y con el formato de `workflow.md`.

Riesgos revisados: la clave viaja como parámetro de URL (forma estándar de la API) pero nunca entra en el error; la respuesta de la API se valida antes de usar `items`; no se persiste nada cuando falla una llamada intermedia; el error `500` se lanza antes de crear el cliente.

## Problemas y pendientes

Notas no bloqueantes:

1. `createYouTubeClient` (`youtube.client.js:79`) es una fábrica pública que la spec no pide y que el servicio no usa (usa `new YouTubeClient`); solo aparece en el test. Es trivial y no cambia el comportamiento, pero es interfaz pública añadida.
2. `videosFound` es `uniqueVideos.length` (`youtube.service.js:67`): cuenta los vídeos tras filtrar y deduplicar, no los finalmente persistidos si `videos.list` omite algún detalle. Coincide con la redacción de la spec; T007 debe saberlo al mostrar el resumen de la ruta.
3. Sin shell no pude verificar con `git diff` que `.env`, `.opencode/agents/orquestador.md`, `opencode.jsonc` y `data/` real estén intactos. El reflog muestra solo los dos commits de T006, ambos logs afirman que no se tocaron, y `data/*.json` están vacíos (sin restos detest). El orquestador debe confirmarlo con el diff antes de marcar la tarea hecha.

Sin incidencias bloqueantes para T007. No ejecuté tests ni verifiqué CI: corresponde al tester y al orchestrador.
