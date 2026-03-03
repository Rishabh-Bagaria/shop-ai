# Technical Design

## Purpose
Describe how ShopAI is implemented, why key design choices were made, and where future hardening should focus.

## Current State
As-built design documentation matching current repository implementation.

## Architecture Overview

### Frontend
- Stack: React 18, Vite, React Router, TanStack Query, Zustand, Tailwind UI.
- Responsibilities:
  - Routing and route guards.
  - Product discovery and detail rendering.
  - Auth session state and bootstrap.
  - Cart state management in guest/server modes.
  - AI chat interaction UI.

Evidence pointers:
- Entry/routing: `frontend/src/App.jsx`
- Auth flow: `frontend/src/features/auth/useAuth.js`
- Cart store/sync: `frontend/src/store/cartStore.js`, `frontend/src/features/cart/useCartSync.js`
- AI chat UI: `frontend/src/components/AiChat.jsx`

### Backend
- Stack: Express + middleware pipeline + modular routes/controllers/services.
- Responsibilities:
  - API routing and auth-protected endpoints.
  - Business logic for products/cart/orders/AI.
  - Input validation, request correlation, and error handling.

Evidence pointers:
- App/middleware wiring: `backend/src/app.js`
- Server startup + DB auth: `backend/src/server.js`
- Error handling: `backend/src/middleware/errorHandler.js`

### Data Layer
- PostgreSQL with Sequelize models and custom SQL migration script.
- Idempotent migration + deterministic seed scripts.

Evidence pointers:
- DB config: `backend/src/config/db.js`
- Model registration: `backend/src/models/index.js`
- Migration script: `backend/scripts/migrate.js`
- Seed script: `backend/scripts/seed.js`

## Module Breakdown

### Auth Module
Responsibilities:
- Signup/signin/signout/me flows.
- Password hashing and credential verification.
- Auth cookie issuance and validation.

Code:
- `backend/src/modules/auth/auth.routes.js`
- `backend/src/modules/auth/auth.controller.js`
- `backend/src/modules/auth/auth.service.js`
- `backend/src/utils/auth/password.js`
- `backend/src/utils/auth/jwt.js`

### Cart Module
Responsibilities:
- Server-side cart CRUD.
- Hydrated cart response shape with product details.
- Integration point for checkout and AI updates.

Code:
- `backend/src/modules/cart/cart.routes.js`
- `backend/src/modules/cart/cart.controller.js`
- `backend/src/modules/cart/cart.service.js`
- `backend/src/modules/cart/cart.repository.js`

### AI Module
Responsibilities:
- Parse user command (deterministic first, LLM fallback when ambiguous).
- Execute cart/order intents.
- Maintain pending clarification state across turns.

Code:
- `backend/src/modules/ai/ai.service.js`
- `backend/src/modules/ai/parsers/deterministicParser.js`
- `backend/src/modules/ai/parsers/fallbackLlmParser.js`
- `backend/src/modules/ai/state/aiStateMachine.js`
- `backend/src/modules/ai/handlers/*`

### Product and Order Services
Responsibilities:
- Product filtering/search/sort/pagination.
- Order creation from cart under transaction.
- Order retrieval scoped to authenticated user.

Code:
- `backend/src/services/productService.js`
- `backend/src/services/orderService.js`
- `backend/src/controllers/ordersController.js`

## Data Model

### `users`
- Core identity and auth fields.
- Optional profile fields reused at checkout (`name`, `email`, `address`).
- Key code: `backend/src/modules/users/user.model.js`

### `products`
- Catalog records with pricing/category/image metadata.
- Key code: `backend/src/models/product.js`

### `carts`
- One cart per user (`user_id` unique).
- Key code: `backend/src/modules/cart/cart.model.js`

### `cart_items`
- Join of cart to product with quantity.
- Unique `(cart_id, product_id)` via index in migration.
- Key code: `backend/src/modules/cart/cartItem.model.js`, `backend/scripts/migrate.js`

