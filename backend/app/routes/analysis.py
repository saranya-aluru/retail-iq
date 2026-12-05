
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app import state

from app.algorithms.frequent_patterns import (
    run_apriori,
    run_fpgrowth
)

from app.algorithms.association_rules import (
    generate_association_rules,
    format_rules
)
from app.services.persistence import PersistenceUnavailable, save_analysis


router = APIRouter(
    prefix="/api/analysis",
    tags=["Market Basket Analysis"]
)


class AnalysisRequest(BaseModel):

    algorithm: Literal["apriori", "fpgrowth", "both"] = "both"

    min_support: float = Field(
        default=0.02,
        gt=0,
        le=1
    )

    min_confidence: float = Field(
        default=0.5,
        gt=0,
        le=1
    )

    min_lift: float = Field(
        default=1.0,
        gt=0
    )

    max_len: int = Field(
        default=3,
        ge=2,
        le=10
    )


@router.post("/run")
def run_market_basket_analysis(request: AnalysisRequest):

    with state.state_lock:
        if state.transaction_matrix is None or state.active_dataset_id is None:
            raise HTTPException(
                status_code=400,
                detail="Upload a dataset before running analysis."
            )
        transaction_matrix = state.transaction_matrix
        dataset_id = state.active_dataset_id

    try:

        results = {}

        # Run Apriori
        if request.algorithm in ["apriori", "both"]:

            itemsets, execution_time = run_apriori(
                transaction_matrix,
                min_support=request.min_support,
                max_len=request.max_len
            )

            rules = generate_association_rules(
                itemsets,
                min_confidence=request.min_confidence,
                min_lift=request.min_lift
            )

            results["apriori"] = {
                "itemsets": itemsets,
                "rules": rules,
                "execution_time": execution_time
            }

        # Run FP-Growth
        if request.algorithm in ["fpgrowth", "both"]:

            itemsets, execution_time = run_fpgrowth(
                transaction_matrix,
                min_support=request.min_support,
                max_len=request.max_len
            )

            rules = generate_association_rules(
                itemsets,
                min_confidence=request.min_confidence,
                min_lift=request.min_lift
            )

            results["fpgrowth"] = {
                "itemsets": itemsets,
                "rules": rules,
                "execution_time": execution_time
            }

        # Choose primary results for downstream endpoints.
        primary_algorithm = (
            "fpgrowth"
            if "fpgrowth" in results
            else "apriori"
        )

        primary = results[primary_algorithm]

        formatted_rules = format_rules(primary["rules"])

        response = {
            "status": "success",
            "parameters": request.model_dump(),
            "primary_algorithm": primary_algorithm,
            "results": {}
        }

        # Convert Pandas data into JSON-compatible values
        for algorithm, result in results.items():

            itemsets = result["itemsets"]
            rules = result["rules"]

            response["results"][algorithm] = {
                "execution_time": round(
                    float(result["execution_time"]), 4
                ),

                "total_itemsets": len(itemsets),
                "total_rules": len(rules),

                "top_itemsets": [
                    {
                        "products": sorted(
                            list(row["itemsets"])
                        ),
                        "support": round(
                            float(row["support"]), 4
                        )
                    }
                    for _, row in itemsets.head(10).iterrows()
                ],

                "top_rules": format_rules(
                    rules.head(10)
                )
            }

        # Store the complete request atomically before switching active results.
        analysis_id = save_analysis(dataset_id, request, results)
        with state.state_lock:
            # The analysis stays linked to the input dataset even if another
            # upload arrived while the algorithms were running.
            if state.active_dataset_id == dataset_id:
                state.active_analysis_id = analysis_id
                state.frequent_itemsets = primary["itemsets"]
                state.association_rules = primary["rules"]
                state.formatted_rules = formatted_rules
                state.analysis_results = response

        return response

    except PersistenceUnavailable:
        raise HTTPException(
            status_code=503,
            detail="Analysis results could not be saved. Check PostgreSQL configuration and connectivity.",
        )

    except Exception as error:

        raise HTTPException(
            status_code=500,
            detail=f"Analysis failed: {str(error)}"
        )


@router.get("/itemsets")
def get_frequent_itemsets():

    if state.frequent_itemsets is None:
        raise HTTPException(
            status_code=404,
            detail="Run Market Basket Analysis first."
        )

    itemsets = state.frequent_itemsets

    return {
        "status": "success",
        "total_itemsets": len(itemsets),

        "itemsets": [
            {
                "products": sorted(
                    list(row["itemsets"])
                ),
                "support": round(
                    float(row["support"]), 4
                )
            }
            for _, row in itemsets.iterrows()
        ]
    }


@router.get("/rules")
def get_association_rules():

    if state.formatted_rules is None:
        raise HTTPException(
            status_code=404,
            detail="Run Market Basket Analysis first."
        )

    return {
        "status": "success",
        "total_rules": len(state.formatted_rules),
        "rules": state.formatted_rules
    }
