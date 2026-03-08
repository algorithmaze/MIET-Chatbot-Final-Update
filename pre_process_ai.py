import os
import sys

# Add backend to path to import utils
sys.path.append(os.path.join(os.getcwd(), 'backend'))

from utils.knowledge_processor import process_file

pdf_path = 'MIET.pdf'
if os.path.exists(pdf_path):
    print(f"Processing {pdf_path}...")
    try:
        chunks = process_file(pdf_path, clear_existing=True)
        print(f"Success: Processed {chunks} chunks.")
    except Exception as e:
        print(f"Error: {e}")
else:
    print(f"File {pdf_path} not found.")
