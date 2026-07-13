---
name: Google OAuth auth architecture
description: How authentication works after Clerk was removed — Passport + express-session + Google OAuth on the API server, session-based context on the frontend.
---

## Auth system: Passport + express-session + Google OAuth

Clerk was completely removed. Auth is now:

**Backend (`artifacts/api-server/src/lib/auth.ts`)**
- `setupAuth(app)` is called in `app.ts` BEFORE body parsers but AFTER cors
- Uses `passport-google-oauth20` + `express-session` + `connect-pg-simple` (session table: `user_sessions`, auto-created)
- Reads credentials from `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` env vars
- DB tables: `usersTable`, `userVisitsTable` (in `lib/db/src/schema/course.ts`)
- Storage methods in `artifacts/api-server/src/lib/storage.ts` (uses drizzle + `@workspace/db`)
- Key routes: `GET /api/auth/google` (login), `GET /auth/google/callback`, `POST /api/auth/logout`, `GET /api/auth/user`
- Production domains: `babyrestaurantanalytics.xyz`, `www.babyrestaurantanalytics.xyz`

**Frontend (`artifacts/qr-course/src/lib/auth.tsx`)**
- Session-based: fetches `/api/auth/user` with `credentials: "include"` to get current user
- `AuthProvider` wraps `QueryClientProvider` + `AuthContextProvider`
- `useAuth()` returns `{ user, isLoading, refetch }`
- `AppRouter` handles all routes; protected routes redirect to `/sign-in` if not authenticated
- `SignInPage` redirects to `/api/auth/google` (full page navigation, not SPA route)
- `SignOutButton` POSTs to `/api/auth/logout` then calls `refetch()`
- Landing page buttons use `<a href="/api/auth/google">` (not wouter Link)

**Why:**
The app is for the general public (anyone with a Google account), not Replit or Clerk users. Clerk was completely deleted and replaced.

**How to apply:**
- Never re-introduce Clerk imports anywhere
- All auth logic stays in `src/lib/auth.tsx` (frontend) and `src/lib/auth.ts` (backend)
- SESSION_SECRET env var should be set in production (code has a dev fallback)
- `pg` must be a direct dep of api-server (not just transitive via @workspace/db) because auth.ts creates its own pool for sessions
