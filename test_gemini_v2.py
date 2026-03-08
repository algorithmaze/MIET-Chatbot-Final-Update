import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv(dotenv_path='backend/.env')
api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    print("API Key not found!")
    exit(1)

genai.configure(api_key=api_key)

print(f"Using API Key: {api_key[:10]}...")

try:
    print("\nListing available models:")
    for m in genai.list_models():
        if 'generateContent' in m.supported_generation_methods:
            print(f"- {m.name}")
except Exception as e:
    print(f"Error listing models: {e}")

models_to_test = ['gemini-1.5-flash', 'gemini-1.5-pro', 'gemini-2.0-flash-exp']

for model_name in models_to_test:
    print(f"\nTesting {model_name}...")
    try:
        model = genai.GenerativeModel(model_name)
        response = model.generate_content("Hi")
        print(f"Success: {response.text[:50]}...")
    except Exception as e:
        print(f"Failed: {e}")
