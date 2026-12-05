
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
    generate_association_rules,
    format_rules
)


# Load dataset
print("Loading dataset...")

df = pd.read_excel("../data/raw/Online Retail.xlsx")

# Clean data
print("Cleaning dataset...")

cleaned_df, report = clean_retail_data(df)

# Create baskets
print("Creating shopping baskets...")

baskets = create_baskets(cleaned_df)

# Create transaction matrix
print("Creating transaction matrix...")

matrix = create_transaction_matrix(baskets)

print("Transaction matrix:", matrix.shape)


# Run Apriori
print("\nRunning Apriori...")

apriori_itemsets, apriori_time = run_apriori(
    matrix,
    min_support=0.02,
    max_len=3
)

# Generate Apriori rules
apriori_rules = generate_association_rules(
    apriori_itemsets,
    min_confidence=0.5,
    min_lift=1.0
)

print("\nAPRIORI ASSOCIATION RULES")
print("Total rules:", len(apriori_rules))

if not apriori_rules.empty:
    print(
        apriori_rules[
            ["antecedents", "consequents",
             "support", "confidence", "lift"]
        ].head(10).to_string(index=False)
    )


# Run FP-Growth
print("\nRunning FP-Growth...")

fp_itemsets, fp_time = run_fpgrowth(
    matrix,
    min_support=0.02,
    max_len=3
)

# Generate FP-Growth rules
fp_rules = generate_association_rules(
    fp_itemsets,
    min_confidence=0.5,
    min_lift=1.0
)

print("\nFP-GROWTH ASSOCIATION RULES")
print("Total rules:", len(fp_rules))

if not fp_rules.empty:
    print(
        fp_rules[
            ["antecedents", "consequents",
             "support", "confidence", "lift"]
        ].head(10).to_string(index=False)
    )


# Display readable recommendations
print("\nPRODUCT RECOMMENDATIONS")

recommendations = format_rules(apriori_rules)

for recommendation in recommendations[:10]:
    print(
        f"If customer buys {recommendation['if_customer_buys']}, "
        f"recommend {recommendation['recommend']} | "
        f"Confidence: {recommendation['confidence']} | "
        f"Lift: {recommendation['lift']}"
    )


# Final summary
print("\nASSOCIATION RULE SUMMARY")
print("Apriori rules:", len(apriori_rules))
print("FP-Growth rules:", len(fp_rules))
print("Apriori execution time:", round(apriori_time, 4))
print("FP-Growth execution time:", round(fp_time, 4))

print("\nAssociation rule generation completed!")
