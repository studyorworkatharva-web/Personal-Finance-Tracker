import os
from typing import List

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from .schemas import InsightRequest, InsightsResponse, SimulationInput, SimulationResponse, Insight
from .ai import generate_insights_with_gemini, run_scenario


app = FastAPI(title="AI Insights Service", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


TRANSACTIONS_SERVICE_URL = os.getenv("TRANSACTIONS_SERVICE_URL", "http://transactions-service:8000")
INTERNAL_API_TOKEN = os.getenv("INTERNAL_API_TOKEN", "")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/ai/insights", response_model=InsightsResponse)
async def create_insights(payload: InsightRequest):
    # If client provided transactions explicitly, use them; otherwise fetch from transactions service
    if payload.transactions is not None:
        transactions: List[dict] = payload.transactions
    else:
        try:
            async with httpx.AsyncClient(timeout=20.0) as client:
                resp = await client.get(
                    f"{TRANSACTIONS_SERVICE_URL}/internal/transactions",
                    params={"user_id": payload.user_id, "days": payload.timeframe_days},
                    headers={"x-internal-token": INTERNAL_API_TOKEN} if INTERNAL_API_TOKEN else None,
                )
                resp.raise_for_status()
                transactions = resp.json()
        except Exception as exc:
            raise HTTPException(status_code=502, detail=f"Failed to fetch transactions: {exc}")

    insights: List[Insight] = generate_insights_with_gemini(transactions, payload.focus, bool(payload.no_cache))
    return InsightsResponse(insights=insights)


@app.post("/simulate", response_model=SimulationResponse)
async def simulate(payload: SimulationInput):
    result = run_scenario(
        monthly_income=payload.monthly_income,
        monthly_expenses=payload.monthly_expenses,
        change_income_pct=payload.change_income_pct,
        change_expenses_pct=payload.change_expenses_pct,
        months=payload.months,
    )
    return SimulationResponse(**result)


