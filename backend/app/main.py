from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager
import os

from .database import create_db_and_tables
from .config import settings
from .api import captures, procedures, export


@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(
    title="ProcedureForge API",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(captures.router)
app.include_router(procedures.router)
app.include_router(export.router)

if os.path.exists(settings.CAPTURE_DIR):
    app.mount("/captures", StaticFiles(directory=settings.CAPTURE_DIR), name="captures")


@app.get("/")
def root():
    return {"status": "ok", "service": "ProcedureForge API", "version": "1.0.0"}


@app.get("/health")
def health():
    return {"status": "healthy"}
