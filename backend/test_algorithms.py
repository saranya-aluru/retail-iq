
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


# Load dataset
print("Loading dataset...")

df = pd.read_excel("../data/raw/Online Retail.xlsx")

# Clean data
print("Cleaning transactions...")

cleaned_df, report = clean_retail_data(df)

print("Cleaned transactions:", report["cleaned_rows"])

# Create baskets
print("Preparing shopping baskets...")

baskets = create_baskets(cleaned_df)

# Create transaction matrix
print("Creating transaction matrix...")

matrix = create_transaction_matrix(baskets)

print("Matrix shape:", matrix.shape)


# Run Apriori
print("\nRunning Apriori...")

apriori_results, apriori_time = run_apriori(
    matrix,
    min_support=0.02,
    max_len=3
)

print("\nAPRIORI RESULTS")
print(apriori_results.head(10))
print("Frequent itemsets:", len(apriori_results))
print(f"Execution time: {apriori_time:.4f} seconds")


# Run FP-Growth
print("\nRunning FP-Growth...")

fp_results, fp_time = run_fpgrowth(
    matrix,
    min_support=0.02,
    max_len=3
)

print("\nFP-GROWTH RESULTS")
print(fp_results.head(10))
print("Frequent itemsets:", len(fp_results))
print(f"Execution time: {fp_time:.4f} seconds")


# Compare algorithms
print("\nALGORITHM COMPARISON")

comparison = pd.DataFrame({
    "Algorithm": ["Apriori", "FP-Growth"],
    "Frequent Itemsets": [
        len(apriori_results),
        len(fp_results)
    ],
    "Execution Time (seconds)": [
        apriori_time,
        fp_time
    ]
})

print(comparison.to_string(index=False))

print("\nAlgorithm testing completed!")
