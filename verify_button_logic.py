import requests
import sqlite3
import os
import time

API_URL = "http://localhost:8000"
DB_PATH = os.path.join("backend", "database", "admissions.db")

def test_chat(query, session_id):
    print(f"\nUser: {query}")
    response = requests.post(f"{API_URL}/chat", json={
        "query": query,
        "session_id": session_id
    })
    data = response.json()
    print(f"Bot: {data.get('answer')}")
    buttons = [b.get('label') for b in data.get('buttons', [])]
    print(f"Buttons: {buttons}")
    return data

def run_test():
    session_id = f"test_btn_{int(time.time())}"
    
    # Step 1: Admission query without name/phone
    print("\n--- TEST 1: Admission query without profile ---")
    res1 = test_chat("How can I apply for admission?", session_id)
    if "Apply Now 🚀" in [b.get('label') for b in res1.get('buttons', [])]:
        print("FAIL: Apply Now button shown without profile!")
    else:
        print("PASS: Apply Now button correctly hidden.")

    # Step 2: Provide personal details
    print("\n--- TEST 2: Providing profile ---")
    test_chat("My name is Alice and my phone is 1122334455.", session_id)
    
    # Step 3: Admission query WITH profile
    print("\n--- TEST 3: Admission query with profile ---")
    res3 = test_chat("Okay, how can I apply now?", session_id)
    if "Apply Now 🚀" in [b.get('label') for b in res3.get('buttons', [])]:
        print("PASS: Apply Now button shown correctly after profile.")
    else:
        print("FAIL: Apply Now button still hidden even with profile!")

if __name__ == "__main__":
    try:
        run_test()
    except Exception as e:
        print(f"Test failed: {e}")
