FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .
COPY knexfile.prod.js ./

RUN npm run build

EXPOSE 5000

CMD ["npm", "start"]
