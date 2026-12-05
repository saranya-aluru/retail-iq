"""Normalized SQLAlchemy models for datasets and analysis history."""

from datetime import datetime

from sqlalchemy import (
    CheckConstraint, DateTime, Float, ForeignKey, Index, Integer, String,
    UniqueConstraint, func,
)
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.database.config import Base


class Dataset(Base):
    __tablename__ = "datasets"

    id: Mapped[int] = mapped_column(primary_key=True)
    filename: Mapped[str] = mapped_column(String(255), nullable=False)
    upload_timestamp: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )
    original_rows: Mapped[int] = mapped_column(Integer, nullable=False)
    cleaned_rows: Mapped[int] = mapped_column(Integer, nullable=False)
    removed_rows: Mapped[int] = mapped_column(Integer, nullable=False)
    unique_transactions: Mapped[int] = mapped_column(Integer, nullable=False)
    unique_products: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    transactions: Mapped[list["DatasetTransaction"]] = relationship(
        back_populates="dataset", cascade="all, delete-orphan", order_by="DatasetTransaction.id"
    )
    analysis_sessions: Mapped[list["AnalysisSession"]] = relationship(
        back_populates="dataset", passive_deletes=True
    )

    __table_args__ = (
        CheckConstraint("original_rows >= 0", name="ck_datasets_original_rows"),
        CheckConstraint("cleaned_rows >= 0", name="ck_datasets_cleaned_rows"),
        CheckConstraint("removed_rows >= 0", name="ck_datasets_removed_rows"),
        CheckConstraint("unique_transactions >= 0", name="ck_datasets_unique_transactions"),
        CheckConstraint("unique_products >= 0", name="ck_datasets_unique_products"),
    )


class DatasetTransaction(Base):
    __tablename__ = "dataset_transactions"

    id: Mapped[int] = mapped_column(primary_key=True)
    dataset_id: Mapped[int] = mapped_column(
        ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False
    )
    source_transaction_id: Mapped[str] = mapped_column(String(255), nullable=False)

    dataset: Mapped[Dataset] = relationship(back_populates="transactions")
    products: Mapped[list["DatasetTransactionProduct"]] = relationship(
        back_populates="transaction", cascade="all, delete-orphan", order_by="DatasetTransactionProduct.id"
    )

    __table_args__ = (
        UniqueConstraint("dataset_id", "source_transaction_id", name="uq_dataset_transactions_source_id"),
        Index("ix_dataset_transactions_dataset_id", "dataset_id"),
    )


class DatasetTransactionProduct(Base):
    __tablename__ = "dataset_transaction_products"

    id: Mapped[int] = mapped_column(primary_key=True)
    transaction_id: Mapped[int] = mapped_column(
        ForeignKey("dataset_transactions.id", ondelete="CASCADE"), nullable=False
    )
    product: Mapped[str] = mapped_column(String(500), nullable=False)

    transaction: Mapped[DatasetTransaction] = relationship(back_populates="products")

    __table_args__ = (
        UniqueConstraint("transaction_id", "product", name="uq_transaction_products_product"),
        Index("ix_dataset_transaction_products_transaction_id", "transaction_id"),
        Index("ix_dataset_transaction_products_product", "product"),
    )


class AnalysisSession(Base):
    __tablename__ = "analysis_sessions"

    id: Mapped[int] = mapped_column(primary_key=True)
    dataset_id: Mapped[int] = mapped_column(
        ForeignKey("datasets.id", ondelete="RESTRICT"), nullable=False
    )
    algorithm: Mapped[str] = mapped_column(String(16), nullable=False)
    min_support: Mapped[float] = mapped_column(Float, nullable=False)
    min_confidence: Mapped[float] = mapped_column(Float, nullable=False)
    min_lift: Mapped[float] = mapped_column(Float, nullable=False)
    max_len: Mapped[int] = mapped_column(Integer, nullable=False)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), nullable=False, server_default=func.now()
    )

    dataset: Mapped[Dataset] = relationship(back_populates="analysis_sessions")
    algorithm_results: Mapped[list["AnalysisAlgorithmResult"]] = relationship(
        back_populates="analysis_session", cascade="all, delete-orphan", order_by="AnalysisAlgorithmResult.id"
    )

    __table_args__ = (
        CheckConstraint("algorithm IN ('apriori', 'fpgrowth', 'both')", name="ck_analysis_sessions_algorithm"),
        CheckConstraint("min_support > 0 AND min_support <= 1", name="ck_analysis_sessions_min_support"),
        CheckConstraint("min_confidence > 0 AND min_confidence <= 1", name="ck_analysis_sessions_min_confidence"),
        CheckConstraint("min_lift > 0", name="ck_analysis_sessions_min_lift"),
        CheckConstraint("max_len >= 2 AND max_len <= 10", name="ck_analysis_sessions_max_len"),
        Index("ix_analysis_sessions_dataset_id", "dataset_id"),
        Index("ix_analysis_sessions_created_at", "created_at"),
    )


