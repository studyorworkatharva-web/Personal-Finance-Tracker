import os
from typing import List, Tuple
import time

from .schemas import Insight


def _format_transactions_summary(transactions: List[dict]) -> str:
    categories: dict[str, float] = {}
    merchants: dict[str, int] = {}
    total_spend = 0.0
    total_income = 0.0
    largest_expense = (0.0, "")  # amount, desc
    for t in transactions:
        amt = float(t.get("amount", 0))
        desc = (t.get("description") or "").strip()[:60]
        cat = t.get("category", "uncategorized")
        if amt > 0:
            total_income += amt
        else:
            spend = -amt
            total_spend += spend
            categories[cat] = categories.get(cat, 0.0) + spend
            if desc:
                merchants[desc] = merchants.get(desc, 0) + 1
            if spend > largest_expense[0]:
                largest_expense = (spend, desc)
    top_categories = sorted(categories.items(), key=lambda kv: kv[1], reverse=True)[:5]
    recurring = [m for m, c in sorted(merchants.items(), key=lambda kv: kv[1], reverse=True) if c >= 2][:5]
    savings = total_income - total_spend
    savings_rate = (savings / total_income) if total_income > 0 else 0.0
    lines = [
        f"Income: ${total_income:.2f}",
        f"Spend: ${total_spend:.2f}",
        f"Savings: ${savings:.2f}",
        f"SavingsRate: {savings_rate:.3f}",
        "TopCategories:" + ", ".join([f"{c} ${v:.2f}" for c, v in top_categories]) if top_categories else "TopCategories:",
        "Recurring:" + ", ".join(recurring) if recurring else "Recurring:",
        f"LargestExpense: ${largest_expense[0]:.2f} {largest_expense[1]}",
    ]
    return "\n".join(lines)


_CACHE: dict[Tuple[str, str], tuple[float, List[Insight]]] = {}
_CACHE_TTL_SECONDS = float(os.getenv("AI_CACHE_TTL", "60"))


def generate_insights_with_gemini(transactions: List[dict], focus: str | None, no_cache: bool = False) -> List[Insight]:
    # Simple cache by normalized summary + focus
    summary = _format_transactions_summary(transactions)
    cache_key = (summary, focus or "*")
    now = time.time()
    cached = _CACHE.get(cache_key)
    if not no_cache and cached and now - cached[0] < _CACHE_TTL_SECONDS:
        return cached[1]
    api_key = os.getenv("GEMINI_API_KEY")
    # Fallback to heuristic insights if no key provided
    if not api_key:
        return heuristic_insights(transactions, focus)

    try:
        import google.generativeai as genai

        genai.configure(api_key=api_key)
        model = genai.GenerativeModel(
            "gemini-1.5-flash",
            generation_config={
                "temperature": 0.6,
                "top_p": 0.9,
            },
        )
        summary = _format_transactions_summary(transactions)
        system_prompt = (
            "You are a senior personal finance analyst. From the DATA, output exactly 3 insights.\n"
            "Rules: (1) No generic advice. (2) At least one insight must reference a specific TopCategory or Recurring merchant found in DATA.\n"
            "(3) Include quantification tied to the figures in DATA (e.g., suggest a % cut and translate it into $/mo).\n"
            "(4) Include at least one timing or automation suggestion.\n"
            "(5) Output only JSON array with objects: title, detail, impact (0..1)."
        )
        if focus:
            system_prompt += f" Focus on {focus}."
        prompt = f"{system_prompt}\n\nDATA\n{summary}"
        resp = model.generate_content(prompt)
        text = resp.text or ""

        # Very tolerant JSON-ish parsing; fallback to heuristic if parsing fails
        import json, re

        json_text_match = re.search(r"\[[\s\S]*\]", text)
        if not json_text_match:
            json_text_match = re.search(r"\{[\s\S]*\}", text)
        if not json_text_match:
            return heuristic_insights(transactions, focus)

        data = json.loads(json_text_match.group(0))
        if isinstance(data, dict):
            data = [data]
        insights: List[Insight] = []
        for item in data[:3]:
            title = item.get("title") or item.get("heading") or "Insight"
            detail = item.get("detail") or item.get("explanation") or ""
            impact = float(item.get("impact") or item.get("impact_score") or 0.5)
            insights.append(Insight(title=title, detail=detail, impact_score=max(0.0, min(1.0, impact))))
        result = insights or heuristic_insights(transactions, focus)
        _CACHE[cache_key] = (now, result)
        return result
    except Exception:
        result = heuristic_insights(transactions, focus)
        _CACHE[cache_key] = (now, result)
        return result


def heuristic_insights(transactions: List[dict], focus: str | None) -> List[Insight]:
    categories = {}
    income = 0.0
    expense = 0.0
    for t in transactions:
        amt = float(t.get("amount", 0))
        if amt > 0:
            income += amt
        else:
            expense += -amt
            cat = t.get("category", "uncategorized")
            categories[cat] = categories.get(cat, 0.0) + (-amt)
    top_cat = max(categories.items(), key=lambda kv: kv[1])[0] if categories else "spending"
    savings_rate = (income - expense) / income if income > 0 else 0.0
    return [
        Insight(
            title="Reduce top category spending",
            detail=f"Your highest spend category is {top_cat}. Set a target to cut it by 10% next month.",
            impact_score=0.7,
        ),
        Insight(
            title="Improve savings rate",
            detail=f"Estimated savings rate is {savings_rate:.0%}. Aim for +5pp by automating transfers after payday.",
            impact_score=0.6,
        ),
        Insight(
            title="Build 3-month emergency fund",
            detail="If not already, set an emergency fund goal equal to 3 months of expenses.",
            impact_score=0.8,
        ),
    ]


def run_scenario(monthly_income: float, monthly_expenses: float, change_income_pct: float, change_expenses_pct: float, months: int):
    baseline_savings = monthly_income - monthly_expenses
    scenario_income = monthly_income * (1.0 + change_income_pct)
    scenario_expenses = monthly_expenses * (1.0 + change_expenses_pct)
    scenario_savings = scenario_income - scenario_expenses
    cumulative = []
    total = 0.0
    for m in range(1, max(1, months) + 1):
        total += scenario_savings
        cumulative.append({"month": m, "projected_savings": round(total, 2)})
    return {
        "baseline_monthly_savings": round(baseline_savings, 2),
        "scenario_monthly_savings": round(scenario_savings, 2),
        "cumulative": cumulative,
    }


