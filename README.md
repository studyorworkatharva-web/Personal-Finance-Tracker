# Personal Finance Tracker (MVP)

Monorepo with FastAPI microservices (Auth, Transactions, AI Insights, Worker) and a React + Tailwind client. Dockerized for local dev; deployable to Render (backend) and Vercel (frontend).

## Project Structure
- `client/` – React + Vite + Tailwind + Recharts
- `services/auth-service/` – FastAPI, JWT auth, SQLAlchemy
- `services/transactions-service/` – FastAPI, CRUD, CSV upload, simple ML categorization, Goals/Insights/Badges
- `services/ai-insights-service/` – FastAPI, Google Gemini insights + simulation
- `services/worker-service/` – FastAPI + APScheduler for daily jobs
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
INTERNAL_API_TOKEN=dev_internal_token
```

AI Insights Service (`services/ai-insights-service/.env`):
```
TRANSACTIONS_SERVICE_URL=http://transactions-service:8001
GEMINI_API_KEY=your_google_gemini_api_key
INTERNAL_API_TOKEN=dev_internal_token
AI_CACHE_TTL=60
```

Worker Service (`services/worker-service/.env`):
```
TRANSACTIONS_SERVICE_URL=http://transactions-service:8001
AI_SERVICE_URL=http://ai-insights-service:8000
INTERNAL_API_TOKEN=dev_internal_token
WORKER_CRON=0 9 * * *
```

Client (`client/.env`):
```
VITE_AUTH_URL=http://localhost:8000
VITE_TX_URL=http://localhost:8001
VITE_AI_URL=http://localhost:8002
```

## Local Development

1. Start everything with Docker:
```
docker compose up --build
```
- Auth Service: `http://localhost:8000`
- Transactions Service: `http://localhost:8001`
- AI Insights Service: `http://localhost:8002`
- Worker Service: background job (exposes `/health` on its container)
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
- Use `render.yaml` to provision:
  - Web: `auth-service`, `transactions-service`, `ai-insights-service`
  - Worker: `worker-service`
- Set env vars:
  - All: `CORS_ORIGINS` to your Vercel domain
  - Auth/Transactions: `DATABASE_URL`, `JWT_SECRET`, `JWT_ALGORITHM`
  - Transactions/AI/Worker: `INTERNAL_API_TOKEN` (same value)
  - AI: `GEMINI_API_KEY` (store as Render Secret)
  - AI/Worker: service URLs are auto-wired in `render.yaml` via `fromService`

### Frontend on Vercel
- Connect the `client/` subdir as the project root
- Build command: `npm run build`
- Output dir: `dist`
- Environment variables:
  - `VITE_AUTH_URL` – Render URL of Auth Service (e.g., `https://auth-service.onrender.com`)
  - `VITE_TX_URL` – Render URL of Transactions Service
  - `VITE_AI_URL` – Render URL of AI Insights Service

## Notes
- Minimal rule-based categorization is in `services/transactions-service/app/ml.py`.
- Tokens are validated in both services with shared secret and algorithm.
- For multi-DB setup in production, use separate Postgres instances or schemas.
- Free-tier tips: keep AI calls minimal; the worker schedules once daily; caching in AI service reduces duplicate Gemini requests.
