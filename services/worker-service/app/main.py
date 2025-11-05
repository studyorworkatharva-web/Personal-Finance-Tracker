import os
import asyncio
from datetime import datetime
from typing import List

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.cron import CronTrigger


app = FastAPI(title="Worker Service", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


TRANSACTIONS_SERVICE_URL = os.getenv("TRANSACTIONS_SERVICE_URL", "http://transactions-service:8000")
AI_SERVICE_URL = os.getenv("AI_SERVICE_URL", "http://ai-insights-service:8000")
INTERNAL_API_TOKEN = os.getenv("INTERNAL_API_TOKEN", "")


async def run_daily_summary_job():
    # In a real app, fetch all active user_ids from auth/transactions DB
    user_ids: List[str] = ["demo-user"]
    async with httpx.AsyncClient(timeout=30.0) as client:
        for user_id in user_ids:
            try:
                # Generate insights
                ai_resp = await client.post(
                    f"{AI_SERVICE_URL}/ai/insights",
                    json={"user_id": user_id, "timeframe_days": 30},
                )
                ai_resp.raise_for_status()
                insights = ai_resp.json().get("insights", [])
                # Store insights internally
                if insights:
                    await client.post(
                        f"{TRANSACTIONS_SERVICE_URL}/internal/insights",
                        params={"user_id": user_id},
                        headers={"x-internal-token": INTERNAL_API_TOKEN} if INTERNAL_API_TOKEN else None,
                        json=[{"title": i["title"], "detail": i["detail"], "impact_score": i["impact_score"]} for i in insights],
                    )
            except Exception:
                # For MVP, ignore errors and continue
                continue


scheduler: AsyncIOScheduler | None = None


@app.on_event("startup")
async def on_startup():
    global scheduler
    scheduler = AsyncIOScheduler()
    # Default: run daily at 09:00 UTC
    cron_expr = os.getenv("WORKER_CRON", "0 9 * * *")
    minute, hour, day, month, dow = cron_expr.split()
    scheduler.add_job(run_daily_summary_job, CronTrigger(minute=minute, hour=hour, day=day, month=month, day_of_week=dow))
    scheduler.start()


@app.on_event("shutdown")
async def on_shutdown():
    if scheduler:
        scheduler.shutdown(wait=False)


@app.get("/health")
async def health():
    return {"status": "ok", "time": datetime.utcnow().isoformat()}


