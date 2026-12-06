"""Small transactional operations for PostgreSQL persistence and restoration."""

import logging
from datetime import datetime, timezone
from itertools import count
from threading import Lock

import pandas as pd
from sqlalchemy import select
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import selectinload

from app.database.config import SessionLocal, database_is_configured
from app.database.models import (
    AnalysisAlgorithmResult,
    AnalysisSession,
    AssociationRule,
    Dataset,
    DatasetTransaction,
    DatasetTransactionProduct,
    FrequentItemset,
)
from app.algorithms.association_rules import format_rules
from app.services.preprocessing import create_transaction_matrix


logger = logging.getLogger(__name__)

# The Render free web service runs as one process but has no durable storage.
# These identifiers let the existing upload/analysis flow work in memory when
# DATABASE_URL is deliberately unset. Data is lost whenever the service restarts.
_memory_dataset_ids = count(1)
_memory_analysis_ids = count(1)
_memory_lock = Lock()
_memory_datasets = {}
_memory_analyses = {}


class PersistenceUnavailable(RuntimeError):
    """Raised when a requested database operation cannot be completed."""


def _new_session():
    if not database_is_configured():
        raise PersistenceUnavailable("Database persistence is not configured.")
    return SessionLocal()


def save_dataset(filename, report, baskets):
    """Save metadata and deduplicated baskets in one transaction."""
    if not database_is_configured():
        with _memory_lock:
            dataset_id = next(_memory_dataset_ids)
            now = datetime.now(timezone.utc)
            _memory_datasets[dataset_id] = {
                "id": dataset_id,
                "filename": filename,
                "upload_timestamp": now,
                "created_at": now,
                "original_rows": int(report["original_rows"]),
                "cleaned_rows": int(report["cleaned_rows"]),
                "removed_rows": int(report["removed_rows"]),
                "unique_transactions": int(report["unique_transactions"]),
                "unique_products": int(report["unique_products"]),
            }
            return dataset_id

    session = _new_session()
    try:
        with session.begin():
            dataset = Dataset(
                filename=filename,
                original_rows=int(report["original_rows"]),
                cleaned_rows=int(report["cleaned_rows"]),
                removed_rows=int(report["removed_rows"]),
                unique_transactions=int(report["unique_transactions"]),
                unique_products=int(report["unique_products"]),
            )
            for transaction_id, products in baskets.items():
                transaction = DatasetTransaction(
                    source_transaction_id=str(transaction_id),
                    products=[
                        DatasetTransactionProduct(product=str(product))
                        for product in sorted(set(products))
                    ],
                )
                dataset.transactions.append(transaction)
            session.add(dataset)
            session.flush()
            dataset_id = dataset.id
        return dataset_id
    except SQLAlchemyError as error:
        logger.error("Dataset persistence failed (%s).", type(error).__name__)
        raise PersistenceUnavailable("Dataset could not be saved to PostgreSQL.") from None
    finally:
        session.close()


