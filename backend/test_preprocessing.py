
import pandas as pd

from app.services.preprocessing import (
    clean_retail_data,
    create_baskets,
    create_transaction_matrix,
)


# ---------------------------------
# STEP 1: Load the original dataset
# ---------------------------------

print("Loading retail dataset...")

df = pd.read_excel("../data/raw/Online Retail.xlsx")

print("\nORIGINAL DATASET")
print("Shape:", df.shape)
print(df.head())


# ---------------------------------
# STEP 2: Clean the dataset
# ---------------------------------

print("\nCleaning dataset...")

cleaned_df, report = clean_retail_data(df)

print("\nCLEANING REPORT")

for key, value in report.items():
    print(f"{key}: {value}")


# ---------------------------------
# STEP 3: Create shopping baskets
# ---------------------------------

print("\nCreating shopping baskets...")

baskets = create_baskets(cleaned_df)

print("\nFIRST 5 SHOPPING BASKETS")

for invoice, products in baskets.head().items():
    print(f"\nInvoice {invoice}:")
    print(products)

print("\nTotal baskets:", len(baskets))


# ---------------------------------
# STEP 4: Create transaction matrix
# ---------------------------------

print("\nCreating transaction matrix...")

matrix = create_transaction_matrix(baskets)

print("\nTRANSACTION MATRIX")
print("Matrix shape:", matrix.shape)

print("\nFirst 5 rows:")
print(matrix.head())


# ---------------------------------
# STEP 5: Display final statistics
# ---------------------------------

print("\nFINAL SUMMARY")
print("Total transactions:", matrix.shape[0])
print("Total unique products:", matrix.shape[1])

print("\nPreprocessing completed successfully!")
