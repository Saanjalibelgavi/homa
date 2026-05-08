# Backend API

Lightweight Express backend for the HOMA-NATURALS dashboard.

## Run

Install backend dependencies from the workspace root or from `backend/`:

```bash
npm install
```

Start the API in development mode:

```bash
npm run dev:backend
```

Start the API normally:

```bash
npm run start:backend
```

The server listens on `http://localhost:4000` by default and reads `backend/.env` for `DATABASE_URL`.

## Endpoints

- `GET /api/health`
- `GET /api/dashboard`
- `GET /api/shops`
- `GET /api/shops/:id`
- `POST /api/shops`
- `GET /api/transactions`
- `POST /api/transactions`
- `DELETE /api/transactions/:id`
- `GET /api/inventory`
- `POST /api/inventory`
- `GET /api/reports`
- `GET /api/settings`
- `PATCH /api/settings`

## Data store

The API uses Neon Postgres through `DATABASE_URL` in `backend/.env`. On startup it creates the required tables automatically and seeds the default settings row.
