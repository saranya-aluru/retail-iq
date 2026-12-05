"""Integration coverage requiring an explicitly isolated PostgreSQL test DB."""

import os
from types import SimpleNamespace

import pandas as pd
import pytest
from sqlalchemy import create_engine, func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import sessionmaker
from sqlalchemy.engine import make_url
from sqlalchemy import inspect
from alembic import command
from alembic.config import Config

from app import state
from app.database.config import Base
from app.database.models import (
    AnalysisSession,
    Dataset,
    DatasetTransaction,
    DatasetTransactionProduct,
)
from app.routes.history import get_historical_itemsets, get_historical_rules
from app.services import persistence


def _isolated_test_url():
    url_text = os.getenv("TEST_DATABASE_URL")
    if not url_text:
        pytest.skip("Set TEST_DATABASE_URL to a disposable PostgreSQL test database.")
    url = make_url(url_text)
    db_name = (url.database or "").lower()
    if url.get_backend_name() != "postgresql":
        pytest.fail("TEST_DATABASE_URL must use PostgreSQL.")
    if db_name == "retailiq_db" or "test" not in db_name:
        pytest.fail("Refusing database cleanup: TEST_DATABASE_URL must name an isolated *test* database, never retailiq_db.")
    return url


@pytest.fixture
def db(monkeypatch):
    url = _isolated_test_url()
    engine = create_engine(url, pool_pre_ping=True, hide_parameters=True)
    # Destructive schema setup is allowed only after the test-database guard above.
    Base.metadata.drop_all(engine)
    Base.metadata.create_all(engine)
    monkeypatch.setattr(persistence, "SessionLocal", sessionmaker(bind=engine, expire_on_commit=False))
    monkeypatch.setattr(persistence, "database_is_configured", lambda: True)
    yield engine
    Base.metadata.drop_all(engine)
    engine.dispose()


def _save_dataset(filename="basket.csv", products=None):
    products = products or {"100": ["TEA", "TEA", "CUP"], "200": ["TEA"]}
    report = {
        "original_rows": 4,
        "cleaned_rows": 3,
        "removed_rows": 1,
        "unique_transactions": len(products),
        "unique_products": len({item for basket in products.values() for item in basket}),
    }
    return persistence.save_dataset(filename, report, pd.Series(products, dtype=object))


def _save_analysis(dataset_id, algorithm="both"):
    itemsets = pd.DataFrame([
        {"itemsets": frozenset({"TEA"}), "support": 0.75},
        {"itemsets": frozenset({"CUP", "TEA"}), "support": 0.5},
    ])
    rules = pd.DataFrame([
        {
            "antecedents": frozenset({"TEA"}),
            "consequents": frozenset({"CUP"}),
            "support": 0.5,
            "confidence": 0.67,
            "lift": 1.2,
        }
    ])
    request = SimpleNamespace(
        algorithm=algorithm,
        min_support=0.1,
        min_confidence=0.5,
        min_lift=1.0,
        max_len=3,
    )
    results = {
        name: {"execution_time": 0.01, "itemsets": itemsets, "rules": rules}
        for name in (["apriori", "fpgrowth"] if algorithm == "both" else [algorithm])
    }
    return persistence.save_analysis(dataset_id, request, results)


def test_upload_persists_metadata_and_deduplicates_products(db):
    dataset_id = _save_dataset()
    with sessionmaker(bind=db)() as session:
        dataset = session.get(Dataset, dataset_id)
        assert dataset.filename == "basket.csv"
        assert (dataset.original_rows, dataset.cleaned_rows, dataset.removed_rows) == (4, 3, 1)
        assert session.scalar(select(func.count()).select_from(DatasetTransaction)) == 2
        products = session.scalars(select(DatasetTransactionProduct.product)).all()
        assert sorted(products) == ["CUP", "TEA", "TEA"]
        assert len(set(products)) == 2


def test_postgresql_connection_and_model_relationships(db):
    with db.connect() as connection:
        assert connection.exec_driver_sql("SELECT 1").scalar_one() == 1
    assert set(Base.metadata.tables) == {
        "datasets", "dataset_transactions", "dataset_transaction_products",
        "analysis_sessions", "analysis_algorithm_results", "frequent_itemsets",
        "association_rules",
    }
    assert Base.metadata.tables["analysis_sessions"].c.dataset_id.foreign_keys


def test_analysis_stores_both_algorithms_and_history(db):
    dataset_id = _save_dataset()
    first_id = _save_analysis(dataset_id, "both")
    second_id = _save_analysis(dataset_id, "apriori")
    history = persistence.list_analysis_history()
    assert {row["id"] for row in history} == {first_id, second_id}
    saved = persistence.get_analysis_results(first_id)
    assert set(saved["results"]) == {"apriori", "fpgrowth"}
    assert len(saved["results"]["fpgrowth"]["itemsets"]) == 2
    assert saved["results"]["apriori"]["rules"][0]["lift"] == 1.2


