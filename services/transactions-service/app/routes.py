from __future__ import annotations

import csv
import io
from datetime import datetime, timedelta
import os
from typing import List, Optional

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status, Response, Header
from sqlalchemy.orm import Session

from .db import get_db
from .models import Transaction, Goal, InsightRecord, Badge
from .schemas import (
	TransactionCreate,
	TransactionUpdate,
	TransactionOut,
	CSVUploadResult,
	GoalCreate,
	GoalUpdate,
	GoalOut,
	InsightOut,
	InsightCreate,
	BadgeOut,
)
from .ml import categorize
from .security import get_current_user_id

router = APIRouter(prefix="/transactions", tags=["transactions"])


@router.get("/", response_model=List[TransactionOut])
def list_transactions(
	db: Session = Depends(get_db),
	user_id: int = Depends(get_current_user_id),
	days: Optional[int] = None,
) -> List[TransactionOut]:
	q = db.query(Transaction).filter(Transaction.user_id == user_id)
	if days and days > 0:
		since = datetime.utcnow().date() - timedelta(days=days)
		q = q.filter(Transaction.date >= since)
	items = q.order_by(Transaction.date.desc()).all()
	return items


@router.post("/", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)


def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> TransactionOut:
	# Auto-categorize expenses only; keep income uncategorized unless provided
	if payload.category is not None:
		category = payload.category
	elif payload.amount < 0:
		category = categorize(payload.description, payload.amount)
	else:
		category = None
	item = Transaction(
		user_id=user_id,
		date=payload.date,
		description=payload.description,
		amount=payload.amount,
		category=category,
	)
	db.add(item)
	db.commit()
	db.refresh(item)
	return item


@router.get("/{transaction_id}", response_model=TransactionOut)

