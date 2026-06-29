# mboaFlix

mboaFlix — A platform to discover Cameroon through video and documentation.

## Stack

- `apps/api` — NestJS REST API (Postgres via Prisma, Redis-backed Bull queue for video transcoding, Cloudflare R2 for storage)
- `apps/web` — Next.js App Router frontend (Tailwind, custom EN/FR i18n)
- `packages/types` — Shared TypeScript types between the two apps

This is an npm workspaces monorepo.

## Prerequisites

- Node.js 20+ and npm
- `ffmpeg` available on `PATH` (required by the API's video transcoding worker — not bundled, install via your OS package manager or base image)
- Postgres and Redis (see below for local Docker setup)
- A Cloudflare R2 bucket (or S3-compatible equivalent) for video/document storage

## Local setup

1. Install dependencies from the repo root:
   ```
   npm install
   ```
2. Start Postgres and Redis:
   ```
   docker compose up -d
   ```
3. Configure environment variables:
   ```
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.local.example apps/web/.env.local
   ```
   Fill in `JWT_SECRET`, `JWT_REFRESH_SECRET`, and the `CLOUDFLARE_R2_*` values in `apps/api/.env`. The Postgres/Redis URLs already match the `docker-compose.yml` defaults.
4. Run migrations and seed sample data:
   ```
   npm run db:migrate -w apps/api
   npm run db:seed -w apps/api
   ```
5. Start both apps in separate terminals:
   ```
   npm run start:dev -w apps/api
   npm run dev -w apps/web
   ```
   API runs on `http://localhost:4000`, web on `http://localhost:3000`.

## Production deployment

General notes that apply regardless of where you host this:

- The API expects `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLOUDFLARE_R2_*`, `FRONTEND_URL`, and `REDIS_URL` to be set — startup fails fast with a validation error if any required variable is missing (see `apps/api/src/config/validation.schema.ts`). `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` are optional — leave them unset to disable Google sign-in entirely (`/auth/google` just won't be wired up).
- `GET /health` reports Postgres and Redis connectivity (`{"status":"ok"}` / 200, or 503 if either is down) — wire this up as your platform's health check / readiness probe.
- All routes are rate-limited (120 req/min per IP by default); `/auth/login` and `/auth/register` are limited further to 10 req/min to slow brute-force attempts.
- The video transcoding worker runs **in-process** with the API via Bull/Redis, and needs `ffmpeg` on `PATH` — this means the API can't be deployed as a serverless function. It needs a host that runs a persistent container (`apps/api/Dockerfile` handles installing `ffmpeg` and building the app).
- Uploads are proxied through the API (`POST /content/:id/upload`), not uploaded directly to R2 from the browser — this avoids needing R2 CORS configuration, at the cost of routing upload bandwidth through the API server.

### Deploying the API + Redis to Render, Postgres on Neon

`render.yaml` provisions the API (as a Docker web service) and a managed Redis instance. Postgres comes from [Neon](https://neon.tech) instead of Render's own database — `DATABASE_URL` is left as `sync: false` in the blueprint specifically so you plug in Neon's connection string instead.

**Getting the right connection string from Neon**: Neon's dashboard offers two variants — a *pooled* connection (via PgBouncer, for serverless/edge functions with many short-lived connections) and a *direct* connection. This app runs as a single persistent container with its own internal connection pool (`@prisma/adapter-pg`), so **use the direct (non-pooled) connection string** — it sidesteps known issues where PgBouncer's transaction-pooling mode breaks `prisma migrate deploy` (prepared statements / advisory locks). On Neon's "Connect to your database" panel, toggle **"Pooled connection" off** before copying the string. It should already include `?sslmode=require` — keep that, Neon requires SSL.

1. Push this repo to GitHub (already done) and make sure `render.yaml` and `apps/api/Dockerfile` are committed.
2. In the Render dashboard: **New > Blueprint**, connect the `mboaFlix` repo. Render reads `render.yaml` and proposes creating:
   - `mboaflix-api` — a Docker web service built from `apps/api/Dockerfile`
   - `mboaflix-redis` — a managed Redis instance
   Click **Apply** to create both.
3. Once `mboaflix-api` exists, open its **Environment** tab and fill in the variables marked `sync: false` in `render.yaml`:
   - `DATABASE_URL` — Neon's **direct** connection string (see above).
   - `CLOUDFLARE_R2_ACCOUNT_ID`, `CLOUDFLARE_R2_ACCESS_KEY_ID`, `CLOUDFLARE_R2_SECRET_ACCESS_KEY`, `CLOUDFLARE_R2_BUCKET_NAME`, `CLOUDFLARE_R2_PUBLIC_URL` — same R2 bucket/credentials you use in dev, or a separate production bucket.
   - `API_URL` — the `https://mboaflix-api-XXXX.onrender.com` URL Render assigns this service (visible at the top of its dashboard page).
   - `FRONTEND_URL` — leave a placeholder (e.g. `http://localhost:3000`) for now; you'll update it once Vercel gives you a real URL (step 4 below), since the two deploys are circular.
   - `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` — only if you want Google sign-in; see the OAuth section below.
   `JWT_SECRET` / `JWT_REFRESH_SECRET` are auto-generated by the blueprint (`generateValue: true`) — you don't need to set those.
4. Save the environment variables, which triggers Render's first real deploy. The Dockerfile's `CMD` runs `npx prisma migrate deploy` against `DATABASE_URL` before starting the app, so Neon gets the schema applied automatically — no manual migration step needed. Watch the deploy logs for the "All migrations have been successfully applied" line.
5. Once live, `curl https://mboaflix-api-XXXX.onrender.com/health` should return `{"status":"ok",...}`.

**Caveats with free plans**: `render.yaml` uses Render's `free` plan for the web service so you can deploy without adding a payment method. The trade-off: free web services spin down after 15 minutes of inactivity, which delays any queued video transcoding job until the next incoming request wakes the container back up (the request itself will also be slow the first time, while the container cold-starts). Upgrade to `starter` (~$7/mo, edit `plan:` in `render.yaml` or change it in the Render dashboard) once you want the service always-on. Neon's free tier auto-suspends its compute after 5 minutes of inactivity too (a ~1-2s cold-start delay on the next query, not data loss). Render's free Redis plan is time-limited similarly.

### Deploying the web frontend to Vercel

1. In Vercel: **Add New > Project**, import the same GitHub repo.
2. Set **Root Directory** to `apps/web` (Vercel still runs `npm install` from the monorepo root automatically so the `@mboaflix/types` workspace package resolves correctly).
3. Add an environment variable: `NEXT_PUBLIC_API_URL` = the Render API URL from above (`https://mboaflix-api-XXXX.onrender.com`).
4. Deploy. Vercel gives you a URL like `https://mboaflix.vercel.app` (or attach a custom domain).
5. Go back to Render → `mboaflix-api` → Environment → set `FRONTEND_URL` to that Vercel URL, and save (this triggers a redeploy). This is required for CORS — `main.ts` only allows requests from `FRONTEND_URL`.

### Google OAuth (optional)

If you want the "Continue with Google" button to work in production:

1. In the Google Cloud Console, edit your OAuth client's **Authorized redirect URIs** and add `https://mboaflix-api-XXXX.onrender.com/auth/google/callback`.
2. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` on the Render service to that OAuth client's credentials.
3. Redeploy. If you skip this entirely, the rest of the app (email/password auth, everything else) works unaffected.

### Creating your first admin user

There's no self-service "become admin" flow by design. After registering a normal account on the deployed site:

1. In the Neon console, open your project → **SQL Editor** (or copy the `psql` connection string from **Connect** and run it locally).
2. Run:
   ```sql
   UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
   ```
3. Log out and back in on the deployed site — the navbar should now show the **"Admin dashboard"** button.
