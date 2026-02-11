# RangeScore - Hunters Shooting Range Tournament Management System

## Overview
A frontend-only tournament management system for shooting ranges supporting Target Shooting and Clay Pigeon disciplines. Role-based access with Admin and User roles. Uses mock API service layer with localStorage persistence (designed to later connect to Laravel backend).

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite, Tailwind CSS, Shadcn UI, React Router v6
- **Data Layer**: Mock API services with in-memory data + localStorage for auth persistence
- **No Backend**: No Express.js, no PostgreSQL, no server-side auth (frontend only)

## Project Structure
```
client/src/
  pages/
    landing.tsx           - Public landing page
    login.tsx             - Login page with demo credentials
    gallery.tsx            - Tournament photo gallery (template, both roles)
    admin/
      dashboard.tsx       - Admin overview stats
      users.tsx           - User CRUD management
      tournaments.tsx     - Tournament CRUD management
      tournament-detail.tsx - Tournament detail with shooters/scores/leaderboard tabs
      participants.tsx    - Participant registration
      results.tsx         - Score entry with shot-by-shot input
    user/
      dashboard.tsx       - Personal stats and results
      tournaments.tsx     - Tournament browse/search
      tournament-details.tsx - Details + leaderboard + join
  api/
    mockData.ts           - Seed data (5 users, 4 tournaments, results)
    auth.ts               - Login/logout/getCurrentUser mock
    users.ts              - User CRUD mock
    tournaments.ts        - Tournament CRUD mock
    participants.ts       - Participant registration mock
    results.ts            - Score entry mock
    client.ts             - Axios client (prepared for future Laravel API)
  types.ts                - TypeScript interfaces (User, Tournament, etc.)
  components/
    admin-sidebar.tsx     - Admin navigation sidebar
    user-sidebar.tsx      - User navigation sidebar
    theme-toggle.tsx      - Dark/light mode toggle
  lib/
    auth.tsx              - Auth context provider (localStorage-based)
    theme-provider.tsx    - Theme context provider
```

## Key Features
- **Two disciplines**: Target Shooting (10 shots, 0-10 per shot) and Clay Pigeon (25 targets, hit/miss)
- **Leaderboard**: Ranked by total score. Ties broken by best single-series score, then by average.
- **Admin**: Full CRUD for users, tournaments, participants, results with validation
- **User**: Browse tournaments, join events, view personal stats and leaderboards
- **Mock API**: In-memory data with realistic seed data, simulated delays

## Demo Accounts
- Admin: `admin` / `admin123`
- User: `jdoe` / `user123`

## Auth System
- localStorage-based mock authentication
- Token format: `mock-jwt-token-{userId}-{timestamp}`
- AuthGuard checks React state + localStorage fallback for race condition safety
- Admin routes require admin role; user routes require authentication

## Routing (React Router v6)
- `/` - Landing page
- `/login` - Login page
- `/admin` - Admin dashboard (admin only)
- `/admin/users` - User management
- `/admin/tournaments` - Tournament management
- `/admin/participants` - Participant registration
- `/admin/results` - Score entry
- `/dashboard` - User dashboard
- `/tournaments` - Browse tournaments
- `/tournaments/:id` - Tournament details + leaderboard

## Architecture Note
The Express server (server/) still exists and serves the Vite dev frontend. The frontend is fully self-contained with mock data. When connecting to a Laravel backend later, replace the mock API calls in `client/src/api/` with real Axios HTTP calls using the pre-configured `client.ts`.
