"""SQLAlchemy engine and session configuration for PostgreSQL."""

import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker


BACKEND_ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(BACKEND_ENV_FILE)


class Base(DeclarativeBase):
    """Base class shared by all SQLAlchemy models."""


def get_database_url() -> str:
    """Return the configured database URL without exposing its value."""
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise RuntimeError(
            "DATABASE_URL is not configured. Set it in the environment "
            "or backend/.env before starting the database-backed app."
        )
    return database_url


def build_engine(database_url: str | None = None):
    """Build an engine; accepting a URL keeps isolated tests straightforward."""
    return create_engine(database_url or get_database_url(), pool_pre_ping=True)


engine = build_engine() if os.getenv("DATABASE_URL") else None
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)


def database_is_configured() -> bool:
    return engine is not None
