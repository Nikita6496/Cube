# Антикафе «КУБ»

Веб-сайт антикафе с клиентской частью на Vue 3 + Vite и серверной частью на Node.js, Express и MySQL.

## Структура проекта

- `frontend/` — Vue-приложение.
- `app.js` — Express API.
- `db.js` — подключение к MySQL.
- `SQL/cube_db.sql` — схема базы данных.
- `frontend/public/images/` — изображения, используемые сайтом.

## Требования

- Node.js 18 или новее.
- MySQL 8 или совместимый сервер.

## Первоначальная настройка

### 1. Клонирование

```bash
git clone https://github.com/Nikita6496/Cube.git
cd Cube
```

### 2. Установка зависимостей backend

```bash
npm install
```

### 3. Настройка переменных окружения

Скопируйте `.env.example` в `.env` и заполните параметры подключения к MySQL.

Обязательно задайте собственное длинное случайное значение `JWT_SECRET`. Его можно сгенерировать командой:

```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Скопируйте результат в `.env` как значение `JWT_SECRET`. Не публикуйте `.env` и не отправляйте его в Git.

### 4. Создание базы данных

Выполните SQL-файл `SQL/cube_db.sql` в MySQL. Затем заполните таблицы начальными данными и создайте первого пользователя с ролью `admin` и хешированным паролем.

### 5. Установка зависимостей frontend

```bash
cd frontend
npm install
```

Для локальной разработки файл `frontend/.env.local` может содержать:

```env
VITE_API_BASE_URL=
```

Пустое значение использует Vite proxy из `vite.config.js`, который направляет API-запросы на `http://localhost:3000`.

## Запуск в режиме разработки

Откройте два терминала.

Терминал 1 — из корня проекта:

```bash
npm start
```

Терминал 2 — из папки `frontend`:

```bash
npm run dev
```

Откройте адрес, который выведет Vite (обычно `http://localhost:5173`).

Backend предоставляет API на `http://localhost:3000`. Корневой URL backend не является страницей сайта.

## Production-сборка frontend

Из папки `frontend`:

```bash
npm run build
```

Готовые статические файлы появятся в `frontend/dist`. Для production необходимо отдельно развернуть Express API и настроить `VITE_API_BASE_URL` на публичный адрес API перед сборкой.

## Важно

- `.env`, `frontend/.env.local`, `node_modules/` и `frontend/dist/` не следует добавлять в Git.
- Не используйте секреты из локального `.env` на публичных площадках.
- Для production задайте уникальный `JWT_SECRET` и безопасные параметры MySQL.
