import os
from langchain_google_genai import ChatGoogleGenerativeAI
from dotenv import load_dotenv

# Load .env
load_dotenv(dotenv_path='backend/.env')
api_key = os.getenv("GOOGLE_API_KEY")

print(f"Testing with API Key: {api_key[:5]}...")

models_to_test = [
    "gemini-2.0-flash", 
    "gemini-2.5-flash", 
    "gemini-pro-latest",
    "gemini-1.5-pro"
]

for model in models_to_test:
    print(f"\n--- Testing {model} ---")
    try:
        # Try with REST transport just in case
        llm = ChatGoogleGenerativeAI(
            model=model,
            google_api_key=api_key,
            temperature=0,
            convert_system_message_to_human=True
        )
        response = llm.invoke("Hi")
        print(f"SUCCESS {model}: {response.content}")
    except Exception as e:
        print(f"ERROR {model}: {e}")
