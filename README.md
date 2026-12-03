# Habit Tracker

A full-stack habit tracking web application. The frontend is built with React, TypeScript, Vite, and Tailwind CSS, with a Node.js backend planned in `habit-tracker-back-end/`.

## Project Structure

```text
habit-tracker/
├── habit-tracker-front-end/   # React + TypeScript + Vite frontend
│   ├── public/                # Static assets (favicon)
│   └── src/
│       ├── components/        # UI components (Header, HabitForm, HabitList, HabitItem, LoginPage, SignUpPage, Button, Input, Footer)
│       ├── context/           # Auth and Habit React context providers and hooks
│       ├── hooks/             # Custom hooks (useLocalStorage)
│       ├── App.tsx            # Root application component
│       ├── main.tsx           # Entry point
│       └── index.css          # Global styles (Tailwind CSS)
└── habit-tracker-back-end/    # Planned Node.js backend (currently empty)
```

## Current Features (Frontend)

- **User Authentication (Client-Side):** Sign up, log in, and log out flows backed by `localStorage` with SHA-256 password hashing via the Web Crypto API (`AuthProvider`).
- **Per-User Habit Management:** Create and delete habits stored per user in `localStorage` (`HabitProvider`).
- **Weekly Habit Tracking:** Toggle daily habit completions across a Monday–Sunday week view, navigate to previous/next weeks, and prevent marking future dates.
- **Daily Progress & Streaks:** Displays how many habits are completed today in the header and calculates active consecutive-day streaks (`🔥`) for each habit.

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, `date-fns`, `tailwind-merge`
- **Linting & Build:** ESLint, TypeScript (`tsc -b`), React Compiler (`babel-plugin-react-compiler`)
- **Deployment:** GitHub Pages (`gh-pages`)
- **Backend (Planned):** Node.js

## Getting Started

Run commands from inside the `habit-tracker-front-end/` directory:

```bash
cd habit-tracker-front-end
npm install
npm run dev
```

### Available Scripts (`habit-tracker-front-end/`)

| Script | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the frontend |
| `npm run deploy` | Build and deploy `dist/` to GitHub Pages |
