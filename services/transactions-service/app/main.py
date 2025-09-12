from __future__ import annotations

import os
from typing import List

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .db import Base, engine
from .routes import router as transactions_router


def get_cors_origins() -> List[str]:
	origins = os.getenv("CORS_ORIGINS", "").split(",")
	return [o.strip() for o in origins if o.strip()]


@asynccontextmanager
async def lifespan(app: FastAPI):
	# Startup
	try:
		print("Starting up Transactions Service...")
		print(f"DATABASE_URL: {os.getenv('DATABASE_URL', 'NOT SET')}")
		Base.metadata.create_all(bind=engine)
		print("Database tables created successfully")
	except Exception as e:
		print(f"Startup error: {e}")
		raise
	yield
	# Shutdown (if needed)


app = FastAPI(title="Transactions Service", lifespan=lifespan)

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


app.include_router(transactions_router)
