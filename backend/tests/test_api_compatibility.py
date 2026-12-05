"""Fast, database-free checks for the existing API integration boundaries."""

import pandas as pd
import pytest
from fastapi import HTTPException

from app import state
from app.algorithms.association_rules import format_rules
from app.routes import analysis, dataset, insights, recommendations, reports, upload


class MemoryUpload:
    def __init__(self, filename, contents):
        self.filename = filename
        self.contents = contents

    async def read(self):
        return self.contents

    async def close(self):
        return None


def _run_immediate_coroutine(coroutine):
    """Run this route's immediate async file operations without an event loop."""
    try:
        coroutine.send(None)
    except StopIteration as complete:
        return complete.value
    raise AssertionError("Upload route unexpectedly yielded during its in-memory test.")


def _set_active_state(monkeypatch):
    monkeypatch.setattr(state, "active_dataset_id", 7)
    monkeypatch.setattr(state, "active_analysis_id", 3)
    monkeypatch.setattr(state, "cleaned_dataset", pd.DataFrame({"Description": ["CUP", "TEA"]}))
    monkeypatch.setattr(state, "cleaning_report", {
        "original_rows": 4,
        "cleaned_rows": 4,
        "removed_rows": 0,
        "unique_transactions": 2,
        "unique_products": 2,
    })
    monkeypatch.setattr(state, "transaction_baskets", pd.Series({"10": ["CUP", "TEA"], "20": ["TEA"]}))
    monkeypatch.setattr(state, "transaction_matrix", pd.DataFrame([[True, True], [False, True]], columns=["CUP", "TEA"]))
    itemsets = pd.DataFrame([
        {"itemsets": frozenset({"TEA"}), "support": 1.0},
        {"itemsets": frozenset({"CUP", "TEA"}), "support": 0.5},
    ])
    rules = pd.DataFrame([
        {
            "antecedents": frozenset({"TEA"}),
            "consequents": frozenset({"CUP"}),
            "support": 0.5,
            "confidence": 0.5,
            "lift": 1.0,
        }
    ])
    monkeypatch.setattr(state, "frequent_itemsets", itemsets)
    monkeypatch.setattr(state, "association_rules", rules)
    monkeypatch.setattr(state, "formatted_rules", format_rules(rules))
    monkeypatch.setattr(state, "analysis_results", {"status": "success"})


def test_upload_response_and_state_change_only_after_persistence(monkeypatch):
    captured = {}

    def persist(filename, report, baskets):
        captured.update(filename=filename, report=report, baskets=baskets)
        return 42

    monkeypatch.setattr(upload, "save_dataset", persist)
    file = MemoryUpload(
        "sales.csv",
        b"InvoiceNo,Description,Quantity,UnitPrice\n"
        b"10,tea,1,2\n10, TEA ,1,2\n10,cup,1,3\n20,tea,1,2\n",
    )
    response = _run_immediate_coroutine(upload.upload_dataset(file))
    assert set(response) == {
        "status", "message", "filename", "encoding", "cleaning_report",
        "transaction_matrix_shape",
    }
    assert response["filename"] == "sales.csv"
    assert response["transaction_matrix_shape"] == [2, 2]
    assert captured["baskets"].loc["10"] == ["CUP", "TEA"]
    assert state.active_dataset_id == 42
    assert state.active_analysis_id is None


def test_upload_persistence_error_keeps_previous_active_dataset(monkeypatch):
    _set_active_state(monkeypatch)
    prior = (state.active_dataset_id, state.cleaned_dataset, state.transaction_matrix)

    def fail(*_args):
        raise upload.PersistenceUnavailable("not connected")

    monkeypatch.setattr(upload, "save_dataset", fail)
    file = MemoryUpload("sales.csv", b"InvoiceNo,Description,Quantity,UnitPrice\n10,tea,1,2\n")
    with pytest.raises(HTTPException) as error:
        _run_immediate_coroutine(upload.upload_dataset(file))
    assert error.value.status_code == 503
    assert state.active_dataset_id == prior[0]
    assert state.cleaned_dataset is prior[1]
    assert state.transaction_matrix is prior[2]


def test_analysis_both_response_and_state_change_only_after_commit(monkeypatch):
    _set_active_state(monkeypatch)
    itemsets = state.frequent_itemsets
    rules = state.association_rules
    monkeypatch.setattr(analysis, "run_apriori", lambda *_args, **_kwargs: (itemsets, 0.01))
    monkeypatch.setattr(analysis, "run_fpgrowth", lambda *_args, **_kwargs: (itemsets, 0.02))
    monkeypatch.setattr(analysis, "generate_association_rules", lambda *_args, **_kwargs: rules)

    def persist(dataset_id, request, results):
        assert dataset_id == 7
        assert request.algorithm == "both"
        assert set(results) == {"apriori", "fpgrowth"}
        assert state.active_analysis_id == 3
        return 99

    monkeypatch.setattr(analysis, "save_analysis", persist)
    response = analysis.run_market_basket_analysis(analysis.AnalysisRequest(algorithm="both"))
    assert set(response) == {"status", "parameters", "primary_algorithm", "results"}
    assert response["primary_algorithm"] == "fpgrowth"
    assert state.active_analysis_id == 99


def test_analysis_persistence_error_keeps_previous_results(monkeypatch):
    _set_active_state(monkeypatch)
    old = (state.active_analysis_id, state.frequent_itemsets, state.analysis_results)
    itemsets, rules = state.frequent_itemsets, state.association_rules
    monkeypatch.setattr(analysis, "run_apriori", lambda *_args, **_kwargs: (itemsets, 0.01))
    monkeypatch.setattr(analysis, "generate_association_rules", lambda *_args, **_kwargs: rules)

    def fail(*_args):
        raise analysis.PersistenceUnavailable("not connected")

    monkeypatch.setattr(analysis, "save_analysis", fail)
    with pytest.raises(HTTPException) as error:
        analysis.run_market_basket_analysis(analysis.AnalysisRequest(algorithm="apriori"))
    assert error.value.status_code == 503
    assert state.active_analysis_id == old[0]
    assert state.frequent_itemsets is old[1]
    assert state.analysis_results is old[2]


def test_existing_dataset_recommendation_bundle_and_report_routes_keep_working(monkeypatch):
    _set_active_state(monkeypatch)
    assert dataset.get_dataset_summary()["summary"]["total_transactions"] == 2
    assert dataset.get_products()["products"] == ["CUP", "TEA"]
    assert analysis.get_frequent_itemsets()["total_itemsets"] == 2
    assert analysis.get_association_rules()["total_rules"] == 1
    basket = recommendations.BasketRecommendationRequest(selected_products=["TEA"])
    assert recommendations.recommend_basket(basket)["status"] == "success"
    assert recommendations.get_product_bundles()["bundle_count"] == 1
    assert reports.export_csv().media_type == "text/csv"
    assert reports.export_excel().media_type.startswith("application/vnd.openxmlformats")
    assert reports.export_pdf().media_type == "application/pdf"


def test_insights_route_keeps_its_response_shape_without_calling_gemini(monkeypatch):
    _set_active_state(monkeypatch)
    monkeypatch.setattr(
        insights,
        "generate_business_insights",
        lambda **_kwargs: {"status": "success", "insights": "Stubbed retailer insight."},
    )
    response = insights.generate_insights()
    assert response["status"] == "success"
    assert response["insights"] == "Stubbed retailer insight."
    assert response["analysis_summary"]["total_transactions"] == 2
