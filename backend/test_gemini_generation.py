
import os
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY"),
    http_options=types.HttpOptions(
        timeout=120000,
        retry_options=types.HttpRetryOptions(
            attempts=1
        )
    )
)

print("Testing Gemini 2.5 Flash-Lite...")

try:
    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents="Explain market basket analysis in two sentences.",
        config=types.GenerateContentConfig(
            max_output_tokens=200
        )
    )

    print("\nGEMINI RESPONSE:")
    print(response.text)

    print("\nGeneration successful!")

except Exception as error:
    print("\nGENERATION FAILED")
    print(type(error).__name__, error)
