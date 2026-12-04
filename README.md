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
│       ├── hooks/             # Custom hooks (useLocalStorage)
│       ├── lib/               # API client helper (api.ts)
│       ├── App.tsx            # Root application component
│       ├── main.tsx           # Entry point
│       └── index.css          # Global styles (Tailwind CSS)
└── habit-tracker-back-end/    # Node.js + Express backend
    ├── .env.example           # Example environment variables
    └── src/
        ├── routes/            # API route modules (index.js, health.js)
        ├── app.js             # Express app setup (CORS, JSON parsing, routes, error handling)
        └── server.js          # Server entry point (loads .env and starts listening)
```

## Current Features

### Frontend
- **User Authentication (Client-Side):** Sign up, log in, and log out flows currently backed by `localStorage` with SHA-256 password hashing via the Web Crypto API (`AuthProvider`).
- **Per-User Habit Management:** Create and delete habits stored per user in `localStorage` (`HabitProvider`).
- **Weekly Habit Tracking:** Toggle daily habit completions across a Monday–Sunday week view, navigate to previous/next weeks, and prevent marking future dates.
- **Daily Progress & Streaks:** Displays how many habits are completed today in the header and calculates active consecutive-day streaks (`🔥`) for each habit.
- **API Integration Ready:** Vite proxies `/api` requests to `http://localhost:3000` in development, and `src/lib/api.ts` provides a typed `apiFetch` helper.

### Backend
- **Express 5 API Server:** Configured with `cors`, `dotenv`, JSON body parsing, 404 handling, and centralized error handling.
- **Health Check Endpoint:** `GET /api/health` returns `{ status: "ok", timestamp }` to verify frontend–backend connectivity.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `date-fns`, `tailwind-merge`
- **Backend:** Node.js, Express 5, `cors`, `dotenv`, `nodemon`
- **Linting & Build:** ESLint, TypeScript (`tsc -b`), React Compiler (`babel-plugin-react-compiler`)
- **Deployment:** GitHub Pages (`gh-pages`)

## Getting Started

### 1. Run the Backend

```bash
cd habit-tracker-back-end
npm install
npm run dev
```

The backend runs on `http://localhost:3000` by default (configurable in `.env`). Test it at `http://localhost:3000/api/health`.

### 2. Run the Frontend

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

#### Frontend (`habit-tracker-front-end/`)
| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the frontend |
| `npm run deploy` | Build and deploy `dist/` to GitHub Pages |
