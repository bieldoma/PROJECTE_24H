FROM node:24-alpine

WORKDIR /app

# SOLO DEPENDENCIAS DE PRODUCCIÓN: las herramientas de test no viajan en la imagen.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# NO SE COPIAN data/ NI .env: los datos se montan como volumen y los secretos entran por entorno.
COPY src ./src

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "src/index.js"]
