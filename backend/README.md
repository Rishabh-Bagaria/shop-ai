# Backend (Express + Sequelize)

## Setup

1. Copy `.env.example` to `.env`
2. Install deps: `npm i`
3. Run migrations: `npm run db:migrate`
4. (Optional) Seed sample products: `npm run db:seed`
5. Start dev server: `npm run dev`

## Environment

- `DATABASE_URL`: Postgres connection string
- `PORT`: API port (default: 4000)
- `CORS_ORIGIN`: frontend origin(s) allowed by CORS (comma-separated)
- `JWT_SECRET`: secret used to sign JWT auth tokens
- `JWT_EXPIRES_IN`: auth token expiry (default `7d`)
- `AUTH_COOKIE_NAME`: auth cookie name (default `auth_token`)
- `GEMINI_API_KEY`: used by `/api/ai/command`
- `GEMINI_MODEL`: optional (default `gemini-2.0-flash`)
- `AI_DEBUG`: optional debug logs for AI prompt tracing (`true`/`false`, default `false`)
- `NODE_ENV`: environment name

## API

Base URL: `/api`

- `GET /products`
- `GET /products/:id`
- `GET /categories`
- `POST /orders`
- `GET /orders/:id`
- `GET /orders/:id/items`
- `POST /ai/command`
- `POST /auth/signup`
- `POST /auth/signin`
- `POST /auth/signout`
- `GET /auth/me`
- `GET /users/me/profile`
- `PUT /users/me/profile`
