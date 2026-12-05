
import pandas as pd
from mlxtend.preprocessing import TransactionEncoder


REQUIRED_COLUMNS = [
    "InvoiceNo",
    "Description",
    "Quantity",
    "UnitPrice",
]


def clean_retail_data(df: pd.DataFrame):
    """Clean and validate retail transaction data."""

    # Validate required columns
    missing_columns = [
        col for col in REQUIRED_COLUMNS
        if col not in df.columns
    ]

    if missing_columns:
        raise ValueError(
            f"Missing required columns: {missing_columns}"
        )

    initial_rows = len(df)
    df = df.copy()

    # Remove missing invoice numbers and product descriptions
    df = df.dropna(
        subset=["InvoiceNo", "Description"]
    )

    # Remove cancelled invoices
    df["InvoiceNo"] = (
        df["InvoiceNo"].astype(str).str.strip()
    )

    df = df[
        ~df["InvoiceNo"].str.upper().str.startswith("C")
    ]

    # Convert quantity and price to numeric
    df["Quantity"] = pd.to_numeric(
        df["Quantity"], errors="coerce"
    )

    df["UnitPrice"] = pd.to_numeric(
        df["UnitPrice"], errors="coerce"
    )

    # Remove invalid quantities and prices
    df = df.dropna(
        subset=["Quantity", "UnitPrice"]
    )

    df = df[
        (df["Quantity"] > 0) &
        (df["UnitPrice"] > 0)
    ]

    # Standardize product descriptions
    df["Description"] = (
        df["Description"]
        .astype(str)
        .str.strip()
        .str.upper()
    )

    df = df[df["Description"] != ""]

    # Calculate total amount per product line
    df["TotalAmount"] = (
        df["Quantity"] * df["UnitPrice"]
    )

    # Generate cleaning report
    report = {
        "original_rows": initial_rows,
        "cleaned_rows": len(df),
        "removed_rows": initial_rows - len(df),
        "unique_transactions": int(
            df["InvoiceNo"].nunique()
        ),
        "unique_products": int(
            df["Description"].nunique()
        ),
    }

    return df, report


def create_baskets(df: pd.DataFrame):
    """Group products into individual shopping baskets."""

    baskets = (
        df.groupby("InvoiceNo")["Description"]
        .apply(lambda products: sorted(set(products)))
    )

    return baskets


def create_transaction_matrix(baskets: pd.Series):
    """Convert shopping baskets into a sparse one-hot matrix."""

    transactions = baskets.tolist()

    encoder = TransactionEncoder()

    encoded_array = encoder.fit(
        transactions
    ).transform(
        transactions,
        sparse=True
    )

    transaction_matrix = pd.DataFrame.sparse.from_spmatrix(
        encoded_array,
        columns=encoder.columns_,
        index=baskets.index
    )

    return transaction_matrix
