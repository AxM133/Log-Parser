# устанавливаем node.js v18
FROM node:18-alpine

# Создаем папаку
WORKDIR /app

# Копируем файлы с зависимостями
COPY package*.json ./

# Устанавливаем библиотеки
RUN npm install

# Копируем весь остальной код
COPY . .

CMD ["node", "index.js"]