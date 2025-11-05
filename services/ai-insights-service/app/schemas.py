from pydantic import BaseModel
from typing import List, Optional


class InsightRequest(BaseModel):
    user_id: str
    timeframe_days: int = 30
    focus: Optional[str] = None  # e.g., "spending", "savings", "cashflow"
    no_cache: Optional[bool] = False
    transactions: Optional[List[dict]] = None  # If provided, service will use these directly


class Insight(BaseModel):
    title: str
    detail: str
    impact_score: float


class InsightsResponse(BaseModel):
    insights: List[Insight]


class SimulationInput(BaseModel):
    user_id: str
    monthly_income: float
    monthly_expenses: float
    change_income_pct: float = 0.0  # e.g., +0.1 for +10%
    change_expenses_pct: float = 0.0  # e.g., -0.05 for -5%
    months: int = 12


class SimulationResult(BaseModel):
    month: int
    projected_savings: float


class SimulationResponse(BaseModel):
    baseline_monthly_savings: float
    scenario_monthly_savings: float
    cumulative: List[SimulationResult]


