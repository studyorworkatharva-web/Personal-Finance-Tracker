from __future__ import annotations

from datetime import date, datetime
from typing import Optional, List

from pydantic import BaseModel, Field


class TransactionBase(BaseModel):
	date: date
	description: str
	amount: float
	category: Optional[str] = None


class TransactionCreate(TransactionBase):
	pass


class TransactionUpdate(BaseModel):
	description: Optional[str] = None
	amount: Optional[float] = None
	category: Optional[str] = None
	date: Optional[date] = None


class TransactionOut(TransactionBase):
	id: int
	user_id: int
	created_at: datetime

	class Config:
		from_attributes = True


class CSVUploadResult(BaseModel):
	inserted: int
	skipped: int
	errors: List[str] = Field(default_factory=list)


class GoalBase(BaseModel):
	title: str
	target_amount: float
	current_amount: Optional[float] = 0.0
	deadline: Optional[date] = None


class GoalCreate(GoalBase):
	pass


class GoalUpdate(BaseModel):
	title: Optional[str] = None
	target_amount: Optional[float] = None
	current_amount: Optional[float] = None
	deadline: Optional[date] = None


class GoalOut(GoalBase):
	id: int
	user_id: int
	created_at: datetime

	class Config:
		from_attributes = True


class InsightOut(BaseModel):
	id: int
	user_id: int
	title: str
	detail: str
	impact_score: float
	created_at: datetime

	class Config:
		from_attributes = True


class InsightCreate(BaseModel):
	title: str
	detail: str
	impact_score: float


class BadgeOut(BaseModel):
	id: int
	user_id: int
	code: str
	title: str
	description: str
	awarded_at: datetime

	class Config:
		from_attributes = True