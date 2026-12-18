#=====================
# ETAPA DE CONSTRUCCIÓN
#=====================
FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

# SE COPIA SOLO LO QUE NECESITA VITE: evita meter node_modules y dist del equipo en la imagen.
COPY index.html vite.config.js ./
COPY src ./src

# VITE INCORPORA ESTE VALOR EN EL JS GENERADO: hay que pasarlo en tiempo de build.
ARG VITE_API_URL=/api
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build

#=====================
# ETAPA DE SERVIDOR
#=====================
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
