# main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base
import models
from routers import knowledge_router, workflow_router

# --- This is a magic line ---
# It tells SQLAlchemy to look at all the classes that inherited from Base
# (like our 'Document' model) and create those tables in NeonDB.
print("--- DATABASE: ATTEMPTING TO CREATE TABLES ---")
models.Base.metadata.create_all(bind=engine)
print("--- DATABASE: TABLES SHOULD BE CREATED NOW ---")
# -----------------------------

# Create the main FastAPI application
app = FastAPI(
    title="Full-Stack Workflow Engine",
    description="API for building and running intelligent workflows"
)

# --- Configure CORS (Cross-Origin Resource Sharing) ---
# This is CRITICAL. It allows your React frontend (on http://localhost:5173)
# to make requests to your backend (on http://localhost:8000).
origins = [
    "http://localhost:5173", # The default Vite/React dev server
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Allow all methods (POST, GET, etc.)
    allow_headers=["*"], # Allow all headers
)

# "Include" the routers (the "doors" we built) into the main app
app.include_router(knowledge_router.router)
app.include_router(workflow_router.router)

# A simple "hello world" endpoint to test if the server is running
@app.get("/")
def read_root():
    return {"message": "Welcome to the Workflow Engine API!"}