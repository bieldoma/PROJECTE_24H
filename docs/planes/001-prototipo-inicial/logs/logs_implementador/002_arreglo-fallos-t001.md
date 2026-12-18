# 002 — Arreglo de fallos T001

- Plan: 001-prototipo-inicial
- Tarea: T001
- Agente: implementador (opencode-go/hy4-flash#high)
- Fecha: 2026-12-17
- Intento: 1 de 3 (arreglo)

## Qué se hizo

Se aplicó la opción A aprobada por el usuario: `resolve.alias` en `backend/vitest.config.js` para `supertest` hacia `backend/node_modules/supertest`, y en `frontend/vitest.config.js` para `@vue/test-utils` hacia `frontend/node_modules/@vue/test-utils`. Los tests siguen en `tests/` de la raíz, los configs mantienen `root` en el repo y el CI sigue instalando con `npm ci` por paquete. Se añadió `{ ignores: ['dist/**'] }` como primera entrada de `frontend/eslint.config.js`. Se retiró `passWithNoTests` de ambos configs de Vitest porque los tests ya existen y su comentario había quedado obsoleto. Se creó `.env` local en la raíz con todas las variables de `.env.example`, el `YOUTUBE_API_KEY` indicado y un `JWT_SECRET` aleatorio de 64 caracteres hexadecimales; el archivo está ignorado por `.gitignore` y no se añadió al commit.

## Por qué

- Los tests viven en `tests/`, sin `node_modules` propio: Node y Vite no alcanzaban las dependencias instaladas en cada paquete. El alias es el mecanismo mínimo que cumple las tres restricciones de la spec sin mover tests ni cambiar el `npm ci` por paquete.
- No se aliasó `vitest`: se reprodujo el fallo y Vitest resuelve su propio módulo sin ayuda; añadir el alias habría sido código innecesario.
- ESLint flat config no lee `.gitignore`, por lo que `dist/` seguía fallando en local tras un build; ignorarlo en la config lo alinea con el CI.
- `.env` es configuración local con secretos: se crea para el entorno de desarrollo pero nunca se versiona.

## Archivos

- modificado: `backend/vitest.config.js`
- modificado: `frontend/vitest.config.js`
- modificado: `frontend/eslint.config.js`
- creado (no versionado, ignorado): `.env`
- creado: `docs/planes/001-prototipo-inicial/logs/logs_implementador/002_arreglo-fallos-t001.md`
- leído: `docs/planes/001-prototipo-inicial/fallos/T001_001_fallos.md`, `tests/T001-scaffold.test.js`, `tests/T001-scaffold.spec.js`, los tres archivos modificados

## Resultado

Criterio de aceptación del arreglo: cumplido en local.

- `cd backend && npm run lint`: verde. `cd backend && npm test`: 1 archivo, 1 test, verde.
- `cd frontend && npm run lint`: verde con `dist/` presente. `cd frontend && npm test`: 1 archivo, 1 test, verde.
- `git check-ignore -v .env`: `.gitignore:2:.env`; `git status --short` no muestra `.env` como trackeado ni como no trackeado.
- CI en GitHub: lo verifica el orquestador tras el push; no ejecutable en este agente.

## Problemas y pendientes

- Los alias cubren exactamente los imports bare que usan los tests T001. Si tests posteriores importan otras dependencias desde `tests/`, habrá que ampliar los alias en ese momento.
- Queda pendiente la comprobación del CI en GitHub y la revisión del commit contra la spec.
- No se tocaron `.opencode/agents/orquestador.md`, `opencode.jsonc`, los tests ni el diagnóstico del analista.