def get_transaction(transaction_id: int, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> TransactionOut:
	item = db.get(Transaction, transaction_id)
	if not item or item.user_id != user_id:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
	return item


@router.put("/{transaction_id}", response_model=TransactionOut)

def update_transaction(transaction_id: int, payload: TransactionUpdate, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> TransactionOut:
	item = db.get(Transaction, transaction_id)
	if not item or item.user_id != user_id:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
	if payload.description is not None:
		item.description = payload.description
	if payload.amount is not None:
		item.amount = payload.amount
	if payload.date is not None:
		item.date = payload.date
	if payload.category is not None:
		item.category = payload.category
	elif item.category is None:
		item.category = categorize(item.description, item.amount)
	db.commit()
	db.refresh(item)
	return item


@router.delete("/{transaction_id}", status_code=status.HTTP_204_NO_CONTENT)

def delete_transaction(transaction_id: int, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> Response:
	item = db.get(Transaction, transaction_id)
	if not item or item.user_id != user_id:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
	db.delete(item)
	db.commit()
	return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/upload-csv", response_model=CSVUploadResult)

def upload_csv(file: UploadFile = File(...), db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> CSVUploadResult:
	content = file.file.read()
	text = content.decode("utf-8")
	reader = csv.DictReader(io.StringIO(text))
	inserted = 0
	skipped = 0
	errors: List[str] = []
	for idx, row in enumerate(reader, start=1):
		try:
			date_str = row.get("date")
			description = row.get("description") or ""
			amount_str = row.get("amount")
			category = row.get("category") or None
			if not date_str or not amount_str or not description:
				skipped += 1
				continue
			amount = float(amount_str)
			parsed_date = datetime.fromisoformat(date_str).date()
			# Only auto-categorize expenses (negative amounts)
			if category:
				category_final = category
			elif amount < 0:
				category_final = categorize(description, amount)
			else:
				category_final = None
			item = Transaction(
				user_id=user_id,
				date=parsed_date,
				description=description,
				amount=amount,
				category=category_final,
			)
			db.add(item)
			inserted += 1
		except Exception as e:  # noqa: BLE001
			errors.append(f"Row {idx}: {e}")
			skipped += 1
	# bulk commit
	db.commit()
	return CSVUploadResult(inserted=inserted, skipped=skipped, errors=errors)


# -------- Goals ---------
goals_router = APIRouter(prefix="/goals", tags=["goals"])


@goals_router.get("/", response_model=List[GoalOut])
def list_goals(db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> List[GoalOut]:
	return db.query(Goal).filter(Goal.user_id == user_id).order_by(Goal.created_at.desc()).all()


@goals_router.post("/", response_model=GoalOut, status_code=status.HTTP_201_CREATED)
def create_goal(payload: GoalCreate, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> GoalOut:
	item = Goal(
		user_id=user_id,
		title=payload.title,
		target_amount=payload.target_amount,
		current_amount=payload.current_amount or 0.0,
		deadline=payload.deadline,
	)
	db.add(item)
	db.commit()
	db.refresh(item)
	return item


@goals_router.put("/{goal_id}", response_model=GoalOut)
def update_goal(goal_id: int, payload: GoalUpdate, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> GoalOut:
	item = db.get(Goal, goal_id)
	if not item or item.user_id != user_id:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
	if payload.title is not None:
		item.title = payload.title
	if payload.target_amount is not None:
		item.target_amount = payload.target_amount
	if payload.current_amount is not None:
		item.current_amount = payload.current_amount
	if payload.deadline is not None:
		item.deadline = payload.deadline
	db.commit()
	db.refresh(item)
	return item


@goals_router.delete("/{goal_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_goal(goal_id: int, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> Response:
	item = db.get(Goal, goal_id)
	if not item or item.user_id != user_id:
		raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Not found")
	db.delete(item)
	db.commit()
	return Response(status_code=status.HTTP_204_NO_CONTENT)


# -------- Insights (storage for worker) ---------
insights_router = APIRouter(prefix="/insights", tags=["insights"])


@insights_router.get("/", response_model=List[InsightOut])
def list_insights(db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> List[InsightOut]:
	return db.query(InsightRecord).filter(InsightRecord.user_id == user_id).order_by(InsightRecord.created_at.desc()).all()


@insights_router.post("/", response_model=List[InsightOut], status_code=status.HTTP_201_CREATED)
def create_insights(
	items: List[InsightCreate],
	db: Session = Depends(get_db),
	user_id: int = Depends(get_current_user_id),
) -> List[InsightOut]:
	created: List[InsightRecord] = []
	for it in items:
		rec = InsightRecord(user_id=user_id, title=it.title, detail=it.detail, impact_score=it.impact_score)
		db.add(rec)
		created.append(rec)
	db.commit()
	for rec in created:
		db.refresh(rec)
	return created


# -------- Badges ---------
badges_router = APIRouter(prefix="/badges", tags=["badges"])


@badges_router.get("/", response_model=List[BadgeOut])
def list_badges(db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> List[BadgeOut]:
	return db.query(Badge).filter(Badge.user_id == user_id).order_by(Badge.awarded_at.desc()).all()


# -------- Internal endpoint for AI/Worker (token-protected) ---------
internal_router = APIRouter(prefix="/internal", tags=["internal"])


@internal_router.get("/transactions", response_model=List[TransactionOut])
def internal_list_transactions(
	db: Session = Depends(get_db),
	user_id: int = 0,
	days: Optional[int] = None,
	x_internal_token: str | None = Header(default=None, alias="x-internal-token"),
) -> List[TransactionOut]:
	token = os.getenv("INTERNAL_API_TOKEN", "")
	if not x_internal_token or x_internal_token != token:
		raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="unauthorized")
	q = db.query(Transaction).filter(Transaction.user_id == user_id)
	if days and days > 0:
		since = datetime.utcnow().date() - timedelta(days=days)
		q = q.filter(Transaction.date >= since)
	return q.order_by(Transaction.date.desc()).all()


@internal_router.post("/insights", response_model=List[InsightOut], status_code=status.HTTP_201_CREATED)
def internal_create_insights(
	user_id: int,
	items: List[InsightCreate],
	db: Session = Depends(get_db),
	x_internal_token: str | None = Header(default=None, alias="x-internal-token"),
) -> List[InsightOut]:
	token = os.getenv("INTERNAL_API_TOKEN", "")
	if not x_internal_token or x_internal_token != token:
		raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="unauthorized")
	created: List[InsightRecord] = []
	for it in items:
		rec = InsightRecord(user_id=user_id, title=it.title, detail=it.detail, impact_score=it.impact_score)
		db.add(rec)
		created.append(rec)
	db.commit()
	for rec in created:
		db.refresh(rec)
	return created


# Include routers
from fastapi import APIRouter as _APIRouter  # avoid shadowing

api = _APIRouter()
api.include_router(router)
api.include_router(goals_router)
api.include_router(insights_router)
api.include_router(badges_router)
api.include_router(internal_router)
