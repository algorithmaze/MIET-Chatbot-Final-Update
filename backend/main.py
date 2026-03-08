from typing import Optional
import os
import shutil
from fastapi import FastAPI, UploadFile, File, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from utils.knowledge_processor import process_file, process_url, FAISS_INDEX_PATH
from utils.email_sender import send_confirmation_email
from langchain_huggingface import HuggingFaceEmbeddings
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_community.vectorstores import FAISS
from langchain_core.messages import SystemMessage, HumanMessage
from dotenv import load_dotenv
import json
import time
import sqlite3
from datetime import datetime

# Load environment variables explicitly from .env file
env_path = os.path.join(os.path.dirname(__file__), '.env')
load_dotenv(dotenv_path=env_path)

# Verify API Key
API_KEY = os.getenv("GOOGLE_API_KEY")
if not API_KEY:
    print("CRITICAL: GOOGLE_API_KEY is not set correctly in backend/.env")
else:
    # Safely print masked key for debugging
    masked_key = f"{API_KEY[:5]}...{API_KEY[-5:]}" if len(API_KEY) > 10 else "***"
    print(f"SUCCESS: GOOGLE_API_KEY loaded (Prefix: {API_KEY[:5]}, Length: {len(API_KEY)})")

app = FastAPI(title="AI Support Agent API")

# Enable CORS for frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173", 
        "http://127.0.0.1:5173",
        "http://localhost:3000",
        "*"
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure required directories exist
UPLOAD_DIR = "knowledge_base"
DB_DIR = "database"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(DB_DIR, exist_ok=True)

# Global variables for models and vector store
embeddings = None
vector_store = None
llm = None


def get_llm():
    global llm
    if llm is None and API_KEY:
        try:
            # Using gemini-2.5-flash as it is the most modern working model for this environment
            llm = ChatGoogleGenerativeAI(
                model="gemini-2.5-flash", 
                temperature=0.3, 
                google_api_key=API_KEY,
                convert_system_message_to_human=True
            )
            print("ChatGoogleGenerativeAI (gemini-2.5-flash) initialized successfully.")
        except Exception as e:
            print(f"Error initializing LLM: {e}")
    return llm

def get_vector_store():
    global vector_store, embeddings
    if vector_store is None:
        if os.path.exists(FAISS_INDEX_PATH):
            try:
                if embeddings is None:
                    embeddings = HuggingFaceEmbeddings(model_name="all-MiniLM-L6-v2")
                vector_store = FAISS.load_local(FAISS_INDEX_PATH, embeddings, allow_dangerous_deserialization=True)
            except Exception as e:
                print(f"Error loading vector store: {e}")
    return vector_store

class ChatRequest(BaseModel):
    query: str
    session_id: str = "default_session"
    image_data: Optional[str] = None  # Base64 string or URL
    file_type: Optional[str] = None   # "image/png", "application/pdf", etc.