class AnalysisAlgorithmResult(Base):
    __tablename__ = "analysis_algorithm_results"

    id: Mapped[int] = mapped_column(primary_key=True)
    analysis_id: Mapped[int] = mapped_column(
        ForeignKey("analysis_sessions.id", ondelete="CASCADE"), nullable=False
    )
    algorithm: Mapped[str] = mapped_column(String(16), nullable=False)
    execution_time: Mapped[float] = mapped_column(Float, nullable=False)

    analysis_session: Mapped[AnalysisSession] = relationship(back_populates="algorithm_results")
    itemsets: Mapped[list["FrequentItemset"]] = relationship(
        back_populates="algorithm_result", cascade="all, delete-orphan", order_by="FrequentItemset.id"
    )
    rules: Mapped[list["AssociationRule"]] = relationship(
        back_populates="algorithm_result", cascade="all, delete-orphan", order_by="AssociationRule.id"
    )

    __table_args__ = (
        CheckConstraint("algorithm IN ('apriori', 'fpgrowth')", name="ck_algorithm_results_algorithm"),
        CheckConstraint("execution_time >= 0", name="ck_algorithm_results_execution_time"),
        UniqueConstraint("analysis_id", "algorithm", name="uq_analysis_algorithm_result"),
        Index("ix_analysis_algorithm_results_analysis_id", "analysis_id"),
    )


class FrequentItemset(Base):
    __tablename__ = "frequent_itemsets"

    id: Mapped[int] = mapped_column(primary_key=True)
    algorithm_result_id: Mapped[int] = mapped_column(
        ForeignKey("analysis_algorithm_results.id", ondelete="CASCADE"), nullable=False
    )
    products: Mapped[list[str]] = mapped_column(JSONB, nullable=False)
    support: Mapped[float] = mapped_column(Float, nullable=False)

    algorithm_result: Mapped[AnalysisAlgorithmResult] = relationship(back_populates="itemsets")

    __table_args__ = (
        CheckConstraint("support >= 0 AND support <= 1", name="ck_frequent_itemsets_support"),
        Index("ix_frequent_itemsets_algorithm_result_id", "algorithm_result_id"),
    )


class AssociationRule(Base):
    __tablename__ = "association_rules"

    id: Mapped[int] = mapped_column(primary_key=True)
    algorithm_result_id: Mapped[int] = mapped_column(
        ForeignKey("analysis_algorithm_results.id", ondelete="CASCADE"), nullable=False
    )
    antecedents: Mapped[list[str]] = mapped_column(JSONB, nullable=False)
    consequents: Mapped[list[str]] = mapped_column(JSONB, nullable=False)
    support: Mapped[float] = mapped_column(Float, nullable=False)
    confidence: Mapped[float] = mapped_column(Float, nullable=False)
    lift: Mapped[float] = mapped_column(Float, nullable=False)

    algorithm_result: Mapped[AnalysisAlgorithmResult] = relationship(back_populates="rules")

    __table_args__ = (
        CheckConstraint("support >= 0 AND support <= 1", name="ck_association_rules_support"),
        CheckConstraint("confidence >= 0 AND confidence <= 1", name="ck_association_rules_confidence"),
        CheckConstraint("lift >= 0", name="ck_association_rules_lift"),
        Index("ix_association_rules_algorithm_result_id", "algorithm_result_id"),
    )
