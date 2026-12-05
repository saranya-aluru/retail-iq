
from fastapi import APIRouter, HTTPException

from app import state
from app.services.ai_insights import generate_business_insights

router = APIRouter(
    prefix="/api/insights",
    tags=["AI Insights"]
)


@router.post("/generate")
def generate_insights():

    if state.frequent_itemsets is None:
        raise HTTPException(
            status_code=400,
            detail="Please upload a dataset and run market basket analysis first."
        )

    if state.association_rules is None:
        raise HTTPException(
            status_code=400,
            detail="Association rules are not available. Run analysis first."
        )

    try:
        frequent_itemsets = []

        for _, row in state.frequent_itemsets.head(10).iterrows():
            frequent_itemsets.append({
                "products": sorted(list(row["itemsets"])),
                "support": round(float(row["support"]), 4)
            })

        association_rules = state.formatted_rules[:10]

        result = generate_business_insights(
            association_rules=association_rules,
            frequent_itemsets=frequent_itemsets,
            top_n=10
        )

        if result.get("status") != "success":
            raise HTTPException(
                status_code=502,
                detail=result.get(
                    "message",
                    "Gemini failed to generate insights."
                )
            )

        return {
            "status": "success",
            "message": "AI business insights generated successfully.",
            "analysis_summary": {
                "total_transactions": state.cleaning_report[
                    "unique_transactions"
                ],
                "total_products": state.cleaning_report[
                    "unique_products"
                ],
                "frequent_itemsets": len(state.frequent_itemsets),
                "association_rules": len(state.association_rules)
            },
            "insights": result["insights"]
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate AI insights: {str(error)}"
        )
