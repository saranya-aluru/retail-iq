
import io

import pandas as pd

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import landscape, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    PageBreak
)

from app import state
from app.services.recommendation import discover_product_bundles


router = APIRouter(
    prefix="/api/reports",
    tags=["Reports"]
)


def check_analysis():

    if state.frequent_itemsets is None:
        raise HTTPException(
            status_code=400,
            detail="Please upload a dataset and run analysis first."
        )

    if state.association_rules is None:
        raise HTTPException(
            status_code=400,
            detail="Association rules are not available."
        )


def prepare_itemsets():

    records = []

    for _, row in state.frequent_itemsets.iterrows():
        records.append({
            "Products": ", ".join(sorted(list(row["itemsets"]))),
            "Support": round(float(row["support"]), 4)
        })

    return pd.DataFrame(records)


def prepare_rules():

    records = []

    for rule in state.formatted_rules:
        records.append({
            "If Customer Buys": ", ".join(
                rule["if_customer_buys"]
            ),
            "Recommended Products": ", ".join(
                rule["recommend"]
            ),
            "Support": rule["support"],
            "Confidence": rule["confidence"],
            "Lift": rule["lift"]
        })

    return pd.DataFrame(records)


def prepare_bundles():

    bundles = discover_product_bundles(
        frequent_itemsets=state.frequent_itemsets,
        min_products=2,
        top_n=50
    )

    records = []

    for bundle in bundles:
        records.append({
            "Products": ", ".join(bundle["products"]),
            "Support": bundle["support"]
        })

    return pd.DataFrame(records)


def get_summary():

    report = state.cleaning_report or {}

    return [
        ["Metric", "Value"],
        ["Total Transactions", report.get("unique_transactions", 0)],
        ["Unique Products", report.get("unique_products", 0)],
        ["Frequent Itemsets", len(state.frequent_itemsets)],
        ["Association Rules", len(state.association_rules)]
    ]


# CSV EXPORT
@router.get("/csv")
def export_csv():

    check_analysis()

    rules_df = prepare_rules()

    if rules_df.empty:
        raise HTTPException(
            status_code=404,
            detail="No association rules available."
        )

    output = io.StringIO()
    rules_df.to_csv(output, index=False)
    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition":
            "attachment; filename=retailiq_association_rules.csv"
        }
    )


# EXCEL EXPORT
@router.get("/excel")
def export_excel():

    check_analysis()

    itemsets_df = prepare_itemsets()
    rules_df = prepare_rules()
    bundles_df = prepare_bundles()

    summary_df = pd.DataFrame(
        get_summary()[1:],
        columns=["Metric", "Value"]
    )

    output = io.BytesIO()

    with pd.ExcelWriter(
        output,
        engine="openpyxl"
    ) as writer:

        summary_df.to_excel(
            writer,
            sheet_name="Summary",
            index=False
        )

        itemsets_df.to_excel(
            writer,
            sheet_name="Frequent Itemsets",
            index=False
        )

        rules_df.to_excel(
            writer,
            sheet_name="Association Rules",
            index=False
        )

        bundles_df.to_excel(
            writer,
            sheet_name="Product Bundles",
            index=False
        )

    output.seek(0)

    return StreamingResponse(
        output,
        media_type=(
            "application/vnd.openxmlformats-officedocument."
            "spreadsheetml.sheet"
        ),
        headers={
            "Content-Disposition":
            "attachment; filename=retailiq_analysis_report.xlsx"
        }
    )


# PDF EXPORT
@router.get("/pdf")
def export_pdf():

    check_analysis()

    output = io.BytesIO()

    document = SimpleDocTemplate(
        output,
        pagesize=landscape(A4),
        rightMargin=15 * mm,
        leftMargin=15 * mm,
        topMargin=15 * mm,
        bottomMargin=15 * mm
    )

    styles = getSampleStyleSheet()

    title_style = ParagraphStyle(
        "ReportTitle",
        parent=styles["Title"],
        fontSize=24,
        alignment=TA_CENTER,
        textColor=colors.HexColor("#183153"),
        spaceAfter=10
    )

    heading_style = ParagraphStyle(
        "SectionHeading",
        parent=styles["Heading2"],
        textColor=colors.HexColor("#183153"),
        spaceBefore=12,
        spaceAfter=8
    )

    story = []

    # Title
    story.append(
        Paragraph("RetailIQ Analytics Report", title_style)
    )

    story.append(
        Paragraph(
            "Market Basket Analysis for Retail Shopping",
            styles["Normal"]
        )
    )

    story.append(Spacer(1, 15))

    # Summary
    story.append(
        Paragraph("1. Analysis Summary", heading_style)
    )

    summary_table = Table(
        get_summary(),
        colWidths=[90 * mm, 70 * mm]
    )

    summary_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0),
         colors.HexColor("#183153")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("PADDING", (0, 0), (-1, -1), 8),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1),
         [colors.white, colors.HexColor("#EDF2F7")])
    ]))

    story.append(summary_table)

    # Frequent itemsets
    story.append(
        Paragraph("2. Frequent Itemsets", heading_style)
    )

    itemsets_data = [["Products", "Support"]]

    for _, row in state.frequent_itemsets.head(20).iterrows():
        products = ", ".join(sorted(list(row["itemsets"])))

        itemsets_data.append([
            Paragraph(products, styles["BodyText"]),
            round(float(row["support"]), 4)
        ])

    itemsets_table = Table(
        itemsets_data,
        colWidths=[220 * mm, 35 * mm],
        repeatRows=1
    )

    itemsets_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0),
         colors.HexColor("#183153")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.grey),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("PADDING", (0, 0), (-1, -1), 6)
    ]))

    story.append(itemsets_table)

    story.append(PageBreak())

    # Association rules
    story.append(
        Paragraph("3. Association Rules", heading_style)
    )

    rules_data = [[
        "If Customer Buys",
        "Recommended Products",
        "Support",
        "Confidence",
        "Lift"
    ]]

    for rule in state.formatted_rules[:30]:
        rules_data.append([
            Paragraph(
                ", ".join(rule["if_customer_buys"]),
                styles["BodyText"]
            ),
            Paragraph(
                ", ".join(rule["recommend"]),
                styles["BodyText"]
            ),
            rule["support"],
            rule["confidence"],
            rule["lift"]
        ])

    rules_table = Table(
        rules_data,
        colWidths=[
            75 * mm,
            75 * mm,
            30 * mm,
            30 * mm,
            25 * mm
        ],
        repeatRows=1
    )

    rules_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0),
         colors.HexColor("#183153")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.grey),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("PADDING", (0, 0), (-1, -1), 6)
    ]))

    story.append(rules_table)

    # Product bundles
    story.append(
        Paragraph("4. Product Bundles", heading_style)
    )

    bundles = prepare_bundles()

    bundles_data = [["Products", "Support"]]

    for _, row in bundles.iterrows():
        bundles_data.append([
            Paragraph(row["Products"], styles["BodyText"]),
            row["Support"]
        ])

    if len(bundles_data) == 1:
        bundles_data.append(["No bundles available", "-"])

    bundles_table = Table(
        bundles_data,
        colWidths=[220 * mm, 35 * mm],
        repeatRows=1
    )

    bundles_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0),
         colors.HexColor("#183153")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.grey),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("PADDING", (0, 0), (-1, -1), 6)
    ]))

    story.append(bundles_table)

    document.build(story)

    output.seek(0)

    return StreamingResponse(
        output,
        media_type="application/pdf",
        headers={
            "Content-Disposition":
            "attachment; filename=retailiq_analysis_report.pdf"
        }
    )
