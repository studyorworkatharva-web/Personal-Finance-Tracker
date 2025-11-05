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


class Goal(Base):
	__tablename__ = "goals"

	id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
	user_id: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
	title: Mapped[str] = mapped_column(String(200), nullable=False)
	target_amount: Mapped[float] = mapped_column(Float, nullable=False)
	current_amount: Mapped[float] = mapped_column(Float, default=0.0, nullable=False)
	deadline: Mapped[date | None] = mapped_column(Date, nullable=True)
	created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)


class InsightRecord(Base):
	__tablename__ = "insights"

	id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
	user_id: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
	title: Mapped[str] = mapped_column(String(255), nullable=False)
	detail: Mapped[str] = mapped_column(String(2000), nullable=False)
	impact_score: Mapped[float] = mapped_column(Float, nullable=False)
	created_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)


class Badge(Base):
	__tablename__ = "badges"

	id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
	user_id: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
	code: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
	title: Mapped[str] = mapped_column(String(200), nullable=False)
	description: Mapped[str] = mapped_column(String(500), nullable=False)
	awarded_at: Mapped[datetime] = mapped_column(DateTime, default=datetime.utcnow, nullable=False)