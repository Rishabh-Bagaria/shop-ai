# AI Cart Commander

Repository structure:

- `frontend/`: Vite + React client app
- `backend/`: Express + Sequelize API

## Docker (Frontend + Backend + Postgres)

This project ships with 3 containers:

- `frontend`: Nginx serving the built React app
- `backend`: Express API
- `db`: Postgres 16

### 1) Configure env

```sh
cp .env.docker.example .env
```

Then edit `.env` values as needed (`JWT_SECRET`, `GEMINI_API_KEY`, ports, DB creds).

### 2) Start all containers

```sh
npm run docker:up:build
```

App URLs:

- Frontend: `http://localhost:8080`
- Backend health: `http://localhost:4000/health`

### 3) Useful Docker commands

```sh
npm run docker:ps
npm run docker:logs
npm run docker:migrate
npm run docker:seed
npm run docker:down
npm run docker:down:volumes
```

Notes:

- Backend entrypoint runs migrations automatically when `RUN_MIGRATIONS=true`.
- Seeder is optional and controlled by `RUN_SEED` (default `false`).
- If you set `RUN_SEED=true`, data will be reseeded on each backend restart.

## Run From Repo Root

- Install frontend deps: `npm --prefix frontend i`
- Install backend deps: `npm --prefix backend i`
- Start frontend: `npm run frontend:dev`
- Start backend: `npm run backend:dev`
- Run backend migration: `npm run backend:migrate`
- Seed backend data: `npm run backend:seed`

## Notes

- Frontend-specific setup and details are in `frontend/README.md`.
- Backend-specific setup and details are in `backend/README.md`.
