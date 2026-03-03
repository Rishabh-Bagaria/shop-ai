# Setup and Operations

## Purpose
Provide practical run instructions, environment setup, and operational troubleshooting for reviewers.

## Current State
As-built setup based on monorepo scripts and Docker Compose workflow.

## Prerequisites
- Node.js 20+
- npm
- Docker Desktop (for containerized run)
- PostgreSQL access only if running backend outside Docker

## Local Development (Monorepo Root)
From `ai-cart-commander/`:

```bash
npm --prefix frontend i
npm --prefix backend i
npm run backend:migrate
npm run backend:seed
npm run backend:dev
```

In another terminal:

```bash
npm run frontend:dev
```

Default local URLs:
- Frontend: `http://localhost:8080`
- Backend health: `http://localhost:4000/health`

Evidence pointers:
- Root scripts: `package.json`
- Frontend scripts: `frontend/package.json`
- Backend scripts: `backend/package.json`

## Docker Setup
1. Copy docker env file:
```bash
cp .env.docker.example .env
```
2. Set key values (`JWT_SECRET`, optional `GEMINI_API_KEY`, ports if needed).
3. Start stack:
```bash
npm run docker:up:build
```

Useful commands:
```bash
npm run docker:ps
npm run docker:logs
npm run docker:migrate
npm run docker:seed
npm run docker:down
npm run docker:down:volumes
```

Evidence pointers:
- `docker-compose.yml`
- root `README.md`

## Environment Variable Matrix

| Variable | Required | Default | Scope | Notes |
|---|---|---|---|---|
| `DATABASE_URL` | Yes | none | backend | Required for DB connection. |
| `PORT` | No | `4000` | backend | Backend server port. |
| `CORS_ORIGIN` | No | `http://localhost:8080` | backend | Comma-separated allowed origins. |
| `JWT_SECRET` | Yes | none | backend | Must be strong random secret. |
| `JWT_EXPIRES_IN` | No | `7d` | backend | JWT and cookie max-age policy. |
| `AUTH_COOKIE_NAME` | No | `auth_token` | backend | Cookie key used by auth middleware. |
| `GEMINI_API_KEY` | Optional | empty | backend | Needed for LLM fallback in AI parser. |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | backend | Gemini model used by fallback parser. |
| `AI_DEBUG` | No | `false` | backend | Debug logging for AI payload tracing. |
| `NODE_ENV` | No | `development` | backend | Controls cookie secure flag + logging behavior. |
| `RUN_MIGRATIONS` | No | `true` | docker backend | Auto-run migration in container entrypoint. |
| `RUN_SEED` | No | `false` | docker backend | Auto-run seeder in container entrypoint. |
| `VITE_BACKEND_URL` | Yes (frontend) | `http://localhost:4000` | frontend | API base URL used by frontend client. |
| `VITE_AI_DEBUG` | No | `false` | frontend | Frontend AI payload debug logs. |

Example backend `.env`:
```env
DATABASE_URL=postgres://postgres:pass@localhost:5432/shopai
PORT=4000
CORS_ORIGIN=http://localhost:8080
JWT_SECRET=replace-with-a-long-random-secret
JWT_EXPIRES_IN=7d
AUTH_COOKIE_NAME=auth_token
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.0-flash
AI_DEBUG=false
NODE_ENV=development
```

Evidence pointers:
- `backend/src/config/env.js`
- `docker-compose.yml`
- `frontend/README.md`

## Migration and Seed Lifecycle
- Migration script creates/updates schema idempotently.
- Seed script resets core tables and inserts deterministic test data.
- Seed also creates known local test users.

Commands:
```bash
npm run backend:migrate
npm run backend:seed
```

Evidence pointers:
- `backend/scripts/migrate.js`
- `backend/scripts/seed.js`

## Operational Runbook

### Health Check
- Backend health endpoint:
```bash
curl -s http://localhost:4000/health
```
Expected:
```json
{"ok":true}
```

### Common Failure: DB Not Ready
Symptoms:
- Backend startup exits with DB authentication/connect errors.

Actions:
1. Verify DB container is healthy: `npm run docker:ps`
2. Re-run migration: `npm run docker:migrate`
3. Confirm `DATABASE_URL` matches runtime context (host vs container network).

### Common Failure: CORS Mismatch
Symptoms:
- Browser rejects API requests with CORS errors.

Actions:
1. Check frontend origin URL.
2. Ensure `CORS_ORIGIN` includes exact frontend origin.
3. Restart backend after env changes.

### Common Failure: Missing AI Key
Symptoms:
- AI fallback parser unavailable; only deterministic intent handling works.

Actions:
1. Set `GEMINI_API_KEY` in backend environment.
2. Restart backend service.
3. Keep feature expectations aligned: deterministic parser still supports core commands.

## Security Handling Note
- Secrets are not committed to repository.
- Sensitive values (`JWT_SECRET`, `GEMINI_API_KEY`) are shared separately on request through a secure channel.
- For reviewer handoff, provide keys only if execution of LLM fallback is required.

## Known Gaps
- No automated environment validation script for required env vars before startup.
- No one-command smoke-test script currently bundled in root scripts.
- Operational guidance is documentation-based; no formal incident runbook tooling yet.
