# Gym Class Booker

A compact web app for boutique gyms to publish class schedules, manage memberships, and accept bookings.

Tagline: Book classes, manage memberships, and find trainers — simple scheduling for small gyms.

Getting started (local)

- Install dependencies at repo root (workspaces):

  npm install

- Start dev servers (runs both server and client concurrently):

  npm run dev

The client dev server runs on http://localhost:5173 and the backend on http://localhost:3000 by default.

Build and run (production locally)

- Build client: npm run build
- Start production server (NODE_ENV=production): npm start

API (selected endpoints)

- GET /api/health -> { status: 'ok' }
- GET /api/plans -> List public membership plans
- GET /api/trainers -> List trainers
- GET /api/sessions -> List upcoming sessions (query: from,to,class_type_id,trainer_id)
- GET /api/sessions/:id -> Session detail + booking summary

Environment variables (see .env.example)

- PORT=3000
- DATABASE_FILE=./data/db.sqlite
- JWT_SECRET=your_jwt_secret_here
- NODE_ENV=development
- SMTP_URL=
- STRIPE_API_KEY=

Deployment

- A Dockerfile is included. Railway deployment is configured via railway.json to use the Dockerfile.

Notes

- The backend uses SQLite (better-sqlite3) and initializes schema + seed on first run at the configured DATABASE_FILE.
- In production the Express server serves the built client from client/dist and falls back to index.html for SPA routes.
