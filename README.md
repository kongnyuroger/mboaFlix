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

- Build each app independently: `npm run build -w apps/api` and `npm run build -w apps/web`, then `npm run start:prod -w apps/api` / `npm run start -w apps/web`.
- The API expects `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CLOUDFLARE_R2_*`, `FRONTEND_URL`, and `REDIS_URL` to be set — startup fails fast with a validation error if any required variable is missing (see `apps/api/src/config/validation.schema.ts`).
- `GET /health` reports Postgres and Redis connectivity (`{"status":"ok"}` / 200, or 503 if either is down) — wire this up as your load balancer/orchestrator's readiness and liveness probe.
- All routes are rate-limited (120 req/min per IP by default); `/auth/login` and `/auth/register` are limited further to 10 req/min to slow brute-force attempts.
- The video transcoding worker runs in-process with the API via Bull/Redis — make sure the deployed API container has `ffmpeg` installed and enough CPU/memory headroom for concurrent transcodes, or split it into a separate worker process sharing the same Redis instance if load grows.
- Uploads are proxied through the API (`POST /content/:id/upload`), not uploaded directly to R2 from the browser — this avoids needing R2 CORS configuration, at the cost of routing upload bandwidth through the API server.