def test_restore_uses_latest_dataset_and_its_matching_analysis(db):
    older_dataset = _save_dataset("older.csv")
    _save_analysis(older_dataset, "apriori")
    latest_dataset = _save_dataset("latest.csv", {"900": ["BREAD", "MILK"]})
    latest_analysis = _save_analysis(latest_dataset, "fpgrowth")

    active = persistence.restore_latest_state()
    assert active["dataset_id"] == latest_dataset
    assert active["analysis_id"] == latest_analysis
    assert active["analysis_results"]["primary_algorithm"] == "fpgrowth"
    assert list(active["transaction_baskets"].iloc[0]) == ["BREAD", "MILK"]


def test_latest_dataset_without_analysis_restores_empty_analysis_state(db):
    dataset_id = _save_dataset("analyzed.csv")
    _save_analysis(dataset_id, "apriori")
    latest_dataset = _save_dataset("no-analysis.csv", {"901": ["JUICE"]})

    active = persistence.restore_latest_state()
    assert active["dataset_id"] == latest_dataset
    assert active["analysis_id"] is None
    assert active["frequent_itemsets"] is None
    assert active["association_rules"] is None


def test_empty_database_restores_no_dataset(db):
    assert persistence.restore_latest_state() is None


def test_analysis_result_write_failure_rolls_back_entire_session(db):
    dataset_id = _save_dataset()
    request = SimpleNamespace(
        algorithm="both", min_support=0.1, min_confidence=0.5,
        min_lift=1.0, max_len=3,
    )
    itemsets = pd.DataFrame([{"itemsets": frozenset({"TEA"}), "support": 0.5}])
    valid_rules = pd.DataFrame([{
        "antecedents": frozenset({"TEA"}), "consequents": frozenset({"CUP"}),
        "support": 0.4, "confidence": 0.8, "lift": 1.2,
    }])
    invalid_rules = valid_rules.copy()
    invalid_rules.loc[0, "lift"] = -1.0
    results = {
        "apriori": {"execution_time": 0.01, "itemsets": itemsets, "rules": valid_rules},
        "fpgrowth": {"execution_time": 0.02, "itemsets": itemsets, "rules": invalid_rules},
    }
    with pytest.raises(persistence.PersistenceUnavailable):
        persistence.save_analysis(dataset_id, request, results)
    with sessionmaker(bind=db)() as session:
        assert session.scalar(select(func.count()).select_from(AnalysisSession)) == 0


def test_database_constraints_and_atomic_rollback(db):
    _save_dataset()
    with sessionmaker(bind=db)() as session:
        session.add(DatasetTransaction(dataset_id=999999, source_transaction_id="orphan"))
        with pytest.raises(IntegrityError):
            session.commit()
        session.rollback()

    with sessionmaker(bind=db)() as session:
        dataset = session.scalar(select(Dataset))
        transaction = session.scalar(
            select(DatasetTransaction).where(DatasetTransaction.dataset_id == dataset.id)
        )
        session.add(DatasetTransactionProduct(transaction_id=transaction.id, product="TEA"))
        with pytest.raises(IntegrityError):
            session.commit()
        session.rollback()

    before = persistence.list_datasets()
    with pytest.raises(persistence.PersistenceUnavailable):
        _save_dataset("x" * 256 + ".csv")
    assert len(persistence.list_datasets()) == len(before)


def test_alembic_upgrade_and_downgrade_on_isolated_database(monkeypatch):
    url = _isolated_test_url()
    monkeypatch.setenv("DATABASE_URL", url.render_as_string(hide_password=False))
    engine = create_engine(url, pool_pre_ping=True, hide_parameters=True)
    config = Config("alembic.ini")
    try:
        names = set(inspect(engine).get_table_names())
        if "alembic_version" in names:
            command.downgrade(config, "base")
        Base.metadata.drop_all(engine)
        command.upgrade(config, "head")
        names = set(inspect(engine).get_table_names())
        assert set(Base.metadata.tables).issubset(names)
        command.downgrade(config, "base")
        remaining = set(inspect(engine).get_table_names()) - {"alembic_version"}
        assert not remaining
    finally:
        engine.dispose()


def test_historical_routes_do_not_change_active_state(db):
    dataset_id = _save_dataset()
    analysis_id = _save_analysis(dataset_id, "both")
    state.active_dataset_id = 12345
    state.active_analysis_id = 67890
    before = (state.active_dataset_id, state.active_analysis_id)

    itemsets = get_historical_itemsets(analysis_id)
    rules = get_historical_rules(analysis_id)
    assert itemsets["total_itemsets"] == 4
    assert rules["total_rules"] == 2
    assert (state.active_dataset_id, state.active_analysis_id) == before
