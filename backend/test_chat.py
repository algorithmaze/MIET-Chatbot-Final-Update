import requests
import json

url = "http://127.0.0.1:8000/chat"
payload = {
    "query": "Admission 2026",
    "session_id": "test_session",
    "image_data": None
}

try:
    print(f"Sending request to {url}...")
    response = requests.post(url, json=payload, timeout=30)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2)}")
except Exception as e:
    print(f"Error: {e}")
