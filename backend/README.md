# Gestion Pharmacie — Laravel API

Back-end API for the `gestion-pharmacie-front` React app (Laravel 13 + Sanctum + MySQL).

## Requirements

- PHP 8.2+ with `pdo_mysql`
- Composer
- MySQL running locally

## Setup

```bash
cd backend
composer install
cp .env.example .env   # or edit .env directly
php artisan key:generate
```

Configure `.env` (already set up for local MySQL):

```
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=gestion_pharmacie
DB_USERNAME=root
DB_PASSWORD=

FRONTEND_URL=http://localhost:3001
```

Create the database and run migrations + seed:

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS gestion_pharmacie CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
php artisan migrate:fresh --seed
```

## Run

```bash
php artisan serve --host=127.0.0.1 --port=8002
```

API base URL: `http://localhost:8002/api`

## Seeded accounts

| Role | Email | Password |
| --- | --- | --- |
| Pharmacien | pharmacien@pharma.ma | 123456 |
| Assistant (active) | sara@pharma.ma | 123456 |
| Assistant (active) | youssef@pharma.ma | 123456 |
| Assistant (disabled) | hajar@pharma.ma | 123456 |

## API endpoints

Public:
- `POST /api/register` — create a pharmacien account, returns `{ user, token }`
- `POST /api/login` — returns `{ user, token }`

Authenticated (`Authorization: Bearer <token>`):
- `POST /api/logout`
- `GET /api/me`

Pharmacien only:
- `GET /api/assistants`
- `POST /api/assistants`
- `PUT /api/assistants/{id}` (password optional)
- `PATCH /api/assistants/{id}/active` body: `{ "is_active": true|false }`

## Front-end

In `gestion-pharmacie-front`, set the API URL (already done in `.env`):

```
REACT_APP_API_URL=http://localhost:8002/api
```

Then `npm start`. The front-end stores the returned token in `localStorage` (`pharmacie_auth`) and sends it as a Bearer token.
