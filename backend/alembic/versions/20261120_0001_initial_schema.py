"""Create the initial RetailIQ persistence schema.

Revision ID: 20261120_0001
Revises:
Create Date: 2026-11-20
"""

from typing import Sequence, Union

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql


revision: str = "20261120_0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "datasets",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("filename", sa.String(255), nullable=False),
        sa.Column("upload_timestamp", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("original_rows", sa.Integer(), nullable=False),
        sa.Column("cleaned_rows", sa.Integer(), nullable=False),
        sa.Column("removed_rows", sa.Integer(), nullable=False),
        sa.Column("unique_transactions", sa.Integer(), nullable=False),
        sa.Column("unique_products", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("original_rows >= 0", name="ck_datasets_original_rows"),
        sa.CheckConstraint("cleaned_rows >= 0", name="ck_datasets_cleaned_rows"),
        sa.CheckConstraint("removed_rows >= 0", name="ck_datasets_removed_rows"),
        sa.CheckConstraint("unique_transactions >= 0", name="ck_datasets_unique_transactions"),
        sa.CheckConstraint("unique_products >= 0", name="ck_datasets_unique_products"),
    )
    op.create_table(
        "dataset_transactions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("dataset_id", sa.Integer(), sa.ForeignKey("datasets.id", ondelete="CASCADE"), nullable=False),
        sa.Column("source_transaction_id", sa.String(255), nullable=False),
        sa.UniqueConstraint("dataset_id", "source_transaction_id", name="uq_dataset_transactions_source_id"),
    )
    op.create_index("ix_dataset_transactions_dataset_id", "dataset_transactions", ["dataset_id"])
    op.create_table(
        "dataset_transaction_products",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("transaction_id", sa.Integer(), sa.ForeignKey("dataset_transactions.id", ondelete="CASCADE"), nullable=False),
        sa.Column("product", sa.String(500), nullable=False),
        sa.UniqueConstraint("transaction_id", "product", name="uq_transaction_products_product"),
    )
    op.create_index("ix_dataset_transaction_products_transaction_id", "dataset_transaction_products", ["transaction_id"])
    op.create_index("ix_dataset_transaction_products_product", "dataset_transaction_products", ["product"])
    op.create_table(
        "analysis_sessions",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("dataset_id", sa.Integer(), sa.ForeignKey("datasets.id", ondelete="RESTRICT"), nullable=False),
        sa.Column("algorithm", sa.String(16), nullable=False),
        sa.Column("min_support", sa.Float(), nullable=False),
        sa.Column("min_confidence", sa.Float(), nullable=False),
        sa.Column("min_lift", sa.Float(), nullable=False),
        sa.Column("max_len", sa.Integer(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.CheckConstraint("algorithm IN ('apriori', 'fpgrowth', 'both')", name="ck_analysis_sessions_algorithm"),
        sa.CheckConstraint("min_support > 0 AND min_support <= 1", name="ck_analysis_sessions_min_support"),
        sa.CheckConstraint("min_confidence > 0 AND min_confidence <= 1", name="ck_analysis_sessions_min_confidence"),
        sa.CheckConstraint("min_lift > 0", name="ck_analysis_sessions_min_lift"),
        sa.CheckConstraint("max_len >= 2 AND max_len <= 10", name="ck_analysis_sessions_max_len"),
    )
    op.create_index("ix_analysis_sessions_dataset_id", "analysis_sessions", ["dataset_id"])
    op.create_index("ix_analysis_sessions_created_at", "analysis_sessions", ["created_at"])
    op.create_table(
        "analysis_algorithm_results",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("analysis_id", sa.Integer(), sa.ForeignKey("analysis_sessions.id", ondelete="CASCADE"), nullable=False),
        sa.Column("algorithm", sa.String(16), nullable=False),
        sa.Column("execution_time", sa.Float(), nullable=False),
        sa.CheckConstraint("algorithm IN ('apriori', 'fpgrowth')", name="ck_algorithm_results_algorithm"),
        sa.CheckConstraint("execution_time >= 0", name="ck_algorithm_results_execution_time"),
        sa.UniqueConstraint("analysis_id", "algorithm", name="uq_analysis_algorithm_result"),
    )
    op.create_index("ix_analysis_algorithm_results_analysis_id", "analysis_algorithm_results", ["analysis_id"])
    op.create_table(
        "frequent_itemsets",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("algorithm_result_id", sa.Integer(), sa.ForeignKey("analysis_algorithm_results.id", ondelete="CASCADE"), nullable=False),
        sa.Column("products", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("support", sa.Float(), nullable=False),
        sa.CheckConstraint("support >= 0 AND support <= 1", name="ck_frequent_itemsets_support"),
    )
    op.create_index("ix_frequent_itemsets_algorithm_result_id", "frequent_itemsets", ["algorithm_result_id"])
    op.create_table(
        "association_rules",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("algorithm_result_id", sa.Integer(), sa.ForeignKey("analysis_algorithm_results.id", ondelete="CASCADE"), nullable=False),
        sa.Column("antecedents", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("consequents", postgresql.JSONB(astext_type=sa.Text()), nullable=False),
        sa.Column("support", sa.Float(), nullable=False),
        sa.Column("confidence", sa.Float(), nullable=False),
        sa.Column("lift", sa.Float(), nullable=False),
        sa.CheckConstraint("support >= 0 AND support <= 1", name="ck_association_rules_support"),
        sa.CheckConstraint("confidence >= 0 AND confidence <= 1", name="ck_association_rules_confidence"),
        sa.CheckConstraint("lift >= 0", name="ck_association_rules_lift"),
    )
    op.create_index("ix_association_rules_algorithm_result_id", "association_rules", ["algorithm_result_id"])


def downgrade() -> None:
    op.drop_index("ix_association_rules_algorithm_result_id", table_name="association_rules")
    op.drop_table("association_rules")
    op.drop_index("ix_frequent_itemsets_algorithm_result_id", table_name="frequent_itemsets")
    op.drop_table("frequent_itemsets")
    op.drop_index("ix_analysis_algorithm_results_analysis_id", table_name="analysis_algorithm_results")
    op.drop_table("analysis_algorithm_results")
    op.drop_index("ix_analysis_sessions_created_at", table_name="analysis_sessions")
    op.drop_index("ix_analysis_sessions_dataset_id", table_name="analysis_sessions")
    op.drop_table("analysis_sessions")
    op.drop_index("ix_dataset_transaction_products_product", table_name="dataset_transaction_products")
    op.drop_index("ix_dataset_transaction_products_transaction_id", table_name="dataset_transaction_products")
    op.drop_table("dataset_transaction_products")
    op.drop_index("ix_dataset_transactions_dataset_id", table_name="dataset_transactions")
    op.drop_table("dataset_transactions")
    op.drop_table("datasets")
