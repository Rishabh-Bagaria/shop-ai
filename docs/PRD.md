# Product Requirements Document (PRD)

## Purpose
Define what ShopAI currently delivers, why it exists, and how success should be evaluated for reviewers.

## Current State
This PRD reflects the as-built implementation in the repository as of March 3, 2026.

## Product Overview
ShopAI is an AI-assisted grocery shopping experience where users browse products, manage cart state, and complete checkout through either traditional UI interactions or natural-language AI commands.

## Problem Statement
Conventional e-commerce flows can require many clicks for repetitive tasks like adding multiple products or adjusting cart quantities. ShopAI reduces this friction by combining standard product browsing with an AI command interface that can execute multi-step cart actions.

## Goals
- Enable end-to-end grocery ordering: discover products, add to cart, checkout, and receive order confirmation.
- Support both guest and authenticated user journeys.
- Provide conversational AI commands for common shopping tasks.
- Keep security baseline suitable for production hardening.

## Non-Goals
- No online payment gateway integration.
- No inventory reservation or warehouse fulfillment workflows.
- No advanced personalization/recommendation engine.
- No production-grade observability suite out of the box.

## Primary Personas
- Shopper: wants fast product discovery and smooth checkout.
- Returning user: expects account-based cart continuity.
- Reviewer/interviewer: needs clear evidence of architecture, API quality, and execution completeness.

## Functional Requirements by Journey

### 1. Authentication Journey
Requirements:
- User can sign up with `username` and `password`.
- User can sign in and receive authenticated session via cookie.
- User can sign out and clear session cookie.
- App bootstraps current session on load.

Evidence pointers:
- Backend routes: `backend/src/modules/auth/auth.routes.js`
- Backend controller/service/schema: `backend/src/modules/auth/auth.controller.js`, `backend/src/modules/auth/auth.service.js`, `backend/src/modules/auth/auth.schema.js`
- Auth middleware/token utils: `backend/src/middleware/auth/requireAuth.js`, `backend/src/middleware/auth/attachAuthUser.js`, `backend/src/utils/auth/jwt.js`
- Frontend auth hooks/pages: `frontend/src/features/auth/useAuth.js`, `frontend/src/features/auth/AuthPage.jsx`, `frontend/src/features/auth/RequireAuth.jsx`

### 2. Product Discovery Journey
Requirements:
- List products with pagination.
- Filter by query/category/price range.
- Sort by newest/price ascending/price descending.
- View product details.
- Fetch categories list.

Evidence pointers:
- API routes/controllers: `backend/src/routes/products.js`, `backend/src/controllers/productsController.js`
- Product query logic: `backend/src/services/productService.js`
- Frontend pages/hooks/components: `frontend/src/pages/ProductsPage.jsx`, `frontend/src/hooks/useProducts.js`, `frontend/src/components/ProductFilters.jsx`, `frontend/src/components/ProductCard.jsx`, `frontend/src/pages/ProductDetailPage.jsx`

### 3. Cart Lifecycle Journey
Requirements:
- Guest users can maintain local cart state.
- Authenticated users use server-backed cart.
- On fresh sign-in, guest cart is captured and synced to server (local draft wins).
- Users can add, update quantity, remove item, and clear cart.

Evidence pointers:
- Backend cart routes/controller/service: `backend/src/modules/cart/cart.routes.js`, `backend/src/modules/cart/cart.controller.js`, `backend/src/modules/cart/cart.service.js`
- Frontend cart store/sync: `frontend/src/store/cartStore.js`, `frontend/src/features/cart/cartSync.js`, `frontend/src/features/cart/useCartSync.js`

### 4. Checkout and Order Placement Journey
Requirements:
- Checkout requires name, email, and address.
- Order is created from authenticated user cart.
- Order items snapshot product title/price at purchase time.
- User profile is updated with checkout customer data.
- Cart is cleared after successful order creation.

Evidence pointers:
- Orders routes/controller/service: `backend/src/routes/orders.js`, `backend/src/controllers/ordersController.js`, `backend/src/services/orderService.js`
- Frontend checkout/order pages: `frontend/src/pages/CheckoutPage.jsx`, `frontend/src/pages/OrderConfirmationPage.jsx`, `frontend/src/hooks/useOrders.js`

