from __future__ import annotations

import os
from typing import List

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from contextlib import asynccontextmanager

from .db import Base, engine, get_db
from .models import User
from .schemas import UserCreate, UserOut, Token
from .auth import hash_password, verify_password, create_access_token, get_current_user


def get_cors_origins() -> List[str]:
	origins = os.getenv("CORS_ORIGINS", "").split(",")
	return [o.strip() for o in origins if o.strip()]


@asynccontextmanager
async def lifespan(app: FastAPI):
	# Startup
	try:
		print("Starting up Auth Service...")
		print(f"DATABASE_URL: {os.getenv('DATABASE_URL', 'NOT SET')}")
		Base.metadata.create_all(bind=engine)
		print("Database tables created successfully")
	except Exception as e:
		print(f"Startup error: {e}")
		raise
	yield
	# Shutdown (if needed)


app = FastAPI(title="Auth Service", lifespan=lifespan)

app.add_middleware(
	CORSMiddleware,
	allow_origins=get_cors_origins() or ["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)


@app.get("/health")
def health() -> dict:
	return {"status": "ok"}


@app.post("/auth/signup", response_model=UserOut, status_code=status.HTTP_201_CREATED)
def signup(payload: UserCreate, db: Session = Depends(get_db)) -> UserOut:
	existing = db.query(User).filter(User.email == payload.email).first()
	if existing:
		raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Email already registered")
	user = User(email=payload.email, password_hash=hash_password(payload.password))
	db.add(user)
	db.commit()
	db.refresh(user)
	return user


@app.post("/auth/login", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)) -> Token:
	user = db.query(User).filter(User.email == form_data.username).first()
	if not user or not verify_password(form_data.password, user.password_hash):
		raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")
	token = create_access_token({"user_id": user.id, "email": user.email})
	return Token(access_token=token)


@app.get("/auth/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)) -> UserOut:
	return current_user
