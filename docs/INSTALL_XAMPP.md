# CloudNotes — XAMPP / Apache Installation Guide

Step-by-step guide to run CloudNotes on a local Windows machine with XAMPP (Apache + PHP 8.2 + MySQL 8).

## Prerequisites

- [XAMPP](https://www.apachefriends.org/) with **Apache**, **PHP ≥ 8.2** and **MySQL ≥ 8.0**
  - Required PHP extensions (enabled by default in XAMPP): `pdo_mysql`, `openssl`, `mbstring`, `fileinfo`, `json`
- [Composer](https://getcomposer.org/download/) (global install, available on `PATH`)
- [Node.js](https://nodejs.org/) ≥ 18 (LTS recommended) with `npm`

> **Windows PowerShell note:** if `npm` fails with a “cannot be loaded because running scripts is disabled” error, use `npm.cmd` instead (e.g. `npm.cmd install`).

---

## 1. Database setup

1. Start **Apache** and **MySQL** from the XAMPP Control Panel.
2. Open phpMyAdmin: `http://localhost/phpmyadmin`
3. Click **Import** and import `backend/database/schema.sql` — this creates the `cloudnotes` database and all tables.
4. (Optional but recommended) import `backend/database/seed.sql` for demo accounts:

   | Email                  | Password  | Role  |
   |------------------------|-----------|-------|
   | `admin@cloudnotes.test` | `password` | admin |
   | `demo@cloudnotes.test`  | `password` | user  |
   | `bob@cloudnotes.test`   | `password` | user  |

---

## 2. Backend (PHP API)

### Copy the project

Place the project inside `C:\xampp\htdocs\cloudnotes` so the API is reachable at:

```
http://localhost/cloudnotes/backend/public
```

### Install dependencies

```
cd C:\xampp\htdocs\cloudnotes\backend
composer install
```

### Configure environment

```
copy .env.example .env
```

Then edit `.env` (see `backend/.env.example` for all keys):

```
APP_ENV=development
APP_DEBUG=true
APP_URL=http://localhost/cloudnotes/backend/public

DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=cloudnotes
DB_USERNAME=root
DB_PASSWORD=

JWT_SECRET=change-me-to-a-long-random-secret-string
```

Generate a strong `JWT_SECRET`:

```
php -r "echo bin2hex(random_bytes(32));"
```

### Verify

Open `http://localhost/cloudnotes/backend/public/api/health` in a browser. You should see a JSON response like:

```json
{ "success": true, "data": { "status": "ok" } }
```

### How Apache routing works

- The document root for the API is `backend/public` (the **front controller** `index.php` lives here).
- `.htaccess` in `public/` enables `mod_rewrite` and does three jobs:
  1. Routes all requests to `index.php` (pretty URLs for `/api/*`).
  2. **Forwards the `Authorization` header** to PHP (`RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]`), which is required for JWT auth.
  3. **CORS**: allows browser origins `http://localhost:*` / `http://127.0.0.1:*` and short-circuits `OPTIONS` preflight requests with `204 No Content`.

If `mod_rewrite` is not enabled, open `httpd.conf` and uncomment:

```
LoadModule rewrite_module modules/mod_rewrite.so
```

> The API is **not** served from the XAMPP `htdocs` root — it is served from `backend/public`, so `.htaccess` files there control routing, not a vhost config. No Apache virtual host is required.

---

## 3. Frontend (React SPA)

### Install dependencies

```
cd C:\xampp\htdocs\cloudnotes\frontend
npm install
```

### Configure environment

```
copy .env.example .env
```

`frontend/.env`:

```
VITE_API_URL=http://localhost/cloudnotes/backend/public
VITE_APP_NAME=CloudNotes
```

`VITE_API_URL` is the base URL **without** `/api` — the client appends `/api`.

### Development server

```
npm run dev
```

Open `http://localhost:5173`.

### Production build

```
npm run build
npm run preview
```

The build output lands in `frontend/dist`. To deploy, serve `dist` from any static host and keep `VITE_API_URL` pointing at the API base URL (make sure CORS allows your origin).

---

## 4. Smoke test

1. Start Apache + MySQL.
2. Visit `http://localhost:5173` → register a new account (or log in with a seed account).
3. Create a note, a folder and a tag; try archive / pin / favorite.
4. Open the **Postman collection** `docs/CloudNotes.postman_collection.json`:
   - Set `baseUrl` if your backend URL differs.
   - Run **Auth → Login (demo)** to capture the token automatically (a test script stores `token` / `refreshToken` as collection variables).

---

## Troubleshooting

| Symptom | Fix |
|---------|-----|
| `composer` not recognized | Install Composer globally or use the full path to `composer.phar` |
| `npm` blocked by PowerShell | Use `npm.cmd` instead of `npm` |
| API returns 404 on `/api/health` | Enable `mod_rewrite`; confirm project is at `htdocs\cloudnotes\backend` |
| `401 Unauthorized` on authenticated calls | Confirm you are using the login response token; check the `.htaccess` Authorization forwarding line |
| CORS error in browser console | Confirm your dev server origin is `http://localhost:5173` (or `127.0.0.1:5173`) and matches the allowed origin regex in `public/.htaccess` |
| Port 3306 already in use | Change `DB_PORT` in `backend/.env` and in XAMPP MySQL config |
| `JWT_SECRET` missing/weak | Set a random 64-char hex value (see section 2) |
