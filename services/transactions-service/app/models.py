from __future__ import annotations

from datetime import datetime, date
from sqlalchemy import String, Integer, Date, Float, DateTime, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base


class Transaction(Base):
	__tablename__ = "transactions"

	id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
	user_id: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
	date: Mapped[date] = mapped_column(Date, nullable=False)
	description: Mapped[str] = mapped_column(String(255), nullable=False)
	amount: Mapped[float] = mapped_column(Float, nullable=False)
	category: Mapped[str] = mapped_column(String(100), nullable=True, index=True)
	created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)
