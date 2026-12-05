
import pandas as pd
from mlxtend.frequent_patterns import association_rules


def generate_association_rules(
    frequent_itemsets: pd.DataFrame,
    min_confidence: float = 0.5,
    min_lift: float = 1.0
):
    """Generate association rules from frequent itemsets."""

    if frequent_itemsets.empty:
        return pd.DataFrame()

    rules = association_rules(
        frequent_itemsets,
        metric="confidence",
        min_threshold=min_confidence
    )

    # Keep only positively associated rules
    rules = rules[
        rules["lift"] >= min_lift
    ].copy()

    # Sort strongest rules first
    rules = rules.sort_values(
        by=["lift", "confidence", "support"],
        ascending=False
    ).reset_index(drop=True)

    return rules


def format_rules(rules: pd.DataFrame):
    """Convert association rules into readable recommendations."""

    formatted_rules = []

    for _, rule in rules.iterrows():

        antecedents = list(rule["antecedents"])
        consequents = list(rule["consequents"])

        formatted_rules.append({
            "if_customer_buys": antecedents,
            "recommend": consequents,
            "support": round(float(rule["support"]), 4),
            "confidence": round(float(rule["confidence"]), 4),
            "lift": round(float(rule["lift"]), 4)
        })

    return formatted_rules
