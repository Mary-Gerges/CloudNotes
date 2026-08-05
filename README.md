# CloudNotes

A modern cloud-based note management platform inspired by Notion and Google Keep. Clean, minimal, premium UI with a production-ready REST API.

![Stack](https://img.shields.io/badge/React-18-blue) ![Stack](https://img.shields.io/badge/PHP-8.2-purple) ![Stack](https://img.shields.io/badge/MySQL-8-green) ![Stack](https://img.shields.io/badge/Tailwind-3-cyan) ![Stack](https://img.shields.io/badge/JWT-Auth-orange)

---

## ✨ Features

### Notes
- Create, update, delete, archive, restore, duplicate, pin and favorite notes
- Rich-text editing (React Quill) with plain-text fallback for search
- Note colors, priority levels (low / medium / high) and multiple tags
- Organize notes into nested folders
- Upload and embed images inside notes
- Move notes between folders

### Search & Organization
- Global search across title, content, folder, tag, priority and date
- Filter by status (all / active / archived), favorite, pinned, priority and color
- Sort by updated, created, title, priority

### Sharing
- Share notes with other users with View-Only or Edit permissions
- Toggle permission, revoke access, view shared-with-me notes
- Notifications when a note is shared, updated, or restored

### Dashboard
- Total / archived / favorite / pinned / shared / folder stats
- Storage usage meter
- Recent activity feed
- Charts: notes by priority, notes by folder
- Weekly activity (notes created per day)

### Admin Panel
- Admin dashboard with platform stats
- User management (search, activate/deactivate, delete)
- Storage statistics across users
- System logs / recent activity audit

### UX / UI
- Light & dark mode with persistent preference
- Soft shadows, rounded cards, light glassmorphism
- Framer Motion animations, loading skeletons, toast notifications
- Modern empty states, custom scrollbars, fully responsive
- JWT auth, forgot/reset password, profile management, change password

---

## 🧱 Tech Stack

| Layer      | Technology |
|------------|------------|
| Frontend   | React 18, JavaScript, React Router 6, Axios, Tailwind CSS, React Quill, Framer Motion, React Icons, Recharts |
| Backend    | PHP 8.2 native, MVC, OOP, PDO, MySQL, REST API, JWT, Composer / PSR-4 |
| Server     | Apache (XAMPP compatible) |
| Database   | MySQL 8.x |

---

## 📁 Project Structure

```
cloudnotes/
├── backend/                  # PHP REST API
│   ├── app/
│   │   ├── Controllers/      # HTTP controllers
│   │   ├── Models/           # Domain models
│   │   ├── Repositories/     # Data access (PDO)
│   │   ├── Services/         # Business logic
│   │   ├── Core/             # Router, Request, Response, Database, JWT
│   │   ├── Middleware/       # Auth, admin, CORS, rate limiting
│   │   ├── Helpers/          # Response helpers, sanitizers
│   │   └── Validators/       # Request validators
│   ├── config/               # App + database configuration
│   ├── database/             # schema.sql, seed.sql
│   ├── routes/               # API route definitions
│   ├── storage/              # logs/, uploads/, rate_limits/
│   ├── public/               # Front controller (document root)
│   ├── vendor/               # Composer (PSR-4 autoload)
│   └── composer.json
├── frontend/                 # React SPA
│   ├── src/
│   │   ├── api/              # Axios client + endpoint modules
│   │   ├── components/       # ui/, layout/, notes/, folders/, ...
│   │   ├── context/          # Auth, Theme, Toast, Notifications
│   │   ├── hooks/            # Custom hooks
│   │   ├── pages/            # Route pages (incl. admin/)
│   │   ├── utils/            # Constants, helpers, storage
│   │   ├── App.jsx
│   │   └── index.jsx
│   └── package.json
├── docs/
│   ├── CloudNotes.postman_collection.json
│   └── INSTALL_XAMPP.md
└── README.md
```

---

## 🚀 Installation (XAMPP / Apache)

### Prerequisites
- PHP >= 8.2 (with `pdo_mysql`, `openssl`, `mbstring`, `fileinfo`)
- MySQL >= 8.0
- Composer
- Node.js >= 18

### 1. Database
1. Start Apache + MySQL in XAMPP.
2. Open phpMyAdmin → Import `backend/database/schema.sql`.
3. (Optional) Import `backend/database/seed.sql` for a demo user:
   - `admin@cloudnotes.test` / `password`
   - `demo@cloudnotes.test` / `password`

### 2. Backend
```bash
cd backend
composer install
```
- Configure `backend/config/config.php` and `backend/config/database.php`.
- Point Apache's document root (or a virtual host) to `backend/public`.
- Or drop the project into `htdocs/cloudnotes` and visit `http://localhost/cloudnotes/backend/public`.

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
- Create `frontend/.env`:
  ```
  VITE_API_URL=http://localhost/cloudnotes/backend/public
  ```
- Visit `http://localhost:5173`.

### Apache note
The API lives behind `public/index.php` (front controller). An `.htaccess` with `RewriteEngine On` is included — enable `mod_rewrite` in `httpd.conf` if needed.

See [docs/INSTALL_XAMPP.md](docs/INSTALL_XAMPP.md) for a step-by-step guide.

---

## 🔌 API Overview

Base URL: `http://localhost/cloudnotes/backend/public/api`

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST   | `/auth/register` | Register | – |
| POST   | `/auth/login` | Login → JWT | – |
| POST   | `/auth/logout` | Logout | ✓ |
| POST   | `/auth/refresh` | Refresh token | ✓ |
| POST   | `/auth/forgot-password` | Request reset | – |
| POST   | `/auth/reset-password` | Reset password | – |
| GET    | `/auth/me` | Current user | ✓ |
| PUT    | `/users/profile` | Update profile | ✓ |
| PUT    | `/users/password` | Change password | ✓ |
| PUT    | `/users/avatar` | Upload avatar | ✓ |
| GET    | `/notes` | List (search/filter/sort/paginate) | ✓ |
| POST   | `/notes` | Create note | ✓ |
| GET    | `/notes/:id` | Show note | ✓ |
| PUT    | `/notes/:id` | Update note | ✓ |
| DELETE | `/notes/:id` | Delete note | ✓ |
| POST   | `/notes/:id/archive` · `/restore` | Archive / restore | ✓ |
| POST   | `/notes/:id/pin` | Toggle pin | ✓ |
| POST   | `/notes/:id/favorite` | Toggle favorite | ✓ |
| POST   | `/notes/:id/duplicate` | Duplicate | ✓ |
| POST   | `/notes/:id/move` | Move to folder | ✓ |
| POST   | `/notes/:id/upload-image` | Upload image | ✓ |
| GET    | `/folders` | List folders (nested) | ✓ |
| POST   | `/folders` | Create folder | ✓ |
| PUT    | `/folders/:id` | Rename / move / color | ✓ |
| DELETE | `/folders/:id` | Delete folder | ✓ |
| GET    | `/tags` | List tags | ✓ |
| POST   | `/tags` | Create tag | ✓ |
| PUT    | `/tags/:id` | Update tag | ✓ |
| DELETE | `/tags/:id` | Delete tag | ✓ |
| GET    | `/shares` | Shared with me | ✓ |
| POST   | `/notes/:id/share` | Share note | ✓ |
| PUT    | `/shares/:id` | Update permission | ✓ |
| DELETE | `/shares/:id` | Revoke share | ✓ |
| GET    | `/notifications` | My notifications | ✓ |
| PUT    | `/notifications/:id/read` | Mark read | ✓ |
| PUT    | `/notifications/read-all` | Mark all read | ✓ |
| GET    | `/dashboard` | Dashboard stats & charts | ✓ |
| GET    | `/admin/stats` | Platform stats | admin |
| GET    | `/admin/users` | List users | admin |
| PUT    | `/admin/users/:id` | Update user | admin |
| DELETE | `/admin/users/:id` | Delete user | admin |
| GET    | `/admin/storage` | Storage statistics | admin |
| GET    | `/admin/logs` | System logs | admin |

Full collection: `docs/CloudNotes.postman_collection.json`.

---

## 🔐 Security

- PDO prepared statements everywhere (SQL injection safe)
- Server-side validation + input sanitization on every request
- Passwords hashed with `password_hash()` (bcrypt)
- JWT (HS256) access tokens with refresh flow and revocation on logout
- Middleware-based role authorization (admin-only routes)
- IP-based rate limiting on auth endpoints
- CORS middleware with configurable allowed origins
- Uniform JSON error responses; request logging to `storage/logs`

---

## 🧠 Architecture Notes

- **MVC**: Controllers receive `Request`, delegate to `Services`, return `JsonResponse`.
- **Repository Pattern**: All SQL lives in repositories; models are plain domain objects.
- **Service Layer**: Business rules are encapsulated and testable.
- **PSR-4**: `App\` namespace → `backend/app/` (see `composer.json`).
- **PSR-12**: PSR-12 coding standard applied throughout.

---

## 📜 License

MIT — free to use for learning, portfolios and production.
