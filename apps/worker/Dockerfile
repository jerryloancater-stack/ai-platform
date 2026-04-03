FROM node:20-alpine AS base
WORKDIR /app

RUN apk add --no-cache python3 make g++ vips-dev

COPY package.json ./
RUN npm install

COPY . .

CMD ["npm", "start"]
