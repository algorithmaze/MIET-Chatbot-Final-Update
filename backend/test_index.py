import os
import time
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_community.vectorstores import FAISS

FAISS_INDEX_PATH = os.path.join("database", "faiss_index")

print("Checking vector store path...")
if os.path.exists(FAISS_INDEX_PATH):
    print(f"Path exists: {FAISS_INDEX_PATH}")
else:
    print(f"Path does NOT exist: {FAISS_INDEX_PATH}")

try:
    print("Loading embeddings...")
    start = time.time()
    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
    print(f"Embeddings loaded in {time.time() - start:.2f}s")
    
    if os.path.exists(FAISS_INDEX_PATH):
        print("Loading vector store...")
        start = time.time()
        vector_store = FAISS.load_local(FAISS_INDEX_PATH, embeddings, allow_dangerous_deserialization=True)
        print(f"Vector store loaded in {time.time() - start:.2f}s")
        
        print("Testing search...")
        res = vector_store.similarity_search("admission", k=1)
        print(f"Search OK: {len(res)} results")
    else:
        print("No index to load.")
except Exception as e:
    print(f"Error: {e}")
