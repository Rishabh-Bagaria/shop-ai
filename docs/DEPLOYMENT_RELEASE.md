# Deployment and Release

## Purpose
Define deployable architecture options, release controls, rollback strategy, and production hardening guidance.

## Current State
Current baseline deployment is Docker Compose with three services: frontend (Nginx static), backend (Express), and PostgreSQL.

## Deployment Architecture Options

### Option 1: Single-Host Docker Compose (Current Baseline)
Components:
- `frontend` container serving built assets via Nginx.
- `backend` container running Express API.
- `db` container running PostgreSQL 16.

Pros:
- Fast setup and demo readiness.
- Minimal operational complexity.

Constraints:
- Limited horizontal scalability.
- Shared host failure domain.

Evidence pointer:
- `docker-compose.yml`

### Option 2: Scalable Split-Services (Target Future)
Suggested target:
- Frontend hosted on CDN/static host.
- Backend deployed as autoscalable stateless service.
- Managed PostgreSQL with backups/PITR.
- External cache/rate-limit store (e.g., Redis).

Benefits:
- Better scalability, availability, and operational control.
- Easier observability and SLO monitoring.

## Environment Promotion Strategy
- `dev`: local/docker environment for feature development.
- `stage`: production-like config for release validation.
- `prod`: hardened environment with managed secrets and observability.

Promotion rules:
1. No direct deploy from feature branches to prod.
2. Stage validation required before production rollout.
3. Environment-specific secrets and CORS origins must be isolated.

## Release Checklist

### Pre-Release Validation
- Confirm migrations apply cleanly in target environment.
- Run frontend test + lint checks.
- Run API smoke tests for auth/products/cart/orders/ai.
- Validate required env vars are set.
- Confirm `JWT_SECRET` strength and key rotation policy alignment.

### Migration Handling
- Run migration script before serving write traffic.
- Verify schema-compatible app version before enabling full traffic.
- Keep backup/snapshot before migration for rollback safety.

### Smoke Tests (Post-Deploy)
- `GET /health` returns `{ "ok": true }`.
- Signup/signin/authenticated `/api/auth/me` path works.
- Product listing endpoint responds.
- Cart update endpoint responds.
- Checkout with seeded/test user succeeds.
- AI command endpoint handles at least one deterministic command.

## Rollback Procedure

### App Rollback
1. Re-deploy previous known-good backend/frontend images.
2. Confirm health checks and key endpoint smoke tests.
3. Monitor logs for request failures.

### Database Rollback Constraints
- Because write operations mutate data (orders, cart, profiles), rollback must prefer forward-fix if irreversible writes happened.
- If migration introduced incompatible schema changes, restore from backup/PITR only with explicit downtime + data loss acceptance.

## Monitoring and Logging

### Current Baseline
- Request logs via Morgan.
- Request correlation via request ID middleware.
- Backend console logging for startup/errors.

Evidence pointers:
- `backend/src/app.js`
- `backend/src/middleware/requestId.js`
- `backend/src/middleware/errorHandler.js`

### Recommended Upgrades
- Centralized log aggregation.
- Metrics (latency, error rate, throughput) by endpoint group.
- Alerting for auth failures, 5xx spikes, and DB connection failures.
- Tracing for multi-step flows (AI command -> cart update -> checkout).

## Production Security Hardening Checklist
- Set strong unique `JWT_SECRET` per environment.
- Set `NODE_ENV=production` to enforce secure cookies.
- Restrict `CORS_ORIGIN` to trusted domains only.
- Use HTTPS termination at edge/load balancer.
- Store secrets in a proper secret manager.
- Add WAF/rate-limit strategy at edge and app tiers.
- Rotate credentials and keys on a scheduled policy.
- Disable verbose debug settings (`AI_DEBUG=false`, `VITE_AI_DEBUG=false`).
- Enforce database TLS and least-privilege DB credentials.

## Known Gaps
- No CI/CD pipeline definition included in-repo.
- No formal SLO/SLA and incident runbook yet.
- No automated canary or blue/green rollout process yet.
