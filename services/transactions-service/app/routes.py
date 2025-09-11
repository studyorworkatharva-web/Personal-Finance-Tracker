from __future__ import annotations

import csv
import io
from datetime import datetime
from typing import List

from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status, Response
from sqlalchemy.orm import Session

from .db import get_db
from .models import Transaction
from .schemas import TransactionCreate, TransactionUpdate, TransactionOut, CSVUploadResult
from .ml import categorize
from .security import get_current_user_id

router = APIRouter(prefix="/transactions", tags=["transactions"])


@router.get("/", response_model=List[TransactionOut])

def list_transactions(db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> List[TransactionOut]:
	items = db.query(Transaction).filter(Transaction.user_id == user_id).order_by(Transaction.date.desc()).all()
	return items


@router.post("/", response_model=TransactionOut, status_code=status.HTTP_201_CREATED)

def create_transaction(payload: TransactionCreate, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)) -> TransactionOut:
	category = payload.category or categorize(payload.description, payload.amount)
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
			category_final = category or categorize(description, amount)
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
