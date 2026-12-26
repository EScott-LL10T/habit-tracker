# Habit Tracker

A full-stack habit tracking web application with a React + TypeScript + Vite frontend and a Node.js + Express backend.

## Project Structure

```text
habit-tracker/
├── .gitignore                 # Shared Git ignore rules (node_modules, .env, dist, logs)
├── README.md
├── habit-tracker-front-end/   # React + TypeScript + Vite frontend
│   ├── public/                # Static assets (favicon.svg)
│   └── src/
│       ├── components/        # UI components (Header, HabitForm, HabitList, HabitItem, LoginPage, SignUpPage, Button, Input, Footer)
│       ├── context/           # Auth and Habit React context providers and hooks
│       ├── lib/               # API client helper (api.ts)
│       ├── App.tsx            # Root application component
│       ├── main.tsx           # Entry point
│       └── index.css          # Global styles (Tailwind CSS)
└── habit-tracker-back-end/    # Node.js + Express + PostgreSQL backend (ES modules)
    ├── .env.example           # Example environment variables (PORT, CLIENT_ORIGIN, Postgres, JWT_SECRET)
    ├── docker-compose.yml     # PostgreSQL 16 container (reads credentials from .env)
    ├── schema.sql             # Database schema (users, habits, habit_completions)
    ├── test/                  # API integration tests (node:test + supertest)
    └── src/
        ├── config.js          # Loads and validates .env variables
        ├── db.js              # pg connection pool + query / withTransaction helpers
        ├── app.js             # Express app (CORS, JSON + cookie parsing, routes, error handling)
        ├── server.js          # Entry point (starts server, checks DB, graceful shutdown)
        ├── routes/            # URL → controller mapping (health, auth, habits)
        ├── controllers/       # Request handlers (authController, habitsController)
        ├── middleware/        # requireAuth + 404 / error handler
        └── utils/             # password hashing (scrypt), JWT cookies, validation, HttpError
```

## Current Features

### Frontend
- **User Authentication:** Sign up, log in, log out, and session persistence via `/api/auth/*` (`AuthProvider`) using `httpOnly` JWT cookies.
- **Per-User Habit Management:** Create, delete, and persist habits per user via `/api/habits` (`HabitProvider`).
- **Weekly Habit Tracking:** Toggle daily habit completions across a Monday–Sunday week view (`PUT`/`DELETE /api/habits/:id/completions/:date`), navigate to previous/next weeks, and prevent marking future dates.
- **Daily Progress & Streaks:** Displays how many habits are completed today in the header and calculates active consecutive-day streaks (`🔥`) for each habit.
- **API Integration:** Vite proxies `/api` requests to `http://localhost:4000` in development, and `src/lib/api.ts` provides a typed `apiFetch` helper.

### Backend
- **Express 5 API Server:** Configured with `cors`, `cookie-parser`, `dotenv`, JSON body parsing, 404 handling, and centralized error handling.
- **PostgreSQL:** Connection pool via `pg`, configured from `DATABASE_URL`.
- **Authentication:** `scrypt` password hashing (`node:crypto`) and JWTs stored in `httpOnly` cookies (`requireAuth` middleware protects all `/api/habits` routes).
- **Health Check Endpoint:** `GET /api/health` reports API and database status.
- **API Routes (implemented and tested):**

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/signup` | Create an account |
| `POST` | `/api/auth/login` | Log in |
| `POST` | `/api/auth/logout` | Log out |
| `GET` | `/api/auth/me` | Get the logged-in user |
| `GET` | `/api/habits` | List the user's habits with completions |
| `POST` | `/api/habits` | Create a habit |
| `DELETE` | `/api/habits/:habitId` | Delete a habit |
| `PUT` | `/api/habits/:habitId/completions/:date` | Mark a habit done on a date |
| `DELETE` | `/api/habits/:habitId/completions/:date` | Un-mark a habit on a date |

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `date-fns`, `tailwind-merge`
- **Backend:** Node.js, Express 5, PostgreSQL 16 (Docker), `pg`, `jsonwebtoken`, `cookie-parser`, `cors`, `dotenv`, `nodemon`
- **Testing:** `node:test`, `supertest` (runs against an isolated `TEST_DATABASE_URL`)
- **Linting & Build:** ESLint, TypeScript (`tsc -b`), React Compiler (`babel-plugin-react-compiler`)
- **Deployment:** Neon (PostgreSQL), Render (backend API), Cloudflare Workers (static frontend)

## Getting Started

### 1. Start the Database

Requires Docker Desktop.

```bash
cd habit-tracker-back-end
docker compose up -d
```

### 2. Run the Backend

```bash
cd habit-tracker-back-end
cp .env.example .env   # then set DATABASE_URL to match docker-compose.yml
npm install
npm run dev
```

The backend runs on `http://localhost:4000` (set by `PORT` in `.env`). Check it at `http://localhost:4000/api/health`.

### 3. Run the Frontend

In a second terminal:

```bash
cd habit-tracker-front-end
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api/*` requests to the backend.

### Available Scripts

#### Backend (`habit-tracker-back-end/`)
| Script | Description |
| --- | --- |
| `npm run dev` / `npm run devStart` | Start the backend with `nodemon` auto-reload |
| `npm start` | Start the backend with `node` |
| `npm run db:init` | Apply `schema.sql` to `DATABASE_URL` (idempotent) |
| `npm test` | Run API integration tests against `TEST_DATABASE_URL` |

#### Frontend (`habit-tracker-front-end/`)
| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the frontend |
