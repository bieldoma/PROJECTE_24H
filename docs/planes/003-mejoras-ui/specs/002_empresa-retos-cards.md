# Spec 002 — Retos de empresa como tarjetas clicables

## Objetivo

En la vista de detalle de empresa (`/companies/:companyId`), mostrar los retos en los que participa como tarjetas (cards) y permitir abrir el listado de vídeos del reto al hacer clic.

## Requisitos

- Sustituir la tabla actual de retos por tarjetas (una por reto).
- Cada tarjeta muestra los mismos datos del reto ya disponibles en la vista (hashtag, material, fechas/totales y badge «Guanyador» si aplica).
- Cada tarjeta es un enlace/clicable a `/challenges/:challengeId/videos`.
- Se mantiene el estado vacío y los textos en catalán.
- Estilos en `frontend/src/assets/company-detail.css`.
- No romper el resto de la vista ni el enlace de vuelta.

## Criterios de aceptación

- Test de frontend: con retos, se renderizan tarjetas y cada una enlaza a `/challenges/:id/videos`.
- Test de frontend: sin retos se mantiene el estado vacío.
