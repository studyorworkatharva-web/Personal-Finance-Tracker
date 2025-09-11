from __future__ import annotations

import os
from typing import List

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .db import Base, engine
from .routes import router as transactions_router


def get_cors_origins() -> List[str]:
	origins = os.getenv("CORS_ORIGINS", "").split(",")
	return [o.strip() for o in origins if o.strip()]


app = FastAPI(title="Transactions Service")

app.add_middleware(
	CORSMiddleware,
	allow_origins=get_cors_origins() or ["*"],
	allow_credentials=True,
	allow_methods=["*"],
	allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
	Base.metadata.create_all(bind=engine)


@app.get("/health")
def health() -> dict:
	return {"status": "ok"}


app.include_router(transactions_router)
