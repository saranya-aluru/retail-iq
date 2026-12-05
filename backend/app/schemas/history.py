"""Response models for dataset and analysis history endpoints."""

from datetime import datetime

from pydantic import BaseModel


class DatasetHistoryItem(BaseModel):
    id: int
    filename: str
    upload_timestamp: datetime
    original_rows: int
    cleaned_rows: int
    removed_rows: int
    unique_transactions: int
    unique_products: int
    created_at: datetime


class DatasetHistoryResponse(BaseModel):
    status: str = "success"
    total_datasets: int
    datasets: list[DatasetHistoryItem]


class AlgorithmHistoryItem(BaseModel):
    algorithm: str
    execution_time: float
    total_itemsets: int
    total_rules: int


class AnalysisParameters(BaseModel):
    min_support: float
    min_confidence: float
    min_lift: float
    max_len: int


class AnalysisHistoryItem(BaseModel):
    id: int
    dataset_id: int
    algorithm: str
    parameters: AnalysisParameters
    created_at: datetime
    algorithms: list[AlgorithmHistoryItem]


class AnalysisHistoryResponse(BaseModel):
    status: str = "success"
    total_analyses: int
    analyses: list[AnalysisHistoryItem]


class HistoricalItemset(BaseModel):
    algorithm: str
    products: list[str]
    support: float


class HistoricalItemsetsResponse(BaseModel):
    status: str = "success"
    total_itemsets: int
    itemsets: list[HistoricalItemset]


class HistoricalRule(BaseModel):
    algorithm: str
    if_customer_buys: list[str]
    recommend: list[str]
    support: float
    confidence: float
    lift: float


class HistoricalRulesResponse(BaseModel):
    status: str = "success"
    total_rules: int
    rules: list[HistoricalRule]
