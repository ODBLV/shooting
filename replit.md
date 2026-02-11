# RangeScore - Hunters Shooting Range Tournament Management System

## Overview
A full-stack tournament management system for shooting ranges supporting Target Shooting and Clay Pigeon disciplines. Role-based access with Admin and User roles.

## Tech Stack
- **Frontend**: React + TypeScript + Vite, Tailwind CSS, Shadcn UI, Wouter router, TanStack Query
- **Backend**: Express.js with session-based auth (connect-pg-simple)
- **Database**: PostgreSQL with Drizzle ORM
- **Auth**: Session-based with scrypt password hashing

## Project Structure
```
client/src/
  pages/
    landing.tsx         - Public landing page
    login.tsx           - Login page with demo credentials
    admin/
      dashboard.tsx     - Admin overview stats
      users.tsx         - User CRUD management
      tournaments.tsx   - Tournament CRUD management
      participants.tsx  - Participant registration
      results.tsx       - Score entry with shot-by-shot input
    user/
      dashboard.tsx     - Personal stats and results
      tournaments.tsx   - Tournament browse/search
      tournament-details.tsx - Details + leaderboard + join
  components/
    admin-sidebar.tsx   - Admin navigation sidebar
    user-sidebar.tsx    - User navigation sidebar
    theme-toggle.tsx    - Dark/light mode toggle
  lib/
    auth.tsx            - Auth context provider
    theme-provider.tsx  - Theme context provider
server/
  routes.ts             - All API endpoints
  storage.ts            - Database storage layer (Drizzle)
  seed.ts               - Seed data (5 users, 4 tournaments, results)
shared/
  schema.ts             - Drizzle schemas and Zod types
```

## Key Features
- **Two disciplines**: Target Shooting (10 shots, 0-10 per shot) and Clay Pigeon (25 targets, hit/miss)
- **Leaderboard**: Ranked by total score. Ties broken by best single-series score, then by average.
- **Admin**: Full CRUD for users, tournaments, participants, results with validation
- **User**: Browse tournaments, join events, view personal stats and leaderboards

## Demo Accounts
- Admin: `admin` / `admin123`
- User: `jdoe` / `user123`

## API Endpoints
All routes prefixed with `/api/`:
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Current user
- `POST /api/auth/logout` - Logout
- `GET/POST /api/users` - User management (admin)
- `PATCH/DELETE /api/users/:id` - User edit/delete (admin)
- `GET/POST /api/tournaments` - Tournament management
- `GET /api/tournaments/:id` - Single tournament
- `PATCH/DELETE /api/tournaments/:id` - Edit/delete (admin)
- `GET/POST /api/participants` - Participant management
- `DELETE /api/participants/:id` - Remove (admin)
- `GET/POST /api/results` - Results management
- `PATCH /api/results/:id` - Edit result (admin)
