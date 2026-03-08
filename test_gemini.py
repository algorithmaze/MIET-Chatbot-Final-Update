import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv(dotenv_path='backend/.env')
api_key = os.getenv("GOOGLE_API_KEY")

if not api_key:
    print("API Key not found!")
    exit(1)

genai.configure(api_key=api_key)

try:
    print(f"Using API Key: {api_key[:5]}...{api_key[-5:]}")
    model = genai.GenerativeModel('gemini-1.5-flash')
    response = model.generate_content("Hello")
    print("Gemini 1.5 Flash Success:", response.text)
except Exception as e:
    print("Gemini 1.5 Flash Failed:", e)

try:
    model = genai.GenerativeModel('gemini-2.0-flash-exp')
    response = model.generate_content("Hello")
    print("Gemini 2.0 Flash Exp Success:", response.text)
except Exception as e:
    print("Gemini 2.0 Flash Exp Failed:", e)
