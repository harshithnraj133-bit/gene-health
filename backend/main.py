"""FastAPI entrypoint for GeneBridge AI."""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from api import auth, family, genetics, patients, reports
from database.connection import SessionLocal, init_db
from services.seed_service import seed_initial_data


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize SQLite schema and seed synthetic demo records if empty."""
    init_db()
    db = SessionLocal()
    try:
        seed_initial_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="GeneBridge AI API",
    description=(
        "Educational decision-support prototype for AI-Powered Ancestral Genetic Risk "
        "Assessment and Clinical Decision Support. Not a clinically validated diagnostic system."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(family.router)
app.include_router(genetics.router)
app.include_router(reports.router)


@app.get("/api/health", tags=["System"])
def health_check():
    """Health check endpoint confirming FastAPI and database readiness."""
    return {
        "status": "ok",
        "service": "GeneBridge AI Backend",
        "mode": "academic_prototype",
    }
