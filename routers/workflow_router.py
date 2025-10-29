# routers/workflow_router.py
from fastapi import APIRouter, HTTPException
from models import ExecuteRequest
from services import knowledge_service, llm_service

router = APIRouter(
    prefix="/api",  # <-- This /api
    tags=["Workflow"]
)

@router.post("/execute")  # <-- and this /execute = /api/execute
async def execute_workflow(request: ExecuteRequest):
    """
    Receives a workflow and a query, then executes it step-by-step.
    """
    workflow = request.workflow
    query = request.query
    
    # --- Workflow Execution Logic ---
    current_data = query
    context = None
    
    try:
        # 1. Find the KnowledgeBase node (if it exists)
        kb_node = next((n for n in workflow.nodes if n.type == "knowledgeBase"), None)
        
        if kb_node:
            storage_id = kb_node.data.get("storage_id")
            if not storage_id:
                raise HTTPException(status_code=400, detail="KnowledgeBase node is missing a 'storage_id'.")
            
            print(f"Workflow: Found KnowledgeBase node. Querying doc: {storage_id}")
            context = knowledge_service.query_knowledge_base(storage_id, current_data)

        # 2. Find the LLM Engine node (this one is required)
        llm_node = next((n for n in workflow.nodes if n.type == "llmEngine"), None)
        
        if not llm_node:
            raise HTTPException(status_code=400, detail="Workflow is missing an 'llmEngine' node.")
            
        print("Workflow: Found LLM Engine node. Generating response...")
        
        llm_data = llm_node.data
        model_name = llm_data.get("model", "gemini-pro") # Default to Gemini
        custom_prompt = llm_data.get("prompt")
        use_web_search = llm_data.get("use_web_search", False)
        
        # Run the LLM service
        final_response = llm_service.query_llm(
            query=current_data,
            model_name=model_name,
            context=context,
            custom_prompt=custom_prompt,
            use_web_search=use_web_search
        )

        # 3. The 'Output' node just receives the final response
        return {"response": final_response}

    except Exception as e:
        print(f"Error during workflow execution: {e}")
        raise HTTPException(status_code=500, detail=str(e))