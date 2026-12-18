# PROJECTE_24H

![Pantalla d'inici de sessió](frontend/public/login-cleanroom.png)

Aplicació web per al concurs 12-24H: l'administrador crea un repte i l'aplicació busca a YouTube els vídeos i Shorts publicats amb el hashtag del repte, els agrupa per canal de YouTube (empresa) i mostra quina empresa suma més visites. Està pensada per a l'administrador del concurs (crear reptes i llançar cerques) i per al públic sense compte, que consulta reptes, rànquing i empreses en mode lectura.

## Característiques principals

- Registre inicial únic de l'administrador i inici de sessió amb JWT.
- Creació de reptes amb hashtag, data límit i material (valors en català: `plastic`, `alumini`, `cartró`, `paper`).
- Cerca manual a YouTube Data API v3 de vídeos i Shorts amb el hashtag del repte (màx. 50), amb creació/actualització d'empreses i vídeos.
- Llistat de reptes amb filtre per hashtag i rànquing per repte ordenat per visites (likes com a desempat).
- Llistat i cerca d'empreses, detall d'empresa amb els seus reptes i victòries, i detall de repte amb els seus vídeos.
- Dashboard d'administrador amb comptadors i llistats.
- Interfície i errors visibles en català.

## Requisits

- Node.js 24 LTS i npm (el backend fa servir ESM i JavaScript; el frontend fa servir Vue 3 + Vite).
- Docker Desktop / Docker Engine amb Docker Compose v2 per a l'arrencada amb contenidors.
- Clau de YouTube Data API v3 (`YOUTUBE_API_KEY`).
- No hi ha base de dades: la persistència són els fitxers JSON de `data/`.

## Instal·lació

Amb Docker (desenvolupament):

```bash
cp .env.example .env
docker compose up
```

Amb Docker (producció):

```bash
docker compose -f docker-compose.prod.yml up -d --build
```

Sense Docker, per paquets:

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

Tests i lint:

```bash
cd backend
npm test
npm run lint
```

```bash
cd frontend
npm run test
npm run lint
```

## Configuració i ús

Les variables es documenten a `.env.example`; el `.env` real és a `.gitignore`:

- `YOUTUBE_API_KEY`: clau de YouTube Data API v3 (backend).
- `JWT_SECRET`: secret per signar els JWT (backend).
- `PORT`: port de l'API, per defecte `3000` (backend).
- `FRONTEND_URL`: origen permès per CORS (backend).
- `DATA_DIR`: carpeta dels JSON, per defecte `data/` a l'arrel (backend).
- `NODE_ENV`: `development`, `production` o `test` (backend).
- `VITE_API_URL`: URL base de l'API per al frontend (per defecte `http://localhost:3000/api` en desenvolupament).

Ús bàsic: entrar a la interfície (desenvolupament a `http://localhost:5173`), registrar el primer administrador des de la pantalla d'inici de sessió, crear un repte a *Crear repte* i llançar la cerca al detall del repte. El públic pot veure reptes, rànquings i empreses sense iniciar sessió.

## Estructura del projecte

- `backend/`: API Express 5 per capes (rutes → serveis → repositoris).
- `backend/src/index.js`: arrencada d'Express, CORS, rutes `/api` i gestió d'errors.
- `backend/src/config/`: lectura d'entorn, errors HTTP, validació i emmagatzematge JSON.
- `backend/src/modules/auth/`: registre inicial, login, JWT i middleware d'autenticació.
- `backend/src/modules/materials/`: llista de materials des de `data/materials.json`.
- `backend/src/modules/challenges/`: creació, llistat, detall, cerca i rànquing de reptes.
- `backend/src/modules/companies/`: consulta i detall d'empreses (canals de YouTube).
- `backend/src/modules/youtube/`: client de YouTube Data API v3, servei i repositori de vídeos.
- `backend/src/modules/dashboard/`: mètriques del dashboard d'administrador.
- `frontend/`: SPA Vue 3 amb Composition API, Pinia, Vue Router 4 i CSS propi.
- `frontend/src/views/`: vistes de login, reptes, crear repte, rànquing, detall, empreses i dashboard.
- `frontend/src/components/`: components reutilitzables (capçalera, targetes de repte i empresa).
- `frontend/src/stores/`: stores de Pinia (`auth`, `challenges`, `companies`).
- `frontend/src/services/api.js`: wrapper propi sobre `fetch` amb JWT i errors comuns.
- `frontend/src/router/index.js`: rutes públiques i rutes d'admin protegides.
- `frontend/public/login-cleanroom.png`: imatge usada a la pantalla de login i en aquest README.
- `data/`: persistència JSON (`users`, `materials`, `challenges`, `companies`, `videos`).
- `tests/`: tests de backend i frontend (`TXXX-*`) i E2E (`INT-*`), amb `tests/helpers/`.
- `docs/`: documentació del projecte, mòduls i plans.
- `docker-compose.yml`: entorn de desenvolupament (backend + frontend amb recàrrega).
- `docker-compose.prod.yml`: entorn de producció (backend + Nginx amb el frontend).
- `backend/Dockerfile`, `frontend/Dockerfile`, `frontend/nginx.conf`: imatges i proxy de `/api`.
- `.github/workflows/ci.yml`: CI de GitHub Actions (lint i tests de backend i frontend).
- `.env.example`: plantilla de variables d'entorn.

## Estat actual

- Pla 001 (prototip inicial): completat.
- Pla 002 (detalls guanyador i dashboard): completat.
- Pla 003 (millores UI): completat.
- No hi ha cap pla actiu (`docs/informacion_proyecto/memoria.md`).

## Problemes coneguts

- No hi ha errors oberts documentats a `docs/planes/`.
- [PENDENT] Altres problemes coneguts fora dels plans documentats.

## Pendent

- Cerca automàtica o periòdica a YouTube (fora de l'MVP).
- Desament del guanyador en passar la data límit com a procés programat (el rànquing ja ordena per visites i el guanyador es desa de manera peresosa).
- Edició i esborrat de reptes, múltiples administradors, paginació i rate limiting (fora de l'abast actual).
- Integració amb altres xarxes socials diferents de YouTube (fora de l'abast actual).

## Documentació addicional

- `docs/plan.md`: arquitectura base aprovada.
- `docs/informacion_proyecto/proyecto.md`: producte, abast i decisions.
- `docs/informacion_proyecto/arquitectura.md`: arbre de directoris, capes i API.
- `docs/informacion_proyecto/stack.md`: versions, comandes i variables d'entorn.
- `docs/informacion_proyecto/convenciones.md`: nomenclatura i idiomes.
- `docs/informacion_proyecto/memoria.md`: estat i historial de plans.
- `docs/informacion_proyecto/modulos/`: documentació de `auth`, `materials`, `challenges`, `companies`, `youtube`, `dashboard` i `frontend`.
- `docs/planes/`: plans de canvi i les seves specs.

## Llicència i autor

- Llicència: [PENDENT]
- Autor: [PENDENT]
