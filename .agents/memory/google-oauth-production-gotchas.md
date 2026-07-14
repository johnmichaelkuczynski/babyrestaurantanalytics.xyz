---
name: Google OAuth production gotchas
description: Pitfalls specific to deploying Passport + Google OAuth in Replit autoscale (path-based routing, session table, callback URL, login loop).
---

## Rules

### 1. Callback URL must be under `/api/`
In Replit autoscale, path-based routing sends `/api/*` to Express and everything else to the static file server. The Google OAuth callback MUST be `/api/auth/google/callback` — if it's `/auth/google/callback`, Google redirects to the static server which hands it to React, which 404s.

**Why:** Artifact.toml `paths = ["/api"]` on api-server means only that prefix reaches Express in production.

**How to apply:** `CALLBACK_PATH = "/api/auth/google/callback"` in auth.ts. Register the same URI in Google Cloud Console for all domains (bare, www, replit.app, replit.app www).

### 2. `user_sessions` table must be created via inline SQL at startup
`connect-pg-simple`'s `createTableIfMissing: true` reads `table.sql` from its own package directory using `__dirname`. ESBuild bundles the code and breaks this relative path — the file is never found in `dist/`. The production database starts with no sessions table.

**Why:** ESBuild sets `__dirname` to the dist directory; `table.sql` from `node_modules/.pnpm/connect-pg-simple/` is not copied there.

**How to apply:** On pool creation, immediately fire off `pool.query("CREATE TABLE IF NOT EXISTS \"user_sessions\" (...)")` as a fire-and-forget (`.catch` logs only). Do NOT use `createTableIfMissing: true`. The table is idempotent.

### 3. Frontend dist must be rebuilt before republishing
The Replit deployment build command (`pnpm --filter @workspace/qr-course run build`) rebuilds `dist/public` as part of the deploy. BUT the dev-environment dist can be stale (built before new routes were added). Always run `BASE_PATH=/ pnpm --filter @workspace/qr-course run build` locally after adding new routes/pages, so the dist checked into the workspace matches the source. Verify with `grep -c "NewComponent" dist/public/assets/index-*.js`.

### 4. Post-OAuth redirect must go to `/dashboard`, not `/`
After `req.session.save()`, redirect to `/dashboard`. Redirecting to `/` lands on the Landing page, which (unless it has an auth guard) shows the sign-in button again — causing an apparent login loop even though the session was saved successfully.

**How to apply:** `res.redirect("/dashboard")` in the callback handler. Also add `useEffect(() => { if (!isLoading && user) navigate("/dashboard"); }, [user, isLoading])` to the Landing page component.

### 5. Session IS working even if the healthcheck /api returns 500 on cold start
The healthcheck fires immediately; the server needs ~500ms to bind. Those 500 errors on startup are noise. The real signal is the first `/api/auth/user` request — if it returns 200 or 304, the session store is healthy.
