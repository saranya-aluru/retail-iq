
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app import state
from app.services.recommendation import (
    generate_basket_recommendations,
    discover_product_bundles,
)

router = APIRouter(
    prefix="/api/recommendations",
    tags=["Recommendations"]
)


class BasketRecommendationRequest(BaseModel):
    selected_products: list[str] = Field(
        ...,
        min_length=1,
        description="Products currently in the customer's basket"
    )
    top_n: int = Field(default=5, ge=1, le=20)


@router.post("/basket")
def recommend_basket(request: BasketRecommendationRequest):

    if state.association_rules is None:
        raise HTTPException(
            status_code=400,
            detail="Run market basket analysis before requesting recommendations."
        )

    recommendations = generate_basket_recommendations(
        selected_products=request.selected_products,
        rules=state.association_rules,
        top_n=request.top_n
    )

    return {
        "status": "success",
        "selected_products": request.selected_products,
        "recommendation_count": len(recommendations),
        "recommendations": recommendations
    }


@router.get("/bundles")
def get_product_bundles(
    min_products: int = 2,
    top_n: int = 10
):

    if state.frequent_itemsets is None:
        raise HTTPException(
            status_code=400,
            detail="Run market basket analysis before discovering bundles."
        )

    if min_products < 2:
        raise HTTPException(
            status_code=400,
            detail="min_products must be at least 2."
        )

    if not 1 <= top_n <= 50:
        raise HTTPException(
            status_code=400,
            detail="top_n must be between 1 and 50."
        )

    bundles = discover_product_bundles(
        frequent_itemsets=state.frequent_itemsets,
        min_products=min_products,
        top_n=top_n
    )

    return {
        "status": "success",
        "bundle_count": len(bundles),
        "bundles": bundles
    }
