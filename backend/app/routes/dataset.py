
from fastapi import APIRouter, HTTPException

from app import state


router = APIRouter(
    prefix="/api/dataset",
    tags=["Dataset"]
)


@router.get("/summary")
def get_dataset_summary():

    if state.cleaned_dataset is None:
        raise HTTPException(
            status_code=404,
            detail="No dataset uploaded. Upload a CSV first."
        )

    report = state.cleaning_report

    return {
        "status": "success",
        "summary": {
            "total_transactions": report["unique_transactions"],
            "total_products": report["unique_products"],
            "original_rows": report["original_rows"],
            "cleaned_rows": report["cleaned_rows"],
            "removed_rows": report["removed_rows"],
            "total_baskets": len(state.transaction_baskets),
            "total_product_columns": state.transaction_matrix.shape[1]
        }
    }


@router.get("/products")
def get_products():

    if state.cleaned_dataset is None:
        raise HTTPException(
            status_code=404,
            detail="No dataset uploaded."
        )

    products = sorted(
        state.cleaned_dataset["Description"].unique().tolist()
    )

    return {
        "status": "success",
        "total_products": len(products),
        "products": products
    }
