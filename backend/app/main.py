
from contextlib import asynccontextmanager
import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import (
    upload,
    dataset,
    analysis,
    recommendations,
    insights,
    reports,
)
from app.routes import history
from app import state
from app.database.config import engine, database_is_configured
from app.services.persistence import PersistenceUnavailable, restore_latest_state


logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Restore persisted state when configured; never create schema here."""
    if database_is_configured():
        try:
            active = restore_latest_state()
            with state.state_lock:
                state.clear_all()
            if active is not None:
                with state.state_lock:
                    state.active_dataset_id = active["dataset_id"]
                    state.active_analysis_id = active["analysis_id"]
                    state.dataset = None
                    state.cleaned_dataset = active["cleaned_dataset"]
                    state.transaction_baskets = active["transaction_baskets"]
                    state.transaction_matrix = active["transaction_matrix"]
                    state.cleaning_report = active["cleaning_report"]
                    state.frequent_itemsets = active["frequent_itemsets"]
                    state.association_rules = active["association_rules"]
                    state.formatted_rules = active["formatted_rules"]
                    state.analysis_results = active["analysis_results"]
        except PersistenceUnavailable:
            if engine is not None:
                engine.dispose()
            raise RuntimeError(
                "PostgreSQL is configured but RetailIQ could not restore saved state. "
                "Check database connectivity and run the documented Alembic migration."
            ) from None
    else:
        logger.warning("DATABASE_URL is not configured; starting in in-memory compatibility mode.")
    try:
        yield
    finally:
        if engine is not None:
            engine.dispose()


app = FastAPI(
    title="RetailIQ API",
    description="Market Basket Analysis and Product Recommendation API",
    version="1.0.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://retail-iq-i56o.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(upload.router)
app.include_router(dataset.router)
app.include_router(analysis.router)
app.include_router(recommendations.router)
app.include_router(insights.router)
app.include_router(reports.router)
app.include_router(history.router)


@app.get("/")
def home():
    return {
        "message": "Welcome to RetailIQ API",
        "status": "Running"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }
