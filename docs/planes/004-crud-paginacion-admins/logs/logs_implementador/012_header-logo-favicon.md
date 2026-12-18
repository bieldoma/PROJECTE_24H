# 012 — logo de Prohima en la cabecera y favicon

- Plan: 004-crud-paginacion-admins
- Tarea: header/favicon (petición usuario)
- Agente: implementador
- Fecha: 2026-12-18
- Intento: 1

## Qué se hizo

Se añadió `<link rel="icon" type="image/png" href="/prohima-logo.png" />` después del `<title>` en `frontend/index.html`. En `app-header.vue` se insertó `<img class="brand-logo" src="/prohima-logo.png" alt="" aria-hidden="true" />` antes de `brand-name`, dentro del `RouterLink` de la marca; `brand-name` y `brand-badge` quedan intactos. En `main.css` se añadió `.app-header .brand-logo { display: block; height: 32px; width: auto; }` junto a la regla vigente de `.app-header .brand`. El PNG ya existía en `frontend/public/prohima-logo.png` (469×296, fondo transparente) y no se generó ni modificó.

## Por qué

El usuario pidió usar ese logo como favicon y a la izquierda del texto «prohima» en la cabecera. Al estar el archivo en `public/`, Vite lo sirve en `/prohima-logo.png` y lo copia a `dist/` sin importarlo desde JavaScript, así que vale para ambos usos. El `alt=""` y `aria-hidden="true"` evitan que se lea dos veces el nombre, porque el enlace ya tiene `aria-label="Prohima 12-24H"`. La altura de 32px acompaña el texto de 20px con línea de 28px del diseño V2 de la cabecera sin desproporcionarse.

## Archivos

- creado: frontend/public/prohima-logo.png (archivo aportado por el usuario, sin trackear; se incluye en el commit)
- modificado: frontend/index.html
- modificado: frontend/src/components/app-header.vue
- modificado: frontend/src/assets/main.css
- creado: docs/planes/004-crud-paginacion-admins/logs/logs_implementador/012_header-logo-favicon.md

## Resultado

Criterio de aceptación: cumplido. El favicon y el logo del header apuntan al PNG de `public/`; `npm run lint` termina sin incidencias y `npm run build` es correcto (72 módulos). Tras el build, `frontend/dist/prohima-logo.png` existe (48.557 bytes) y `dist/` no aparece en `git status`. No se ejecutaron tests: los hace el tester.

## Problemas y pendientes

Petición directa del usuario, fuera del alcance original del plan 004. No se adaptaron tests ni se tocó ningún archivo de tests. Los seis archivos ajenos al plan modificados en el working tree (`data/*.json`, `challenge-create-view.vue`, `login-view.vue`) se dejaron intactos y no se incluyeron en el commit.
