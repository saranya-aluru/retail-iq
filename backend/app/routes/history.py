"""Read-only endpoints for persisted dataset and analysis history."""

from fastapi import APIRouter, HTTPException, Path

from app.schemas.history import (
    AnalysisHistoryResponse,
    DatasetHistoryResponse,
    HistoricalItemsetsResponse,
    HistoricalRulesResponse,
)

from app.services.persistence import (
    PersistenceUnavailable,
    get_analysis_results,
    list_analysis_history,
    list_datasets,
)


router = APIRouter(prefix="/api", tags=["History"])


def _database_error(error: PersistenceUnavailable):
    raise HTTPException(status_code=503, detail=str(error)) from None


@router.get("/datasets", response_model=DatasetHistoryResponse)
def get_datasets():
    try:
        datasets = list_datasets()
        return {"status": "success", "total_datasets": len(datasets), "datasets": datasets}
    except PersistenceUnavailable as error:
        _database_error(error)


@router.get("/analysis/history", response_model=AnalysisHistoryResponse)
def get_analysis_history():
    try:
        history = list_analysis_history()
        return {"status": "success", "total_analyses": len(history), "analyses": history}
    except PersistenceUnavailable as error:
        _database_error(error)


@router.get("/analysis/{analysis_id}/itemsets", response_model=HistoricalItemsetsResponse)
def get_historical_itemsets(analysis_id: int = Path(gt=0)):
    try:
        saved = get_analysis_results(analysis_id)
        if saved is None:
            raise HTTPException(status_code=404, detail="Analysis session not found.")
        results = saved["results"]
        itemsets = [
            {
                "algorithm": algorithm,
                "products": itemset["products"],
                "support": round(itemset["support"], 4),
            }
            for algorithm, result in results.items()
            for itemset in result["itemsets"]
        ]
        return {"status": "success", "total_itemsets": len(itemsets), "itemsets": itemsets}
    except PersistenceUnavailable as error:
        _database_error(error)


@router.get("/analysis/{analysis_id}/rules", response_model=HistoricalRulesResponse)
def get_historical_rules(analysis_id: int = Path(gt=0)):
    try:
        saved = get_analysis_results(analysis_id)
        if saved is None:
            raise HTTPException(status_code=404, detail="Analysis session not found.")
        rules = [
            {
                "algorithm": algorithm,
                "if_customer_buys": rule["antecedents"],
                "recommend": rule["consequents"],
                "support": round(rule["support"], 4),
                "confidence": round(rule["confidence"], 4),
                "lift": round(rule["lift"], 4),
            }
            for algorithm, result in saved["results"].items()
            for rule in result["rules"]
        ]
        return {"status": "success", "total_rules": len(rules), "rules": rules}
    except PersistenceUnavailable as error:
        _database_error(error)
