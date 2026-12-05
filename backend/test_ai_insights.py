
import pandas as pd

from app.services.preprocessing import (
    clean_retail_data,
    create_baskets,
    create_transaction_matrix
)

from app.algorithms.frequent_patterns import run_fpgrowth

from app.algorithms.association_rules import (
    generate_association_rules,
    format_rules
)

from app.services.ai_insights import generate_business_insights


# 1. Load and prepare dataset
print("\nLoading retail dataset...")

df = pd.read_excel("../data/raw/Online Retail.xlsx")

cleaned_df, report = clean_retail_data(df)

baskets = create_baskets(cleaned_df)
transaction_matrix = create_transaction_matrix(baskets)

print("Transactions:", len(baskets))
print("Products:", transaction_matrix.shape[1])


# 2. Run FP-Growth
print("\nRunning FP-Growth...")

frequent_itemsets, execution_time = run_fpgrowth(
    transaction_matrix,
    min_support=0.02,
    max_len=3
)

print("Frequent itemsets:", len(frequent_itemsets))
print("Execution time:", round(execution_time, 3), "seconds")


# 3. Generate association rules
print("\nGenerating association rules...")

rules = generate_association_rules(
    frequent_itemsets,
    min_confidence=0.5,
    min_lift=1.0
)

print("Association rules:", len(rules))


# 4. Format verified results for Gemini
formatted_rules = format_rules(rules)

formatted_itemsets = []

for _, itemset in frequent_itemsets.head(10).iterrows():
    formatted_itemsets.append({
        "products": sorted(list(itemset["itemsets"])),
        "support": round(float(itemset["support"]), 4)
    })


# 5. Generate AI business insights
print("\nSending verified results to Gemini...")
print("Please wait...\n")

result = generate_business_insights(
    association_rules=formatted_rules,
    frequent_itemsets=formatted_itemsets,
    top_n=10
)


# 6. Display results
if result["status"] == "success":

    print("=" * 60)
    print("RETAILIQ - AI BUSINESS INSIGHTS")
    print("=" * 60)

    print(result["insights"])

else:
    print("Gemini API Error:")
    print(result["message"])


print("\nAI INSIGHTS TEST COMPLETED")
