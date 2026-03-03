# API Specification

## Purpose
Provide a clear, implementation-aligned contract for ShopAI backend APIs.

## Current State
As-built API documentation based on current routes/controllers/schemas.

## API Conventions
- Base URL: `http://localhost:4000`
- Base path: `/api`
- Auth: JWT in HTTP-only cookie (`AUTH_COOKIE_NAME`, default `auth_token`)
- Content type: `application/json`
- Common error shape (most endpoints):
```json
{
  "error": "Message",
  "requestId": "uuid-or-id"
}
```
- Not found handler shape for unmatched routes:
```json
{
  "error": "Not found",
  "path": "/requested/path"
}
```

Evidence pointers:
- `backend/src/app.js`
- `backend/src/middleware/errorHandler.js`
- `backend/src/middleware/auth/requireAuth.js`

## Endpoint Reference

## Products and Categories

### GET `/api/products`
- Auth: Not required
- Query params:
  - `q` (string, optional)
  - `category` (string, optional)
  - `minPrice` (number, optional)
  - `maxPrice` (number, optional)
  - `sort` (`newest|price_asc|price_desc`, optional)
  - `page` (number, optional, default 1)
  - `pageSize` (number, optional, default 12)
- Response 200:
```json
{
  "products": [
    {
      "id": "uuid",
      "title": "Tomato 1kg",
      "description": "Fresh tomato pack (1kg) from GroceryMart.",
      "price": "49.00",
      "category": "vegetables",
      "image_url": "https://...",
      "created_at": "2026-03-03T10:00:00.000Z"
    }
  ],
  "count": 120
}
```

### GET `/api/products/:id`
- Auth: Not required
- Response 200: Product object
- Response 404:
```json
{ "error": "Product not found" }
```

### GET `/api/categories`
- Auth: Not required
- Response 200:
```json
["bakery", "beverages", "dairy"]
```

Evidence pointers:
- `backend/src/routes/products.js`
- `backend/src/controllers/productsController.js`
- `backend/src/services/productService.js`

## Authentication

### POST `/api/auth/signup`
- Auth: Not required
- Rate limit: 10 requests per minute
- Request:
```json
{ "username": "store_admin", "password": "Test@12345" }
```
- Validation:
  - `username`: lowercase letters/numbers/underscore, length 3-50
  - `password`: min length 8
- Response 201:
```json
{
  "user": {
    "id": "uuid",
    "username": "store_admin",
    "name": null,
    "email": null,
    "address": null
  }
}
```

### POST `/api/auth/signin`
- Auth: Not required
- Rate limit: 10 requests per minute
- Request: same as signup
- Response 200: same user shape as signup
- Response 401:
```json
{ "error": "Invalid credentials" }
```

### POST `/api/auth/signout`
- Auth: Not required
- Response 200:
```json
{ "ok": true }
```

### GET `/api/auth/me`
- Auth: Required
- Response 200:
```json
{
  "user": {
    "id": "uuid",
    "username": "store_admin",
    "name": "Store Admin",
    "email": "store_admin@grocerymart.test",
    "address": "12 Lake Market Road, Kolkata"
  }
}
```
- Response 401:
```json
{ "error": "Authentication required" }
```

Evidence pointers:
- `backend/src/modules/auth/auth.routes.js`
- `backend/src/modules/auth/auth.controller.js`
- `backend/src/modules/auth/auth.schema.js`

## User Profile

### GET `/api/users/me/profile`
- Auth: Required
- Response 200:
```json
{
  "profile": {
    "name": "Store Admin",
    "email": "store_admin@grocerymart.test",
    "address": "12 Lake Market Road, Kolkata"
  }
}
```

