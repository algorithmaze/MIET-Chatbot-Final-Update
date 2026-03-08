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
    print(f"Version: {data.get('version')}")
    return data

def check_leads(session_id):
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    c = conn.cursor()
    c.execute("SELECT * FROM leads WHERE session_id = ?", (session_id,))
    row = c.fetchone()
    conn.close()
    if row:
        print("\n--- Lead Captured in DB ---")
        for key in row.keys():
            print(f"{key}: {row[key]}")
    else:
        print("\n--- No lead found in DB ---")
    return row

def run_test():
    session_id = f"test_lead_{int(time.time())}"
    
    # Step 1: Greeting & Name
    test_chat("Hi, I'm John Doe. My number is 9876543210.", session_id)
    
    # Step 2: Course interest
    test_chat("I want to know about Computer Science courses.", session_id)
    
    # Step 3: Provide marks
    test_chat("I'm from Science group and I got 88% marks.", session_id)
    
    # Check DB
    check_leads(session_id)

if __name__ == "__main__":
    try:
        run_test()
    except Exception as e:
        print(f"Test failed: {e}")