def save_analysis(dataset_id, request, results):
    """Persist one request and every algorithm output atomically."""
    if not database_is_configured():
        with _memory_lock:
            if dataset_id not in _memory_datasets:
                raise PersistenceUnavailable("The active dataset no longer exists.")

            analysis_id = next(_memory_analysis_ids)
            serialized_results = {}
            for algorithm, result in results.items():
                itemsets, rules = _algorithm_payload_from_frames(result)
                serialized_results[algorithm] = {
                    "execution_time": float(result["execution_time"]),
                    "itemsets": itemsets,
                    "rules": rules,
                }

            _memory_analyses[analysis_id] = {
                "id": analysis_id,
                "dataset_id": dataset_id,
                "algorithm": request.algorithm,
                "parameters": {
                    "min_support": request.min_support,
                    "min_confidence": request.min_confidence,
                    "min_lift": request.min_lift,
                    "max_len": request.max_len,
                },
                "created_at": datetime.now(timezone.utc),
                "algorithms": [
                    {
                        "algorithm": algorithm,
                        "execution_time": float(payload["execution_time"]),
                        "total_itemsets": len(payload["itemsets"]),
                        "total_rules": len(payload["rules"]),
                    }
                    for algorithm, payload in serialized_results.items()
                ],
                "results": serialized_results,
            }
            return analysis_id

    session = _new_session()
    try:
        with session.begin():
            dataset = session.get(Dataset, dataset_id)
            if dataset is None:
                raise PersistenceUnavailable("The active dataset no longer exists.")

            analysis = AnalysisSession(
                dataset_id=dataset_id,
                algorithm=request.algorithm,
                min_support=request.min_support,
                min_confidence=request.min_confidence,
                min_lift=request.min_lift,
                max_len=request.max_len,
            )
            for algorithm, result in results.items():
                algorithm_result = AnalysisAlgorithmResult(
                    algorithm=algorithm,
                    execution_time=float(result["execution_time"]),
                    itemsets=[
                        FrequentItemset(
                            products=sorted(list(row["itemsets"])),
                            support=float(row["support"]),
                        )
                        for _, row in result["itemsets"].iterrows()
                    ],
                    rules=[
                        AssociationRule(
                            antecedents=sorted(list(row["antecedents"])),
                            consequents=sorted(list(row["consequents"])),
                            support=float(row["support"]),
                            confidence=float(row["confidence"]),
                            lift=float(row["lift"]),
                        )
                        for _, row in result["rules"].iterrows()
                    ],
                )
                analysis.algorithm_results.append(algorithm_result)
            session.add(analysis)
            session.flush()
            analysis_id = analysis.id
        return analysis_id
    except PersistenceUnavailable:
        raise
    except SQLAlchemyError as error:
        logger.error("Analysis persistence failed (%s).", type(error).__name__)
        raise PersistenceUnavailable("Analysis results could not be saved to PostgreSQL.") from None
    finally:
        session.close()


def _algorithm_payload(algorithm_result):
    itemsets = [
        {"products": sorted(row.products), "support": float(row.support)}
        for row in algorithm_result.itemsets
    ]
    rules = [
        {
            "antecedents": row.antecedents,
            "consequents": row.consequents,
            "support": float(row.support),
            "confidence": float(row.confidence),
            "lift": float(row.lift),
        }
        for row in algorithm_result.rules
    ]
    rules.sort(key=lambda row: (row["lift"], row["confidence"], row["support"]), reverse=True)
    return itemsets, rules


def _algorithm_payload_from_frames(result):
    """Convert algorithm DataFrames into plain values for in-memory history."""
    itemsets = [
        {"products": sorted(list(row["itemsets"])), "support": float(row["support"])}
        for _, row in result["itemsets"].iterrows()
    ]
    rules = [
        {
            "antecedents": sorted(list(row["antecedents"])),
            "consequents": sorted(list(row["consequents"])),
            "support": float(row["support"]),
            "confidence": float(row["confidence"]),
            "lift": float(row["lift"]),
        }
        for _, row in result["rules"].iterrows()
    ]
    rules.sort(key=lambda row: (row["lift"], row["confidence"], row["support"]), reverse=True)
    return itemsets, rules


def list_datasets():
    if not database_is_configured():
        with _memory_lock:
            rows = sorted(
                _memory_datasets.values(),
                key=lambda row: (row["created_at"], row["id"]),
                reverse=True,
            )
            return [dict(row) for row in rows]

    session = _new_session()
    try:
        rows = session.scalars(select(Dataset).order_by(Dataset.created_at.desc(), Dataset.id.desc())).all()
        return [
            {
                "id": row.id,
                "filename": row.filename,
                "upload_timestamp": row.upload_timestamp,
                "original_rows": row.original_rows,
                "cleaned_rows": row.cleaned_rows,
                "removed_rows": row.removed_rows,
                "unique_transactions": row.unique_transactions,
                "unique_products": row.unique_products,
                "created_at": row.created_at,
            }
            for row in rows
        ]
    except SQLAlchemyError as error:
        logger.error("Dataset history query failed (%s).", type(error).__name__)
        raise PersistenceUnavailable("Dataset history is temporarily unavailable.") from None
    finally:
        session.close()