### PUT `/api/users/me/profile`
- Auth: Required
- Request: one or more fields (`name`, `email`, `address`)
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "address": "123 Main St"
}
```
- Validation:
  - `name`: 1-100 chars
  - `email`: valid format, <=255 chars
  - `address`: 1-500 chars
  - At least one field required
- Response 200:
```json
{
  "profile": {
    "name": "John Doe",
    "email": "john@example.com",
    "address": "123 Main St"
  }
}
```

Evidence pointers:
- `backend/src/modules/users/user.profile.routes.js`
- `backend/src/modules/users/user.profile.controller.js`
- `backend/src/modules/users/user.profile.schema.js`

## Cart

### GET `/api/cart`
- Auth: Required
- Response 200:
```json
{
  "id": "cart-uuid",
  "items": [
    {
      "product": {
        "id": "product-uuid",
        "title": "Tomato 1kg",
        "price": 49,
        "description": "...",
        "category": "vegetables",
        "image_url": "https://...",
        "created_at": "2026-03-03T10:00:00.000Z"
      },
      "qty": 2
    }
  ]
}
```

### PUT `/api/cart/items`
- Auth: Required
- Request:
```json
{
  "items": [
    { "productId": "uuid", "qty": 2 },
    { "productId": "uuid", "qty": 1 }
  ]
}
```
- Validation:
  - `items` must be array
  - each `productId` must be UUID
  - each `qty` must be integer >= 1
- Response 200: hydrated cart object

### PATCH `/api/cart/items/:productId`
- Auth: Required
- Request:
```json
{ "qty": 3 }
```
- Validation:
  - `productId` must be UUID
  - `qty` integer (if <=0, service removes item)
- Response 200: hydrated cart object

### DELETE `/api/cart/items/:productId`
- Auth: Required
- Response 200: hydrated cart object

### DELETE `/api/cart`
- Auth: Required
- Response 200: empty hydrated cart

Evidence pointers:
- `backend/src/modules/cart/cart.routes.js`
- `backend/src/modules/cart/cart.controller.js`
- `backend/src/modules/cart/cart.schema.js`

## Orders

### POST `/api/orders`
- Auth: Required
- Request:
```json
{
  "customer": {
    "name": "John Doe",
    "email": "john@example.com",
    "address": "123 Main St"
  }
}
```
- Behavior:
  - Requires non-empty cart.
  - Creates order and order items snapshot in transaction.
  - Updates user profile with provided customer details.
  - Clears cart after success.
- Response 201:
```json
{
  "orderId": "order-uuid",
  "total": 299,
  "items": [
    {
      "product": {
        "id": "product-uuid",
        "title": "Tomato 1kg",
        "price": 49,
        "description": "...",
        "category": "vegetables",
        "image_url": "https://...",
        "created_at": "2026-03-03T10:00:00.000Z"
      },
      "qty": 2
    }
  ],
  "customer": {
    "name": "John Doe",
    "email": "john@example.com",
    "address": "123 Main St"
  }
}
```
- Response 400 examples:
```json
{ "error": "Please provide name, email, and address to complete checkout." }
```
```json
{ "error": "Your cart is empty. Add items before checkout." }
```

### GET `/api/orders/:id`
- Auth: Required
- Response 200:
```json
{
  "id": "order-uuid",
  "customer_name": "John Doe",
  "email": "john@example.com",
  "address": "123 Main St",
  "total": "299.00",
  "user_id": "user-uuid",
  "created_at": "2026-03-03T10:00:00.000Z"
}
```
- Response 404:
```json
{ "error": "Order not found" }
```

### GET `/api/orders/:id/items`
- Auth: Required
- Response 200:
```json
[
  {
    "id": "item-uuid",
    "order_id": "order-uuid",
    "product_id": "product-uuid",
    "title_snapshot": "Tomato 1kg",
    "price_snapshot": "49.00",
    "qty": 2
  }
]
```
- Response 404:
```json
{ "error": "Order not found" }
```

Evidence pointers:
- `backend/src/routes/orders.js`
- `backend/src/controllers/ordersController.js`
- `backend/src/services/orderService.js`

## AI Command

### POST `/api/ai/command`
- Auth: Required
- Rate limit: 30 requests per minute
- Request:
```json
{
  "command": "add 2 tomatoes",
  "aiState": null
}
```
- Validation:
  - body must be object
  - `command` required, max 500 chars
  - `aiState` optional object
- Response 200 shape:
```json
{
  "messages": ["Added Tomato 1kg (₹49) × 2 to cart."],
  "cart": [
    {
      "product": {
        "id": "uuid",
        "title": "Tomato 1kg",
        "price": 49,
        "description": "...",
        "category": "vegetables",
        "image_url": "https://...",
        "created_at": "2026-03-03T10:00:00.000Z"
      },
      "qty": 2
    }
  ],
  "nextAction": "NONE",
  "orderId": null,
  "productSuggestions": [],
  "aiState": null
}
```
- Clarification response pattern example:
```json
{
  "messages": ["I found multiple matching products..."],
  "nextAction": "ASK_CLARIFY",
  "aiState": {
    "status": "pending_clarification",
    "intent": "ADD_TO_CART",
    "missing": ["productSelection"],
    "candidateProducts": [{ "id": "...", "title": "...", "price": 99 }],
    "data": { "qty": 1 }
  }
}
```
- Checkout-details collection example:
```json
{
  "messages": ["To complete checkout, please provide..."],
  "nextAction": "COLLECT_CUSTOMER_DETAILS",
  "aiState": {
    "status": "pending_clarification",
    "intent": "CHECKOUT",
    "missing": ["name", "email", "address"],
    "data": { "customer": {} }
  }
}
```
- Rate-limit response 429:
```json
{
  "messages": ["Rate limit exceeded. Please try again in a moment."],
  "cart": [],
  "nextAction": "NONE",
  "orderId": null,
  "productSuggestions": [],
  "aiState": null
}
```

Evidence pointers:
- `backend/src/routes/ai.js`
- `backend/src/controllers/aiController.js`
- `backend/src/modules/ai/ai.service.js`
- `backend/src/modules/ai/ai.schema.js`

## Validation Rules Summary
- Auth payload:
  - username regex: `^[a-z0-9_]{3,50}$`
  - password min length 8
- Cart payload:
  - UUID validation on product IDs
  - replace payload qty integer >= 1
  - patch qty integer (service interprets <=0 as remove)
- AI payload:
  - `command` length 1..500
  - `aiState` optional object

Evidence pointers:
- `backend/src/modules/auth/auth.schema.js`
- `backend/src/modules/cart/cart.schema.js`
- `backend/src/modules/ai/ai.schema.js`

## Status Codes and Edge Cases
- `200`: successful reads/updates
- `201`: resource creation (signup/order)
- `400`: validation errors / invalid payload shape
- `401`: missing/invalid auth cookie
- `404`: resource not found (product/order/route)
- `409`: signup username conflict
- `429`: auth or AI rate limit exceeded
- `500`: unhandled server errors (with `requestId`)

Notable edge behaviors:
- `PATCH /api/cart/items/:productId` with qty <= 0 removes item.
- `/api/ai/command` can still return a structured fallback body for known AI error statuses.
- `GET /api/orders/:id` is user-scoped and returns 404 for other users' orders.

## Known Gaps
- No formal OpenAPI/Swagger document yet.
- No explicit API versioning strategy in paths.
- Pagination shape differs from metadata-rich standards (only `count` + data list).
- Limited idempotency protections for write operations.
