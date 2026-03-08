from langchain_huggingface import HuggingFaceEmbeddings
import time

print("Starting embeddings initialization...")
start = time.time()
try:
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    end = time.time()
    print(f"Success! Time taken: {end - start:.2f} seconds")
except Exception as e:
    print(f"Failed: {e}")