### 5. AI Cart Assistant Journey
Requirements:
- Accept natural language command input.
- Support intents: browse, add to cart, remove, update qty, adjust qty, checkout.
- Ask clarification questions for ambiguous product selection.
- Collect missing checkout details conversationally.
- Fall back to LLM parsing when deterministic parsing is inconclusive.

Evidence pointers:
- AI route/controller: `backend/src/routes/ai.js`, `backend/src/controllers/aiController.js`
- AI service core/state/parsers/handlers: `backend/src/modules/ai/ai.service.js`, `backend/src/modules/ai/state/aiStateMachine.js`, `backend/src/modules/ai/parsers/deterministicParser.js`, `backend/src/modules/ai/parsers/fallbackLlmParser.js`, `backend/src/modules/ai/handlers/*`
- Frontend AI UI/state/payload: `frontend/src/components/AiChat.jsx`, `frontend/src/features/ai/useAiChatState.js`, `frontend/src/features/ai/aiPayloadBuilder.js`

## Non-Functional Requirements

### Security
- Use HTTP-only auth cookies with configurable expiry.
- Apply auth and AI rate-limiting.
- Apply Helmet and CORS middleware.
- Validate request bodies and params at module boundaries.

Evidence pointers:
- Middleware stack: `backend/src/app.js`
- JWT cookie options: `backend/src/utils/auth/jwt.js`
- Auth rate limit: `backend/src/modules/auth/auth.routes.js`
- AI rate limit: `backend/src/routes/ai.js`
- Validation schemas: `backend/src/modules/auth/auth.schema.js`, `backend/src/modules/cart/cart.schema.js`, `backend/src/modules/users/user.profile.schema.js`, `backend/src/modules/ai/ai.schema.js`

### Performance (Assumption-Level Targets)
Suggested targets (analytics instrumentation not implemented yet):
- p95 `GET /api/products` under 500 ms for seeded local dataset.
- p95 cart update endpoints under 300 ms.
- p95 AI command endpoint under 2.5 s excluding external LLM latency variability.

### Reliability
- Health endpoint for backend liveness.
- Order creation wrapped in DB transaction.
- Graceful API errors with request IDs for troubleshooting.

Evidence pointers:
- Health endpoint: `backend/src/app.js`
- Transaction flow: `backend/src/services/orderService.js`
- Error handling/request ID: `backend/src/middleware/errorHandler.js`, `backend/src/middleware/requestId.js`

## Success Metrics (Suggested)
Note: These are proposed KPIs; telemetry collection is not yet implemented.
- AI task completion rate for supported intents.
- Checkout conversion from non-empty cart.
- Authentication success/failure rate.
- Average time from product discovery to checkout.
- API error rate by route group.

## Known Gaps and Future Scope
- Payments are not implemented.
- Backend automated tests are limited.
- AI fallback depends on `GEMINI_API_KEY`; behavior degrades to deterministic-only without it.
- No built-in production observability stack (metrics/trace dashboards/alerts).

## Acceptance Criteria (Given/When/Then)

### Authentication
- Given a new user, when valid signup payload is submitted, then account is created and auth cookie is set.
- Given existing user credentials, when signin succeeds, then `/api/auth/me` returns user profile.
- Given authenticated user, when signout is called, then auth cookie is cleared.

### Product Discovery
- Given seeded products, when user applies query/category/price filters, then `/api/products` returns filtered paginated results.
- Given a product ID, when details route is requested, then product data is returned or 404 if missing.

### Cart Lifecycle
- Given guest mode, when item is added/updated/removed, then local cart state reflects the change.
- Given guest cart and successful signin, when auth sync runs, then server cart reflects guest draft and frontend switches to server mode.
- Given authenticated mode, when quantity is set to 0 via patch path, then item is removed.

### Checkout
- Given authenticated user with non-empty cart, when valid customer details are submitted, then order is created, profile is updated, and cart is emptied.
- Given empty cart, when checkout is attempted, then API returns a validation error.

### AI Assistant
- Given a supported command, when `/api/ai/command` is called, then response contains `messages`, updated `cart`, `nextAction`, and optional `aiState`.
- Given ambiguous product command, when AI requires disambiguation, then `nextAction=ASK_CLARIFY` and `aiState` contains candidate options.
- Given checkout command without full details, when processed, then `nextAction=COLLECT_CUSTOMER_DETAILS` and prompt asks for missing fields.
