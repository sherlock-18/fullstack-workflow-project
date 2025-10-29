# routers/knowledge_router.py
import shutil
import tempfile
import os
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException
from sqlalchemy.orm import Session
from database import get_db  # Corrected import (no dot)
from services import knowledge_service # Corrected import (no dot)

# This creates a "mini-app" for all endpoints in this file
router = APIRouter(
    prefix="/api/knowledgebase", # All URLs in this file start with this
    tags=["Knowledge Base"]      # A tag for the API docs
)

@router.post("/upload")
async def upload_document(
    db: Session = Depends(get_db), # Gets a database session
    file: UploadFile = File(...)   # Expects a file upload
):
    """
    This endpoint handles the PDF file upload.
    It saves the file to a temporary location,
    passes it to the service, and then cleans up.
    """
    
    # We save the uploaded file to a temporary location first
    with tempfile.NamedTemporaryFile(delete=False, suffix=".pdf") as temp_file:
        shutil.copyfileobj(file.file, temp_file)
        temp_file_path = temp_file.name
    
    try:
        # Call our service to do the heavy lifting
        db_document = knowledge_service.process_and_store_document(
            db=db,
            file_path=temp_file_path,
            original_filename=file.filename
        )
        
        # Send back a success message with the IDs
        # The frontend will save this 'storage_id'
        return {
            "message": "File processed successfully",
            "filename": db_document.filename,
            "storage_id": db_document.storage_id
        }
    except Exception as e:
        # If anything goes wrong, send an error
        print(f"Error in upload_document: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to process file: {e}")
    finally:
        # Clean up the temporary file from the server
        if os.path.exists(temp_file_path):
            os.remove(temp_file_path)