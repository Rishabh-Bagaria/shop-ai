# ShopAI Documentation Pack

## Purpose
This documentation pack provides a reviewer-ready, as-built view of the ShopAI project. It captures product intent, implemented behavior, technical architecture, API contracts, setup steps, test posture, and deployment readiness.

## Audience
Primary audience: hiring/reviewer panel evaluating product thinking, implementation quality, and delivery readiness.

## Document Index
- [PRD](./PRD.md)
- [Technical Design](./TECHNICAL_DESIGN.md)
- [API Specification](./API_SPEC.md)
- [Setup and Operations](./SETUP_AND_OPERATIONS.md)
- [Testing and QA](./TESTING_QA.md)
- [Deployment and Release](./DEPLOYMENT_RELEASE.md)

## Current Project Snapshot
- Product: AI-assisted grocery shopping and checkout application.
- Frontend: React 18 + Vite + React Router + TanStack Query + Zustand + Tailwind.
- Backend: Node.js + Express + Sequelize.
- Database: PostgreSQL 16.
- Auth: JWT in HTTP-only cookie.
- AI: Deterministic command parser with Gemini fallback parser when needed.
- Deployment baseline: Docker Compose (frontend, backend, db).

Implemented feature areas:
- User signup/signin/signout and session bootstrap.
- Product listing, filtering, sorting, pagination, and detail view.
- Guest cart and authenticated cart sync.
- Checkout and order placement from cart.
- AI cart assistant for browse/add/remove/update qty/checkout flows.

## Known Limits
Known limitations and next-scope items are documented in:
- PRD: `Known Gaps and Future Scope` section.
- Technical Design: `Technical Debt and Prioritized Improvements` section.
