from __future__ import annotations

from typing import Optional

KEYWORDS_TO_CATEGORY = {
	"uber": "Transport",
	"lyft": "Transport",
	"shell": "Fuel",
	"chevron": "Fuel",
	"whole foods": "Groceries",
	"walmart": "Groceries",
	"amazon": "Shopping",
	"starbucks": "Dining",
	"mcdonald": "Dining",
	"salary": "Income",
	"payroll": "Income",
}


def categorize(description: str, amount: float) -> Optional[str]:
	desc = description.lower()
	for keyword, category in KEYWORDS_TO_CATEGORY.items():
		if keyword in desc:
			return category
	# fallback: income if amount > 0, expense unknown otherwise
	if amount > 0:
		return "Income"
	return None
