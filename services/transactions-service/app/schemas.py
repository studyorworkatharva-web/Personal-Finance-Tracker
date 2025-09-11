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
