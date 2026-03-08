import requests
import json

url = "http://127.0.0.1:8000/chat"
payload = {
    "query": "Hello",
    "session_id": "test_session"
}
headers = {
    "Content-Type": "application/json"
}

try:
    response = requests.post(url, data=json.dumps(payload), headers=headers)
    print(f"Status Code: {response.status_code}")
    print(f"Response Body: {response.text}")
except Exception as e:
    print(f"Error: {e}")
