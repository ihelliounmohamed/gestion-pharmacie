# Gestion Pharmacie

Application web de gestion de pharmacie : patients, médicaments, fournisseurs, ventes, livraisons, stock et statistiques.

## Structure du projet

```
gestion-pharmacie/
├── frontend/       # Application React (Create React App)
│   ├── src/
│   ├── public/
│   └── package.json
└── backend/        # API Laravel 13 + Sanctum + MySQL
```

## Prérequis

- Node.js 18+
- PHP 8.2+ avec `pdo_mysql`
- Composer
- MySQL en local

## Base de données

```bash
mysql -u root -e "CREATE DATABASE IF NOT EXISTS gestion_pharmacie CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
```

## Lancer le backend

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate:fresh --seed
php artisan serve --host=127.0.0.1 --port=8002
```

L'API répond sur `http://127.0.0.1:8002/api`. Les comptes de démonstration sont créés par `backend/database/seeders/DatabaseSeeder.php`.

## Lancer le frontend

```bash
cd frontend
npm install
PORT=3001 npm start
```

L'application s'ouvre sur `http://localhost:3001` (le port 3000 passe par `npm start` seul).

## Configuration

Le frontend lit l'URL de l'API dans `frontend/.env` :

```
REACT_APP_API_URL=http://localhost:8002/api
```

Le backend autorise les origines `http://localhost:3000` et `http://localhost:3001` (`backend/config/cors.php`).
