FROM node:24.11-slim    

WORKDIR /app
COPY package*.json ./

RUN npm install
COPY . .

EXPOSE 80

ENTRYPOINT [ "node", "app.js" ]