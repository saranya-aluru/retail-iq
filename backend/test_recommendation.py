
import pandas as pd

from app.services.preprocessing import (
    clean_retail_data,
    create_baskets,
    create_transaction_matrix
)
from app.algorithms.frequent_patterns import (
    run_apriori,
    run_fpgrowth
)
from app.algorithms.association_rules import (
    generate_association_rules
)
from app.services.recommendation import (
    generate_basket_recommendations,
    discover_product_bundles
)


# 1. Load and preprocess dataset
print("\nLoading dataset...")

df = pd.read_excel("../data/raw/Online Retail.xlsx")
cleaned_df, report = clean_retail_data(df)

baskets = create_baskets(cleaned_df)
transaction_matrix = create_transaction_matrix(baskets)

print("Dataset prepared successfully!")
print("Transactions:", len(baskets))


# 2. Generate frequent itemsets
print("\nRunning FP-Growth...")

frequent_itemsets, execution_time = run_fpgrowth(
    transaction_matrix,
    min_support=0.02,
    max_len=3
)

print("FP-Growth completed!")
print("Execution time:", round(execution_time, 4), "seconds")


# 3. Generate association rules
print("\nGenerating association rules...")

rules = generate_association_rules(
    frequent_itemsets,
    min_confidence=0.5,
    min_lift=1.0
)

print("Rules generated:", len(rules))


# 4. Test basket recommendations
print("\nTESTING BASKET RECOMMENDATIONS")

# Select products from an actual transaction
# sample_basket = list(baskets.iloc[0])
sample_basket = [
    "PINK REGENCY TEACUP AND SAUCER"
]

print("\nSelected basket:")
for product in sample_basket:
    print("-", product)

recommendations = generate_basket_recommendations(
    selected_products=sample_basket,
    rules=rules,
    top_n=5
)

print("\nRecommended products:")

if recommendations:
    for item in recommendations:
        print(item)
else:
    print("No recommendations found for this basket.")


# 5. Test product bundle discovery
print("\nTESTING PRODUCT BUNDLES")

bundles = discover_product_bundles(
    frequent_itemsets,
    min_products=2,
    top_n=10
)

for bundle in bundles:
    print(bundle)


# 6. Final summary
print("\nRECOMMENDATION ENGINE TEST COMPLETED")
print("Total rules:", len(rules))
print("Total recommendations:", len(recommendations))
print("Total bundles:", len(bundles))
