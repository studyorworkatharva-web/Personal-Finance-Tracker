# Personal Finance Tracker (MVP)

Monorepo with two FastAPI microservices (Auth, Transactions) and a React + Tailwind client. Dockerized for local dev; deployable to Render (backend) and Vercel (frontend).

## Project Structure
- `client/` – React + Vite + Tailwind + Recharts
- `services/auth-service/` – FastAPI, JWT auth, SQLAlchemy
- `services/transactions-service/` – FastAPI, CRUD, CSV upload, simple ML categorization
- `docker-compose.yml` – Local dev stack with Postgres
- `render.yaml` – Render blueprint for backend deploy
- `.github/workflows/ci.yml` – CI build checks

## Environment Variables

Auth Service (`services/auth-service/.env`):
```
DATABASE_URL=postgresql+psycopg2://postgres:postgres@localhost:5432/finance_auth
JWT_SECRET=change_me_dev_secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

Transactions Service (`services/transactions-service/.env`):
```
DATABASE_URL=postgresql+psycopg2://postgres:postgres@localhost:5432/finance_tx
JWT_SECRET=change_me_dev_secret
JWT_ALGORITHM=HS256
CORS_ORIGINS=http://localhost:5173,http://localhost:3000
```

Client (`client/.env`):
```
VITE_AUTH_URL=http://localhost:8000
VITE_TX_URL=http://localhost:8001
```

## Local Development

1. Start everything with Docker:
```
docker compose up --build
```
- Auth Service: `http://localhost:8000`
- Transactions Service: `http://localhost:8001`
- Postgres: `localhost:5432` (db: `finance`, user: `postgres`, pass: `postgres`)

2. Client (in another terminal):
```
cd client
npm install
npm run dev
```
Open `http://localhost:5173`.

3. Try it:
- Sign up → Log in → Add transactions → Upload CSV
- CSV columns: `date` (ISO), `description`, `amount`, optional: `category`

## Deployment

### Backend on Render
- Create two Web Services from this repo using `render.yaml` or manual Docker deploy
- Set env vars for both services, especially `DATABASE_URL` to your Render PostgreSQL
- Set `CORS_ORIGINS` to your Vercel domain

### Frontend on Vercel
- Connect the `client/` subdir as the project root
- Build command: `npm run build`
- Output dir: `dist`
- Environment variables:
  - `VITE_AUTH_URL` – Render URL of Auth Service (e.g., `https://auth-service.onrender.com`)
  - `VITE_TX_URL` – Render URL of Transactions Service

## Notes
- Minimal rule-based categorization is in `services/transactions-service/app/ml.py`.
- Tokens are validated in both services with shared secret and algorithm.
- For multi-DB setup in production, use separate Postgres instances or schemas.
