
"""Active application state, restored from PostgreSQL when configured."""

from threading import RLock


state_lock = RLock()
active_dataset_id = None
active_analysis_id = None

dataset = None
cleaned_dataset = None
transaction_baskets = None
transaction_matrix = None
cleaning_report = None

# Market Basket Analysis results
frequent_itemsets = None
association_rules = None
formatted_rules = None
analysis_results = None


def clear_analysis():
    global active_analysis_id
    active_analysis_id = None
    global frequent_itemsets, association_rules, formatted_rules, analysis_results
    frequent_itemsets = None
    association_rules = None
    formatted_rules = None
    analysis_results = None


def clear_all():
    global active_dataset_id, dataset, cleaned_dataset
    global transaction_baskets, transaction_matrix, cleaning_report
    active_dataset_id = None
    dataset = None
    cleaned_dataset = None
    transaction_baskets = None
    transaction_matrix = None
    cleaning_report = None
    clear_analysis()
