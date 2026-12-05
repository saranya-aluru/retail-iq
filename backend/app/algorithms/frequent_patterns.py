
import time
import pandas as pd

from mlxtend.frequent_patterns import apriori, fpgrowth


def run_apriori(
    transaction_matrix: pd.DataFrame,
    min_support: float = 0.02,
    max_len: int = 3
):
    """Mine frequent itemsets using Apriori."""

    start_time = time.perf_counter()

    itemsets = apriori(
        transaction_matrix,
        min_support=min_support,
        use_colnames=True,
        max_len=max_len
    )

    execution_time = time.perf_counter() - start_time

    itemsets = itemsets.sort_values(
        by="support",
        ascending=False
    ).reset_index(drop=True)

    return itemsets, execution_time


def run_fpgrowth(
    transaction_matrix: pd.DataFrame,
    min_support: float = 0.02,
    max_len: int = 3
):
    """Mine frequent itemsets using FP-Growth."""

    start_time = time.perf_counter()

    itemsets = fpgrowth(
        transaction_matrix,
        min_support=min_support,
        use_colnames=True,
        max_len=max_len
    )

    execution_time = time.perf_counter() - start_time

    itemsets = itemsets.sort_values(
        by="support",
        ascending=False
    ).reset_index(drop=True)

    return itemsets, execution_time
