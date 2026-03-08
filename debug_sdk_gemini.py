import os
import google.generativeai as genai
from dotenv import load_dotenv

# Load .env
load_dotenv(dotenv_path='backend/.env')
api_key = os.getenv("GOOGLE_API_KEY")

print(f"Testing with API Key: {api_key[:5]}...")
genai.configure(api_key=api_key)

models = ['gemini-1.5-flash', 'gemini-2.0-flash', 'gemini-2.5-flash']

for m in models:
    print(f"\n--- Testing {m} via google-generativeai ---")
    try:
        model = genai.GenerativeModel(m)
        response = model.generate_content("Hi")
        print(f"SUCCESS {m}: {response.text}")
    except Exception as e:
        print(f"ERROR {m}: {e}")