### `orders`
- Checkout header with customer and total snapshot.
- Linked to `user_id` when created by authenticated user.
- Key code: `backend/src/models/order.js`

### `order_items`
- Snapshot table for purchased item title/price/qty.
- Key code: `backend/src/models/orderItem.js`

## Key Workflows

### 1. Auth Cookie Lifecycle
1. Signup/signin validates payload.
2. Service creates/fetches user and verifies password.
3. Controller signs JWT and sets HTTP-only cookie.
4. Protected routes verify cookie and inject `req.user`.

Evidence:
- `backend/src/modules/auth/*`
- `backend/src/middleware/auth/requireAuth.js`
- `backend/src/utils/auth/jwt.js`

### 2. Guest-to-Server Cart Sync
1. Guest cart exists in persisted frontend state.
2. Before signin/signup, guest draft is captured to localStorage.
3. After auth success, guest draft is pushed to server cart.
4. Frontend hydrates cart from backend and switches to `server` mode.

Evidence:
- `frontend/src/features/auth/useAuth.js`
- `frontend/src/features/cart/cartSync.js`
- `frontend/src/features/cart/useCartSync.js`
- `frontend/src/store/cartStore.js`

### 3. Checkout Transaction and Profile Update
1. Checkout request validates presence of customer fields.
2. Service loads and locks cart items in transaction.
3. Creates order and order item snapshots.
4. Updates user profile fields from checkout data.
5. Clears cart and returns confirmation payload.

Evidence:
- `backend/src/services/orderService.js`
- `backend/src/controllers/ordersController.js`

### 4. AI Command Handling + Clarification Loop
1. Request passes auth + rate limit + body validation.
2. AI service checks pending clarification state.
3. Deterministic parser tries direct intent mapping.
4. If unknown, optional Gemini fallback parser runs (if key available).
5. Handler executes intent and persists cart updates.
6. Response returns `messages`, `cart`, `nextAction`, `aiState`, and optional `orderId`.

Evidence:
- `backend/src/routes/ai.js`
- `backend/src/controllers/aiController.js`
- `backend/src/modules/ai/ai.service.js`
- `backend/src/modules/ai/handlers/handleClarification.js`

## Security and Resilience
- Rate limits:
  - Auth endpoints: 10 requests/minute.
  - AI endpoint: 30 requests/minute.
- Input validation at schema boundaries for auth/cart/profile/AI payloads.
- Helmet + CORS + cookie parser + structured request logging.
- Error handler returns request ID and avoids leaking internals by default.

Evidence:
- `backend/src/app.js`
- `backend/src/modules/auth/auth.routes.js`
- `backend/src/routes/ai.js`
- `backend/src/middleware/errorHandler.js`

## Design Tradeoffs and Rationale
- Deterministic-first AI parsing improves reliability and controllability for common commands.
- LLM fallback improves coverage for ambiguous phrasing but introduces external dependency and latency variance.
- Cookie-based auth simplifies frontend token handling and reduces JS-accessible token exposure.
- Custom SQL migration script is fast and explicit, but lacks full migration version history management.
- Zustand dual-mode cart (guest/server) simplifies UX continuity but adds sync edge-case complexity.

## Known Gaps
- Limited backend automated test coverage for critical API paths.
- No formal OpenAPI artifact despite stable route surface.
- No production-grade observability stack (centralized metrics/traces/alerts) yet.
- Migration approach is idempotent SQL but lacks versioned migration history.

## Technical Debt and Prioritized Improvements

### P1 (High)
- Add backend automated tests for auth/cart/orders/AI routes.
- Add structured observability (metrics, dashboards, alerting).
- Introduce migration versioning tool strategy (or migration table discipline).

### P2 (Medium)
- Publish formal OpenAPI spec and generated client contracts.
- Add idempotency strategy for checkout endpoint.
- Introduce distributed rate-limiter backing store for multi-instance deployments.

### P3 (Lower)
- Add recommendation/ranking intelligence beyond simple relevance and recency.
- Introduce admin catalog management UI/API.
- Expand AI support for multi-item and replacement workflows end-to-end.
