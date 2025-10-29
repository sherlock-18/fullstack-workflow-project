# models.py
import uuid
from sqlalchemy import Column, String, DateTime, func
from pydantic import BaseModel
from typing import List, Dict, Any, Literal
from database import Base

# --- Part 1: Database Table Model (SQLAlchemy) ---

class Document(Base):
    # This is the name of the table in your database
    __tablename__ = "documents"
    
    # These are the columns in that table
    
    # A unique ID for each row (e.g., "a1b2c3d4-...")
    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    
    # The original file name (e.g., "my-document.pdf")
    filename = Column(String, index=True)
    
    # A unique ID we give the doc for storing in ChromaDB
    storage_id = Column(String, unique=True, index=True)
    
    # A timestamp for when it was uploaded
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())

# --- Part 2: API Data Models (Pydantic) ---
# These models check and validate the JSON data coming from your React frontend

# Represents a single component (node) on the React Flow canvas
class Node(BaseModel):
    id: str
    type: Literal["userQuery", "knowledgeBase", "llmEngine", "output"]
    position: Dict[str, float]
    data: Dict[str, Any]  # Stores config like prompt, model, etc.

# Represents the connection line between nodes
class Edge(BaseModel):
    id: str
    source: str  # The ID of the node where the line starts
    target: str  # The ID of the node where the line ends

# This represents the entire workflow from the frontend
class Workflow(BaseModel):
    nodes: List[Node]
    edges: List[Edge]

# This is the final object our /execute endpoint will receive
class ExecuteRequest(BaseModel):
    workflow: Workflow
    query: str