FROM node:18-bullseye

# install system packages required for pdf2pic
RUN apt-get update && apt-get install -y \
    ghostscript \
    graphicsmagick \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /usr/src/app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["node", "dist/main.js"]


