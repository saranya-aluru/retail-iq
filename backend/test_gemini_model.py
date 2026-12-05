
import os
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

client = genai.Client(
    api_key=os.getenv("GEMINI_API_KEY"),
    http_options=types.HttpOptions(
        timeout=30000,
        retry_options=types.HttpRetryOptions(attempts=1)
    )
)

print("Checking Gemini model access...")

try:
    model = client.models.get(
        model="gemini-3.8-flash"
    )

    print("Model access successful!")
    print("Model name:", model.name)
    print("Display name:", model.display_name)

except Exception as error:
    print("Model access failed!")
    print(type(error).__name__, error)
