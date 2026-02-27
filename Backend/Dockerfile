FROM node:20-alpine

WORKDIR /app

COPY Backend/package*.json ./

RUN npm ci

COPY Backend ./Backend

COPY Frontend ./Frontend

WORKDIR /app/Backend

EXPOSE 5000

CMD ["node", "server.js"]