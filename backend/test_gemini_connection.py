
from dotenv import load_dotenv
from google import genai
from google.genai import types
import os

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

print("Testing Gemini connection...")

try:
    response = client.models.generate_content(
        model="gemini-3.8-flash",
        contents="Explain market basket analysis in two sentences.",
        config=types.GenerateContentConfig(
            max_output_tokens=200
        )
    )

    print("\nGEMINI RESPONSE:")
    print(response.text)

    print("\nGemini connection successful!")

except Exception as error:
    print("\nGEMINI CONNECTION FAILED")
    print(type(error).__name__, error)
