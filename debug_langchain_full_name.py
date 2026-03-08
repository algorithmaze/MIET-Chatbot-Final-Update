import os
from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv

# Load .env
load_dotenv(dotenv_path='backend/.env')
api_key = os.getenv("GOOGLE_API_KEY")

print(f"Testing with API Key: {api_key[:5]}...")

models_to_test = [
    "models/gemini-2.0-flash", 
    "models/gemini-2.5-flash"
]

for model in models_to_test:
    print(f"\n--- Testing {model} ---")
    try:
        llm = ChatGoogleGenerativeAI(
            model=model,
            google_api_key=api_key,
            temperature=0
        )
        response = llm.invoke("Hi")
        print(f"SUCCESS {model}: {response.content}")
    except Exception as e:
        print(f"ERROR {model}: {e}")
