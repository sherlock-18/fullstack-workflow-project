# services/knowledge_service.py
import os
import uuid
import fitz  # PyMuPDF
import chromadb
# --- 1. REMOVE OPENAI ---
# from openai import OpenAI 
from dotenv import load_dotenv
from sqlalchemy.orm import Session
import models

# --- 2. IMPORT NEW LIBRARY ---
from sentence_transformers import SentenceTransformer

# Load API keys (still needed for LLM service)
load_dotenv()
# --- 3. REMOVE OPENAI CLIENT ---
# openai_client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

# --- 4. LOAD LOCAL MODEL ---
# This will download the model the first time you run it.
print("Loading free embedding model (all-MiniLM-L6-v2)...")
embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
print("Embedding model loaded.")

# Setup ChromaDB
db_path = os.path.join(os.path.dirname(__file__), '..', 'chroma_db')
chroma_client = chromadb.PersistentClient(path=db_path)
collection = chroma_client.get_or_create_collection(name="main_knowledge_base")

def process_and_store_document(db: Session, file_path: str, original_filename: str):
    storage_id = f"doc_{uuid.uuid4()}"

    doc = fitz.open(file_path)
    full_text = ""
    for page in doc:
        full_text += page.get_text()
    doc.close()
    
    text_chunks = [full_text]
    chunk_ids = [f"{storage_id}_0"]

    # 3. Generate embeddings using the LOCAL model
    embeddings = []
    for chunk in text_chunks:
        # --- 5. USE NEW MODEL ---
        # Convert to list() because the model returns a numpy array
        embedding = embedding_model.encode(chunk).tolist()
        embeddings.append(embedding)

    # 4. Store in ChromaDB
    collection.add(
        embeddings=embeddings,
        documents=text_chunks,
        metadatas=[{"source": storage_id, "filename": original_filename}],
        ids=chunk_ids
    )

    # 5. Store metadata in PostgreSQL
    db_document = models.Document(
        filename=original_filename,
        storage_id=storage_id
    )
    db.add(db_document)
    db.commit()
    db.refresh(db_document)
    
    print(f"Document {original_filename} processed (using free model).")
    return db_document

def query_knowledge_base(storage_id: str, query: str):
    # 1. Create embedding for the user's query using the LOCAL model
    # --- 6. USE NEW MODEL ---
    query_embedding = embedding_model.encode(query).tolist()

    # 2. Query ChromaDB
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=1,
        where={"source": storage_id} 
    )

    # 3. Combine the results
    if not results['documents'][0]:
        return "No relevant context found in the document."
        
    context = "\n".join(results['documents'][0])
    return context