def list_analysis_history():
    if not database_is_configured():
        with _memory_lock:
            rows = sorted(
                _memory_analyses.values(),
                key=lambda row: (row["created_at"], row["id"]),
                reverse=True,
            )
            return [
                {
                    "id": row["id"],
                    "dataset_id": row["dataset_id"],
                    "algorithm": row["algorithm"],
                    "parameters": dict(row["parameters"]),
                    "created_at": row["created_at"],
                    "algorithms": [dict(item) for item in row["algorithms"]],
                }
                for row in rows
            ]

    session = _new_session()
    try:
        rows = session.scalars(
            select(AnalysisSession)
            .options(selectinload(AnalysisSession.algorithm_results))
            .order_by(AnalysisSession.created_at.desc(), AnalysisSession.id.desc())
        ).all()
        return [
            {
                "id": row.id,
                "dataset_id": row.dataset_id,
                "algorithm": row.algorithm,
                "parameters": {
                    "min_support": row.min_support,
                    "min_confidence": row.min_confidence,
                    "min_lift": row.min_lift,
                    "max_len": row.max_len,
                },
                "created_at": row.created_at,
                "algorithms": [
                    {
                        "algorithm": result.algorithm,
                        "execution_time": float(result.execution_time),
                        "total_itemsets": len(result.itemsets),
                        "total_rules": len(result.rules),
                    }
                    for result in row.algorithm_results
                ],
            }
            for row in rows
        ]
    except SQLAlchemyError as error:
        logger.error("Analysis history query failed (%s).", type(error).__name__)
        raise PersistenceUnavailable("Analysis history is temporarily unavailable.") from None
    finally:
        session.close()


def get_analysis_results(analysis_id):
    if not database_is_configured():
        with _memory_lock:
            row = _memory_analyses.get(analysis_id)
            if row is None:
                return None
            return {
                "analysis": {key: value for key, value in row.items() if key != "results"},
                "results": {
                    algorithm: {
                        "execution_time": float(payload["execution_time"]),
                        "itemsets": [dict(item) for item in payload["itemsets"]],
                        "rules": [dict(item) for item in payload["rules"]],
                    }
                    for algorithm, payload in row["results"].items()
                },
            }

    session = _new_session()
    try:
        row = session.scalar(
            select(AnalysisSession)
            .where(AnalysisSession.id == analysis_id)
            .options(
                selectinload(AnalysisSession.algorithm_results).selectinload(AnalysisAlgorithmResult.itemsets),
                selectinload(AnalysisSession.algorithm_results).selectinload(AnalysisAlgorithmResult.rules),
            )
        )
        if row is None:
            return None
        return {
            "analysis": row,
            "results": {
                result.algorithm: {
                    "execution_time": float(result.execution_time),
                    "itemsets": _algorithm_payload(result)[0],
                    "rules": _algorithm_payload(result)[1],
                }
                for result in row.algorithm_results
            },
        }
    except SQLAlchemyError as error:
        logger.error("Historical analysis query failed (%s).", type(error).__name__)
        raise PersistenceUnavailable("Historical analysis is temporarily unavailable.") from None
    finally:
        session.close()