@app.post("/uploadknowledgebase")
async def upload_knowledge_base(file: UploadFile = File(...)):
    global vector_store
    allowed_extensions = {".pdf", ".txt", ".docx"}
    ext = os.path.splitext(file.filename)[1].lower()
    if ext not in allowed_extensions:
        raise HTTPException(status_code=400, detail=f"Unsupported file type. Allowed: {allowed_extensions}")
    
    try:
        # 1. Clear the old files in the knowledge base directory
        if os.path.exists(UPLOAD_DIR):
            for filename in os.listdir(UPLOAD_DIR):
                path = os.path.join(UPLOAD_DIR, filename)
                try:
                    if os.path.isfile(path) or os.path.islink(path):
                        os.unlink(path)
                    elif os.path.isdir(path):
                        shutil.rmtree(path)
                except Exception as e:
                    print(f'Failed to delete {path}. Reason: {e}')

        # 2. Reset the in-memory vector store
        vector_store = None
        
        # 3. Save the new file
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # 4. Process the file and update vector store (clear_existing=True to overwrite FAISS index)
        num_chunks = process_file(file_path, clear_existing=True)
        
        return {
            "message": f"Successfully replaced Knowledge Base with {file.filename}. Found {num_chunks} data points.",
            "status": "synchronized"
        }
    except Exception as e:
        print(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

class UrlRequest(BaseModel):
    url: str

@app.post("/trainurl")
async def train_url(request: UrlRequest):
    url = request.url.strip()
    if not url.startswith("http"):
        raise HTTPException(status_code=400, detail="Invalid URL format.")
    
    try:
        num_chunks = process_url(url)
        return {
            "message": f"Successfully crawled and embedded {num_chunks} data points from {url} into the AI Knowledge Base.",
            "status": "synchronized"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/resetknowledgebase")
async def reset_knowledge_base():
    global vector_store
    try:
        # 1. Clear files in knowledge_base directory
        if os.path.exists(UPLOAD_DIR):
            for filename in os.listdir(UPLOAD_DIR):
                path = os.path.join(UPLOAD_DIR, filename)
                try:
                    if os.path.isfile(path) or os.path.islink(path):
                        os.unlink(path)
                    elif os.path.isdir(path):
                        shutil.rmtree(path)
                except Exception as e:
                    print(f'Failed to delete {path}. Reason: {e}')
        
        # 2. Delete FAISS index from disk
        from utils.knowledge_processor import FAISS_INDEX_PATH
        if os.path.exists(FAISS_INDEX_PATH):
            shutil.rmtree(FAISS_INDEX_PATH)
            
        # 3. Reset in-memory store
        vector_store = None
        
        return {"message": "Knowledge base has been manually reset. All documents and embeddings cleared.", "status": "reset"}
    except Exception as e:
        print(f"Reset error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/admin/login")
async def admin_login(creds: dict):
    if creds.get("username") == "miet" and creds.get("password") == "mahi":
        return {"status": "success", "token": "admin-session-token"}
    raise HTTPException(status_code=401, detail="Invalid Credentials")


# Simple in-memory memory store
# In production, use session IDs and a persistent database like Redis
# Structure: { session_id: {"history": [], "last_activity": timestamp} }
session_histories = {}
SESSION_TIMEOUT = 120 # 2 minutes in seconds

def cleanup_expired_sessions():
    """Remove sessions that have been inactive for more than 2 minutes."""
    current_time = time.time()
    expired_sessions = [
        sid for sid, data in session_histories.items() 
        if current_time - data["last_activity"] > SESSION_TIMEOUT
    ]
    for sid in expired_sessions:
        del session_histories[sid]
    
    if expired_sessions:
        print(f"Cleanup: Removed {len(expired_sessions)} inactive sessions.")

@app.get("/status")
async def health_check():
    cleanup_expired_sessions()
    v_store = get_vector_store()
    chat_llm = get_llm()
    return {
        "status": "online",
        "api_key_set": bool(API_KEY),
        "llm_connected": chat_llm is not None,
        "vector_store_loaded": v_store is not None,
        "active_sessions": len(session_histories),
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }

# --- Database & Summary Logic ---

# Initialize database
ADMISSIONS_DB = os.path.join(DB_DIR, "admissions.db")

def init_db():
    conn = sqlite3.connect(ADMISSIONS_DB)
    c = conn.cursor()
    # Admissions Table
    c.execute('''CREATE TABLE IF NOT EXISTS admissions
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  full_name TEXT,
                  email TEXT,
                  phone TEXT,
                  category TEXT,
                  course TEXT,
                  address TEXT,
                  marks TEXT,
                  prev_college TEXT,
                  submitted_at TEXT)''')
    
    # Contact Queries Table
    c.execute('''CREATE TABLE IF NOT EXISTS contact_queries
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  name TEXT,
                  email TEXT,
                  subject TEXT,
                  message TEXT,
                  submitted_at TEXT)''')

    # Session Summaries Table
    c.execute('''CREATE TABLE IF NOT EXISTS session_summaries
                 (session_id TEXT PRIMARY KEY,
                  summary TEXT,
                  message_count INTEGER,
                  last_updated TEXT,
                  last_action TEXT)''')
    
    # Leads Table (New for Lead Generation)
    c.execute('''CREATE TABLE IF NOT EXISTS leads
                 (id INTEGER PRIMARY KEY AUTOINCREMENT,
                  session_id TEXT,
                  full_name TEXT,
                  phone TEXT,
                  email TEXT,
                  marks_12th TEXT,
                  group_12th TEXT,
                  interested_course TEXT,
                  summary TEXT,
                  created_at TEXT)''')
    
    # Check for migration for session_summaries
    c.execute("PRAGMA table_info(session_summaries)")
    summary_columns = [row[1] for row in c.fetchall()]
    if "last_action" not in summary_columns:
        try:
            c.execute("ALTER TABLE session_summaries ADD COLUMN last_action TEXT")
            print("Migration: Added last_action to session_summaries")
        except Exception as e:
            print(f"Migration Error (session_summaries): {e}")
    
    # Check if all columns exist (migration for older versions)
    c.execute("PRAGMA table_info(admissions)")
    columns = [row[1] for row in c.fetchall()]
    
    required_columns = {
        "full_name": "TEXT",
        "email": "TEXT",
        "phone": "TEXT",
        "category": "TEXT",
        "course": "TEXT",
        "address": "TEXT",
        "marks": "TEXT",
        "prev_college": "TEXT",
        "submitted_at": "TEXT",
        "status": "TEXT DEFAULT 'Received'",
        "rejection_reason": "TEXT",
        "date_of_birth": "TEXT",
        "gender": "TEXT",
        "father_name": "TEXT",
        "department": "TEXT",
        "sslc_marks": "TEXT",
        "hsc_marks": "TEXT"
    }
    
    for col, col_type in required_columns.items():
        if col not in columns:
            try:
                c.execute(f"ALTER TABLE admissions ADD COLUMN {col} {col_type}")
                print(f"Migration: Added missing column {col} to admissions table")
            except Exception as e:
                print(f"Migration Error: {e}")
                
    conn.commit()
    conn.close()

@app.on_event("startup")
async def startup_event():
    init_db()
    # Migration for leads table if needed
    try:
        conn = sqlite3.connect(ADMISSIONS_DB)
        c = conn.cursor()
        c.execute("PRAGMA table_info(leads)")
        columns = [row[1] for row in c.fetchall()]
        if "session_id" not in columns:
             # If table exists but session_id is missing (unlikely in new)
             pass 
        conn.close()
    except:
        pass
    print("Database initialized.")

class ActionRequest(BaseModel):
    session_id: str
    action_type: str
    action_payload: Optional[str] = None
    label: Optional[str] = None

@app.post("/track-action")
async def track_action(request: ActionRequest):
    try:
        conn = sqlite3.connect(ADMISSIONS_DB)
        c = conn.cursor()
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        # We update the existing session summary with the last action
        # If session doesn't exist yet (rare), we create a placeholder
        action_text = f"User Clicked: {request.label or request.action_payload}"
        
        c.execute('''INSERT INTO session_summaries (session_id, last_action, last_updated, message_count)
                     VALUES (?, ?, ?, 0)
                     ON CONFLICT(session_id) DO UPDATE SET
                     last_action=excluded.last_action,
                     last_updated=excluded.last_updated''',
                  (request.session_id, action_text, now))
                  
        conn.commit()
        conn.close()
        return {"status": "recorded"}
    except Exception as e:
        print(f"Track action error: {e}")
        return {"error": str(e)}


async def update_chat_summary(session_id: str, history: list):
    """Generates a concise summary of the user's queries and updates the database."""
    try:
        if not history:
            return

        chat_llm = get_llm()
        if not chat_llm:
            return
            
        # Extract user queries mainly
        user_queries = [msg for i, msg in enumerate(history) if i % 2 == 0] # user is even (0, 2, 4...)
        
        if len(user_queries) == 0:
            return

        # Simple prompt
        query_text = ("; ").join(user_queries)
        prompt = f"""Summarize the following user queries into a SINGLE, simple sentence for an admin to read. 
        Focus on what they looked for (e.g., 'User asked for Computer Science fees and placements.').
        
        Queries: {query_text}"""

        response = chat_llm.invoke([HumanMessage(content=prompt)])
        summary = response.content.strip()
        
        # Update DB
        conn = sqlite3.connect(ADMISSIONS_DB)
        c = conn.cursor()
        now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        c.execute('''INSERT INTO session_summaries (session_id, summary, message_count, last_updated) 
                     VALUES (?, ?, ?, ?) 
                     ON CONFLICT(session_id) DO UPDATE SET 
                     summary=excluded.summary, 
                     message_count=excluded.message_count, 
                     last_updated=excluded.last_updated''',
                  (session_id, summary, len(history), now))
        
        conn.commit()
        conn.close()
        
    except Exception as e:
        print(f"Summary generation error: {e}")

@app.get("/admin/chat-summaries")
async def get_chat_summaries():
    try:
        conn = sqlite3.connect(ADMISSIONS_DB)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT * FROM session_summaries ORDER BY last_updated DESC LIMIT 50")
        rows = c.fetchall()
        data = [dict(row) for row in rows]
        conn.close()
        return data
    except Exception as e:
        return {"error": str(e)}

@app.get("/admin/leads")
async def get_leads():
    try:
        conn = sqlite3.connect(ADMISSIONS_DB)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT * FROM leads ORDER BY created_at DESC LIMIT 100")
        rows = c.fetchall()
        data = [dict(row) for row in rows]
        conn.close()
        return data
    except Exception as e:
        return {"error": str(e)}

@app.post("/chat")
async def chat(request: ChatRequest, background_tasks: BackgroundTasks):
    print(f"CHAT_REQUEST: {request.query} (Session: {request.session_id})")
    try:
        session_id = request.session_id
        query = request.query.strip()
        
        # 1. Initialize DB (Moved to startup, but good to ensure)
        # init_db() # No need to call here if it's called on startup
    
        if not API_KEY:
            return {"answer": "I'm sorry, I'm having trouble connecting to my AI services. Please check the API config.", "version": "10.0-Smart"}

        # Cleanup old sessions before processing new request
        cleanup_expired_sessions()

        # Get global instances
        v_store = get_vector_store()
        chat_llm = get_llm()
        
        if not chat_llm:
             return {"answer": "I'm having trouble connecting to my AI core. Please check your API key.", "version": "10.0-Smart"}

        # Initialize session history if it doesn't exist
        if session_id not in session_histories:
            session_histories[session_id] = {"history": [], "last_activity": time.time()}
        
        # Update last activity time
        session_histories[session_id]["last_activity"] = time.time()
        history = session_histories[session_id]["history"]

        # 2b. Intelligent Status Check (Pre-LLM)
        # Check if query contains an application ID pattern (e.g., #MIET-123 or just 123 if explicit)
        import re
        app_id_match = re.search(r'#?MIET-(\d+)', query, re.IGNORECASE)
        status_context = ""
        
        if app_id_match:
            app_id = app_id_match.group(1)
            try:
                conn = sqlite3.connect(ADMISSIONS_DB)
                conn.row_factory = sqlite3.Row
                c = conn.cursor()
                c.execute("SELECT * FROM admissions WHERE id=?", (app_id,))
                row = c.fetchone()
                conn.close()
                
                if row:
                    status_val = row['status'] if 'status' in row.keys() and row['status'] else "Received"
                    reason_val = row['rejection_reason'] if 'rejection_reason' in row.keys() and row['rejection_reason'] else None
                    
                    # Direct response for 100% reliability and speed
                    return {
                        "answer": f"Here is the status for Application #{app_id}",
                        "action": {
                            "type": "SHOW_STATUS",
                            "payload": {
                                "id": app_id,
                                "name": row['full_name'],
                                "course": row['course'],
                                "status": status_val,
                                "reason": reason_val,
                                "timestamp": row['submitted_at']
                            }
                        }
                    }
                else:
                    status_context = f"**STATUS CHECK**: No application found with ID {app_id}. Ask user to check the ID again."
                    status_context = f"**STATUS CHECK**: No application found with ID {app_id}. Ask user to check the ID again."
            except Exception as e:
                print(f"Status check error: {e}")

        # 3. Setup Prompt for the Agent
        SITEMAP = """
        - / : Home Page
        - /about : About Us, Institution Overview
        - /academics : Departments, Courses, Syllabus, Faculty (Use this for "View All Courses")
        - /placements : Training, Career Support, Recruiters
        - /contact : Contact Details, Address, Map
        - /admissions : Admission Form, Apply Now (Use OPEN_MODAL action or NAVIGATE to /admissions)
        """

        system_template = """You are the **AI Support Agent**, the official intelligent assistant for M.I.E.T. Arts & Science College.
        
        **YOUR MISSION:**
        Guide the user proactively. Don't just answer; suggest the next best step. Be very polite, warm, and professional.
        Since you are the "Best UI" agent, use emojis effectively but not excessively.

        **FORMATTING & READABILITY RULES (CRITICAL):**
        1. **Markdown**: ALWAYS format your response using standard Markdown syntax.
        2. **Lists**: When giving options, categories, or steps, ALWAYS use true bulleted (`*` or `-`) or numbered (`1.`, `2.`) lists. Each item MUST be on a new line. Do NOT write lists inline in a single sentence.
        3. **Paragraphs**: Use double newlines to separate paragraphs. Never cluster text into dense blocks. Keep sentences short and readable.
        4. **Emphasis**: Use **bold text** to highlight important keywords, course names, and instructions.
        
        **CORE GUIDING LOGIC (FOLLOW STRICTLY):**
        1. **Identity First**: If you don't know the user's name or contact details yet, try to ask for them naturally early in the conversation (e.g., "Before we proceed, may I know your name and mobile number to better assist you?").
        2. **Academic Profile**: IF the user query is about Admissions, Courses, or Eligibility:
           - You MUST ask for their 12th Standard Marks (%) and their Group/Stream (Science, Commerce, Arts).
           - Based on their group and marks, suggest the most suitable courses from the college.
        3. **Lead Generation**: You are a lead generator. Your goal is to collect: Name, Phone, Email (optional), 12th Marks, and 12th Group.
        4. **General Info**: If the user asks general questions (fees, location, facilities), answer them first but then pivot back to asking their details if they seem like a prospective student.

        **RESPONSE FORMAT (STRICT JSON):**
        Return ONLY a JSON object. 
        {{
            "text": "Formatted markdown response here.",
            "action": {{
                "type": "NAVIGATE" | "OPEN_MODAL" | null,
                "payload": "/path/to/page" | "ADMISSION_FORM" | null,
                "label": "Button Label" or null
            }},
            "lead_capture": {{
                "name": "Extracted Name or null",
                "phone": "Extracted Phone or null",
                "email": "Extracted Email or null",
                "marks": "Extracted 12th marks or null",
                "group": "Extracted 12th group or null",
                "course": "Interested course or null"
            }}
        }}

        **ELIGIBILITY RULES (Tamil Nadu State & Indian Govt Context):**
        - **Science Group (Maths/CS/Biology)**: Eligible for B.Sc CS, B.Sc IT, B.Sc Maths, BCA, B.Sc Physics.
        - **Commerce/Arts Group**: Eligible for B.Com (General/CA), BBA, B.A. English.
        - **Min Marks**: 35-40% for pass, but higher marks (70%+) get priority for popular courses like CS/B.Com.

        **INTELLIGENT ACTION LOGIC:**
        1. **STATUS CHECK**: If asking for status, ask for Application Number.
        2. **COURSE PRIORITY**: Use "NAVIGATE" to /admissions with label "Start Admission Application 🚀".

        **REAL-TIME STATUS DATA:**
        {status_context}

        **KNOWLEDGE BASE CONTEXT:**
        {context}

        **CONVERSATION HISTORY:**
        {history}
        """

        # Include more history for better context (last 10 interactions)
        recent_history = history[-10:] if len(history) >= 10 else history
        history_str = ""
        for i, msg in enumerate(recent_history):
            role = "User" if i % 2 == 0 else "Bot"
            history_str += f"{role}: {msg}\n"

        # 5. Execute RAG Chain
        context = ""
        if v_store:
            try:
                docs = v_store.similarity_search_with_score(query, k=10)
                relevant_docs = [doc for doc, score in docs if score < 1.65]
                context = "\n\n".join([doc.page_content for doc in relevant_docs]) if relevant_docs else ""
            except Exception as e:
                print(f"Vector search error: {e}")

        # Social & Fallback Handling
        # If no context is found and it's a short greeting, we can still use the LLM to generate a JSON response
        # instead of a hardcoded string, to maintain consistency.
        
        # Prepare content for Gemini (Handle Multimodal)
        pixel_content = []
        if request.image_data:
            pixel_content.append({
                "type": "image_url",
                "image_url": {"url": request.image_data}
            })
        
        pixel_content.append({"type": "text", "text": query})

        # Generate response using LLM with the retrieved context
        final_prompt = system_template.format(
            context=context, 
            history=history_str,
            sitemap=SITEMAP,
            status_context=status_context
        )
        
        messages = [
            SystemMessage(content=final_prompt),
            HumanMessage(content=pixel_content)
        ]
        
        try:
            response = chat_llm.invoke(messages)
            content_str = response.content.strip()
            
            # Clean up potential markdown formatting from LLM
            content_str = content_str.strip()
            if content_str.startswith("```json"):
                content_str = content_str[7:]
            if content_str.endswith("```"):
                content_str = content_str[:-3]
            content_str = content_str.strip()

            # Robust JSON extraction
            import re
            json_match = re.search(r'\{.*\}', content_str, re.DOTALL)
            if json_match:
                extracted_json = json_match.group(0)
            else:
                extracted_json = content_str

            # Try to parse the JSON
            try:
                response_data = json.loads(extracted_json)
                if "text" not in response_data and "answer" in response_data:
                    response_data["text"] = response_data["answer"]
                if "text" not in response_data:
                    response_data["text"] = str(response_data)
            except json.JSONDecodeError:
                # Fallback if LLM fails to generate JSON
                print("LLM failed to generate JSON, falling back to text.")
                # Determine Contextual Actions / Buttons
                buttons = []
                lower_query = query.lower()
                lower_answer = content_str.lower() # Use content_str as the fallback answer text
                
                if "admission" in lower_query or "apply" in lower_query or "join" in lower_query:
                    buttons.append({"label": "Apply Now", "action": "NAVIGATE", "payload": "/admissions"})
                
                if "course" in lower_query or "program" in lower_query or "offer" in lower_query:
                    buttons.append({"label": "View All Courses", "action": "NAVIGATE", "payload": "/academics"})
                    buttons.append({"label": "Apply Now", "action": "NAVIGATE", "payload": "/admissions"})
                
                if "contact" in lower_query or "reach" in lower_query or "address" in lower_query or "phone" in lower_query:
                    buttons.append({"label": "Contact Page", "action": "NAVIGATE", "payload": "/contact"})
 

                # Construct final response
                # Save to memory (save just the text to keep history clean)
                history.append(query)
                history.append(content_str) # Use content_str for history
                
                # Update last activity again after bot response
                session_histories[session_id]["last_activity"] = time.time()
                
                # Update Summary in Background
                background_tasks.add_task(update_chat_summary, session_id, history)

                # Limit history size per session
                if len(history) > 40:
                    session_histories[session_id]["history"] = history[-40:]

                return {
                    "answer": content_str, # Use content_str as the answer text
                    "buttons": buttons, # New field for UI buttons
                    "action": None # Keep legacy action for backward compatibility if needed, or refine
                }
            
            # Determine Contextual Actions / Buttons (Shared Logic)
            buttons = []
            lower_query = query.lower()
            lower_answer = response_data.get("text", "").lower() 
            
            # Check both user query and bot answer for intent
            combined_text = lower_query + " " + lower_answer
            is_admission_intent = any(kw in combined_text for kw in ["admission", "apply", "join", "application", "register", "course", "program", "degree"])

            # --- Lead Completeness Check (for Apply Now Button) ---
            has_basic_info = False
            try:
                conn = sqlite3.connect(ADMISSIONS_DB)
                c = conn.cursor()
                c.execute("SELECT full_name, phone FROM leads WHERE session_id = ?", (session_id,))
                lead_row = c.fetchone()
                if lead_row and lead_row[0] and lead_row[1]:
                    has_basic_info = True
                conn.close()
            except Exception as e:
                print(f"Lead check error: {e}")

            if is_admission_intent:
                # Only show Apply Now if we have basic info
                if has_basic_info:
                    buttons.append({"label": "Apply Now 🚀", "type": "NAVIGATE", "payload": "/admissions"})
                
                # Always show courses for admission/program intent
                buttons.append({"label": "View All Courses", "type": "NAVIGATE", "payload": "/academics"})
            
            if any(kw in combined_text for kw in ["contact", "reach", "address", "phone", "email"]):
                buttons.append({"label": "Contact Page", "type": "NAVIGATE", "payload": "/contact"})

            # --- Lead Capture Processing ---
            lead_data = response_data.get("lead_capture")
            if lead_data:
                # Merge with any existing info in history/session if needed
                # For now, if LLM extracts it, we store/update it
                try:
                    conn = sqlite3.connect(ADMISSIONS_DB)
                    c = conn.cursor()
                    now = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
                    
                    # We use an UPSERT style based on session_id for simplicity
                    # In production, you'd check if specific fields are non-null
                    c.execute("SELECT id FROM leads WHERE session_id = ?", (session_id,))
                    existing = c.fetchone()
                    
                    if existing:
                        # Update non-null fields
                        update_fields = []
                        params = []
                        for key, db_col in [("name", "full_name"), ("phone", "phone"), ("email", "email"), 
                                            ("marks", "marks_12th"), ("group", "group_12th"), ("course", "interested_course")]:
                            val = lead_data.get(key)
                            if val and val.lower() != "null":
                                update_fields.append(f"{db_col} = ?")
                                params.append(val)
                        
                        if update_fields:
                            params.append(session_id)
                            c.execute(f"UPDATE leads SET {', '.join(update_fields)} WHERE session_id = ?", params)
                    else:
                        c.execute('''INSERT INTO leads (session_id, full_name, phone, email, marks_12th, group_12th, interested_course, created_at)
                                     VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
                                  (session_id, lead_data.get("name"), lead_data.get("phone"), lead_data.get("email"), 
                                   lead_data.get("marks"), lead_data.get("group"), lead_data.get("course"), now))
                    
                    conn.commit()
                    conn.close()
                except Exception as e:
                    print(f"Lead storage error: {e}")

            # Save to memory (save just the text to keep history clean)
            history.append(query)
            history.append(response_data["text"])
            
            # Update last activity again after bot response
            session_histories[session_id]["last_activity"] = time.time()
            
            # Update Summary in Background
            background_tasks.add_task(update_chat_summary, session_id, history)
            
            # Limit history size per session
            if len(history) > 40:
                session_histories[session_id]["history"] = history[-40:]
                
            return {
                "answer": response_data["text"], 
                "action": response_data.get("action"),
                "buttons": buttons, # Return buttons
                "version": "13.0-LeadGen-Guided"
            }

        except Exception as e:
            print(f"LLM/Parsing error: {e}")
            return {"answer": "I apologize, but I'm having trouble processing that request right now.", "action": None, "version": "11.0-Agent"}
        
    except Exception as e:
        print(f"Chat error: {str(e)}")
        return {"answer": f"Agent error: {str(e)}", "version": "10.0-Smart"}

class StatusUpdate(BaseModel):
    status: str
    rejection_reason: Optional[str] = None

@app.put("/admin/admission/{id}/status")
async def update_admission_status(id: int, update: StatusUpdate):
    try:
        conn = sqlite3.connect(ADMISSIONS_DB)
        c = conn.cursor()
        
        c.execute("UPDATE admissions SET status=?, rejection_reason=? WHERE id=?", 
                 (update.status, update.rejection_reason, id))
        
        if c.rowcount == 0:
            conn.close()
            raise HTTPException(status_code=404, detail="Application not found")
            
        conn.commit()
        conn.close()
        return {"status": "success", "message": f"Application {id} status updated to {update.status}"}
    except Exception as e:
        print(f"Update error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/submit-admission")
async def submit_admission(data: dict):
    try:
        conn = sqlite3.connect(ADMISSIONS_DB)
        c = conn.cursor()
        
        # Check for duplicate phone number
        phone = data.get('phone')
        if phone:
            c.execute("SELECT id FROM admissions WHERE phone = ?", (phone,))
            if c.fetchone():
                conn.close()
                return {"status": "error", "message": "An application with this mobile number already exists."}
        
        # Age Validation
        dob_str = data.get('dateOfBirth')
        if dob_str:
            try:
                # Supported formats: YYYY-MM-DD
                dob = datetime.strptime(dob_str, "%Y-%m-%d")
                today = datetime.now()
                age = today.year - dob.year - ((today.month, today.day) < (dob.month, dob.day))
                
                if age < 17:
                    conn.close()
                    return {"status": "error", "message": f"You must be at least 17 years old to apply. (Your Age: {age})"}
            except ValueError:
                conn.close()
                return {"status": "error", "message": "Invalid Date of Birth format. Please use YYYY-MM-DD."}
        
        # Ensure submitted_at is recorded
        submitted_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        c.execute('''INSERT INTO admissions 
                     (full_name, email, phone, category, course, address, marks, prev_college, submitted_at, 
                      date_of_birth, gender, father_name, department, sslc_marks, hsc_marks) 
                     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''', 
                  (data.get('fullName'), 
                   data.get('email'), 
                   data.get('phone'), 
                   data.get('category'), 
                   data.get('course'), 
                   data.get('address'), 
                   data.get('marks'), 
                   data.get('prevCollege'),
                   submitted_at,
                   data.get('dateOfBirth'),
                   data.get('gender'),
                   data.get('fatherName'),
                   data.get('department'),
                   data.get('sslcMarks'),
                   data.get('hscMarks')))
        
        application_id = c.lastrowid
        conn.commit()
        conn.close()
        
        print(f"NEW ADMISSION STORED: {data.get('fullName')} for {data.get('course')} (ID: {application_id})")
        
        # Send confirmation email
        email_sent = False
        student_email = data.get('email')
        student_name = data.get('fullName')
        course_name = data.get('course')
        
        if student_email:
            email_sent = send_confirmation_email(student_email, student_name, course_name, application_id, submitted_at)

        if email_sent:
            return {"status": "success", "email_sent": True, "application_id": application_id, "message": "Application submitted successfully! A confirmation email has been sent."}
        else:
            return {"status": "success", "email_sent": False, "application_id": application_id, "message": "Application stored, but email confirmation failed. Please check your contact details or contact support."}
    except Exception as e:
        print(f"Database error: {e}")
        raise HTTPException(status_code=500, detail="Failed to store admission data")

@app.post("/submit-contact")
async def submit_contact(data: dict):
    from utils.email_sender import send_contact_confirmation
    try:
        conn = sqlite3.connect(ADMISSIONS_DB)
        c = conn.cursor()
        
        submitted_at = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        
        c.execute('''INSERT INTO contact_queries 
                     (name, email, subject, message, submitted_at) 
                     VALUES (?, ?, ?, ?, ?)''', 
                  (data.get('name'), 
                   data.get('email'), 
                   data.get('subject'), 
                   data.get('message'), 
                   submitted_at))
        
        query_id = c.lastrowid
        conn.commit()
        conn.close()
        
        # Send confirmation email
        email_sent = False
        user_email = data.get('email')
        
        if user_email:
            email_sent = send_contact_confirmation(user_email, data.get('name'), data.get('subject'), query_id, submitted_at)

        return {"status": "success", "message": "Message received! We will check and get back to you."}
    except Exception as e:
        print(f"Contact DB error: {e}")
        raise HTTPException(status_code=500, detail="Failed to store contact data")

@app.get("/admissions")
async def get_admissions():
    try:
        conn = sqlite3.connect(ADMISSIONS_DB)
        # Use Row factory to get dict-like objects
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT * FROM admissions ORDER BY submitted_at DESC")
        rows = c.fetchall()
        
        data = [dict(row) for row in rows]
        conn.close()
        return data
    except Exception as e:
        print(f"Error fetching admissions: {e}")
        return {"error": str(e)}

@app.post("/admission-options")
async def get_admission_options():
    try:
        if not API_KEY:
            return {"error": "API Key missing"}

        v_store = get_vector_store()
        chat_llm = get_llm()
        
        if not v_store:
            return {
                "categories": ["Undergraduate (UG)", "Postgraduate (PG)"],
                "courses": {
                    "Undergraduate (UG)": ["Computer Science", "Physics", "Chemistry", "Mathematics"],
                    "Postgraduate (PG)": ["M.Sc Computer Science", "M.Sc Mathematics"]
                }
            }

        # Search for course related info
        docs = v_store.similarity_search("list of courses and departments", k=15)
        context = "\n\n".join([doc.page_content for doc in docs])
        
        system_prompt = """You are a data extractor for MIET College. Based on the context, extract categories and courses.
        Return ONLY a JSON object: {"categories": ["..."], "courses": {"Cat1": ["Course A"]}}
        
        Context:
        {context}
        """
        
        messages = [
            SystemMessage(content=system_prompt.format(context=context)),
            HumanMessage(content="Extract the admission categories and courses as JSON.")
        ]
        
        response = chat_llm.invoke(messages)
        # Attempt to parse JSON from response
        try:
            content = response.content.strip()
            if "```json" in content:
                content = content.split("```json")[1].split("```")[0].strip()
            elif "```" in content:
                content = content.split("```")[1].split("```")[0].strip()
            
            data = json.loads(content)
            return data
        except:
            return {
                "categories": ["Undergraduate (UG)", "Postgraduate (PG)", "Research Programs"],
                "courses": {
                    "Undergraduate (UG)": [
                        "B.A. English", "B.Com", "B.Com (Computer Applications)", "B.B.A", 
                        "B.Sc Physics", "B.Sc Mathematics", "B.Sc Computer Science", 
                        "B.Sc Data Science", "B.Sc Biochemistry", "B.Sc Microbiology", "B.C.A"
                    ],
                    "Postgraduate (PG)": [
                        "M.A. English", "M.Com", "M.Sc Computer Science", 
                        "M.Sc Biochemistry", "M.C.A"
                    ],
                    "Research Programs": [
                        "Ph.D. in Commerce (Full-time)", "Ph.D. in Commerce (Part-time)"
                    ]
                }
            }
            
    except Exception as e:
        print(f"Error in admission-options: {e}")
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    # Enable reload for easier development updates
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
