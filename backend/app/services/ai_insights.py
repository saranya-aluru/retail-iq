
import os
import json

from dotenv import load_dotenv
from google import genai
from google.genai import types


# Load environment variables
load_dotenv()

def _get_client():
    """Create the Gemini client only when a key is configured."""
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        return None
    return genai.Client(
        api_key=api_key,
        http_options=types.HttpOptions(
            timeout=60000,
            retry_options=types.HttpRetryOptions(attempts=1),
        ),
    )


def generate_business_insights(
    association_rules,
    frequent_itemsets,
    top_n=10
):
    """Generate retailer-focused insights from verified results."""

    if not association_rules:
        return {
            "status": "success",
            "insights": "No association rules are available."
        }

    client = _get_client()
    if client is None:
        return {
            "status": "error",
            "message": "Gemini is not configured. Set GEMINI_API_KEY in the backend environment.",
        }

    analysis_data = {
        "association_rules": association_rules[:top_n],
        "frequent_itemsets": frequent_itemsets[:top_n]
    }

    prompt = f"""
You are a professional retail analytics consultant.

Analyze these verified Market Basket Analysis results:

{json.dumps(analysis_data, indent=2)}

Provide:

1. Executive Summary
2. Important Purchasing Patterns
3. Cross-Selling Opportunities
4. Product Bundle Suggestions
5. Product Placement Recommendations
6. Business Recommendations

Rules:
- Only use the supplied products and metrics.
- Never invent statistics or association rules.
- Explain support, confidence and lift accurately.
- Associations do not prove causation.
- Give practical recommendations for retailers.
- Mention limitations when the data is insufficient.

Use clear professional language.
"""

    try:
        print("Connecting to Gemini...")

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt,
            config=types.GenerateContentConfig(
                max_output_tokens=1500
            )
        )

        if not response.text:
            return {
                "status": "error",
                "message": "Gemini returned an empty response."
            }

        return {
            "status": "success",
            "insights": response.text
        }

    except Exception as error:
        return {
            "status": "error",
            "message": f"{type(error).__name__}: {error}"
        }