def restore_latest_state():
    """Rebuild the active in-memory state from the newest dataset and its own analysis."""
    session = _new_session()
    try:
        dataset = session.scalar(
            select(Dataset)
            .options(selectinload(Dataset.transactions).selectinload(DatasetTransaction.products))
            .order_by(Dataset.created_at.desc(), Dataset.id.desc())
            .limit(1)
        )
        if dataset is None:
            return None

        baskets_data = {
            transaction.source_transaction_id: sorted(product.product for product in transaction.products)
            for transaction in dataset.transactions
        }
        baskets = pd.Series(baskets_data, dtype=object)
        matrix = create_transaction_matrix(baskets)
        product_list = sorted({product for products in baskets_data.values() for product in products})
        cleaned_dataset = pd.DataFrame({"Description": product_list})
        report = {
            "original_rows": dataset.original_rows,
            "cleaned_rows": dataset.cleaned_rows,
            "removed_rows": dataset.removed_rows,
            "unique_transactions": dataset.unique_transactions,
            "unique_products": dataset.unique_products,
        }

        analysis = session.scalar(
            select(AnalysisSession)
            .where(AnalysisSession.dataset_id == dataset.id)
            .options(
                selectinload(AnalysisSession.algorithm_results).selectinload(AnalysisAlgorithmResult.itemsets),
                selectinload(AnalysisSession.algorithm_results).selectinload(AnalysisAlgorithmResult.rules),
            )
            .order_by(AnalysisSession.created_at.desc(), AnalysisSession.id.desc())
            .limit(1)
        )
        active = {
            "dataset_id": dataset.id,
            "cleaned_dataset": cleaned_dataset,
            "transaction_baskets": baskets,
            "transaction_matrix": matrix,
            "cleaning_report": report,
            "analysis_id": None,
            "frequent_itemsets": None,
            "association_rules": None,
            "formatted_rules": None,
            "analysis_results": None,
        }
        if analysis is None:
            return active

        by_algorithm = {result.algorithm: result for result in analysis.algorithm_results}
        primary_name = "fpgrowth" if "fpgrowth" in by_algorithm else "apriori"
        primary = by_algorithm.get(primary_name)
        if primary is None:
            return active

        itemset_rows, rule_rows = _algorithm_payload(primary)
        itemsets = pd.DataFrame(
            [{"itemsets": frozenset(row["products"]), "support": row["support"]} for row in itemset_rows],
            columns=["itemsets", "support"],
        )
        rules = pd.DataFrame(
            [
                {
                    "antecedents": frozenset(row["antecedents"]),
                    "consequents": frozenset(row["consequents"]),
                    "support": row["support"],
                    "confidence": row["confidence"],
                    "lift": row["lift"],
                }
                for row in rule_rows
            ],
            columns=["antecedents", "consequents", "support", "confidence", "lift"],
        )
        formatted_rules = format_rules(rules)
        results_payload = {}
        for name, algorithm_result in by_algorithm.items():
            saved_itemsets, saved_rules = _algorithm_payload(algorithm_result)
            results_payload[name] = {
                "execution_time": round(float(algorithm_result.execution_time), 4),
                "total_itemsets": len(saved_itemsets),
                "total_rules": len(saved_rules),
                "top_itemsets": [
                    {"products": row["products"], "support": round(row["support"], 4)}
                    for row in saved_itemsets[:10]
                ],
                "top_rules": [
                    {
                        "if_customer_buys": row["antecedents"],
                        "recommend": row["consequents"],
                        "support": round(row["support"], 4),
                        "confidence": round(row["confidence"], 4),
                        "lift": round(row["lift"], 4),
                    }
                    for row in saved_rules[:10]
                ],
            }
        active.update({
            "analysis_id": analysis.id,
            "frequent_itemsets": itemsets,
            "association_rules": rules,
            "formatted_rules": formatted_rules,
            "analysis_results": {
                "status": "success",
                "parameters": {
                    "algorithm": analysis.algorithm,
                    "min_support": analysis.min_support,
                    "min_confidence": analysis.min_confidence,
                    "min_lift": analysis.min_lift,
                    "max_len": analysis.max_len,
                },
                "primary_algorithm": primary_name,
                "results": results_payload,
            },
        })
        return active
    except SQLAlchemyError as error:
        logger.error("Startup restoration failed (%s).", type(error).__name__)
        raise PersistenceUnavailable("Saved application state could not be restored.") from None
    finally:
        session.close()
