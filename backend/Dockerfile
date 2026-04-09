FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

# Remplacer npm ci par npm install
RUN npm install --omit=dev

COPY . .

EXPOSE 3000

CMD ["node", "src/index.js"]