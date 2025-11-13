# Friendly Spillover - Full-stack demo

This is a runnable demo of *Friendly Spillover* — a neighborhood project collaboration app.
It is a functional prototype with authentication, project creation, map+list view, join requests, and messaging.

**Tech**
- Backend: Node + Express + SQLite (for portability)
- Frontend: React (Vite) + Leaflet
- Auth: JWT
- DB: SQLite (file-based) with seeded sample data

## Quick start (two terminals)

### 1) Backend
```bash
cd backend
npm install
npm run init-db   # creates sqlite db and seeds sample data
npm run dev
```
Server listens on http://localhost:4000

### 2) Frontend
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173)

## Notes
- This is a local dev demo. It uses SQLite for simplicity and stores a DB file in `backend/data/db.sqlite`.
- Payments & contractors notifications are **not** implemented — placeholders exist for extensions.
- If you want a Dockerized Postgres+PostGIS production setup later, I can provide that.

Enjoy — unzip and run!
