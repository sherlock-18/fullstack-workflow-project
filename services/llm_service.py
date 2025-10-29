# services/llm_service.py
import os
import google.generativeai as genai
from dotenv import load_dotenv

# Load all API keys from .env
load_dotenv()
gemini_key = os.getenv("GOOGLE_API_KEY")

# Configure Gemini client
if gemini_key:
    genai.configure(api_key=gemini_key)
else:
    print("⚠️  WARNING: GOOGLE_API_KEY not found. Gemini models will fail to load.")


def query_llm(
    query: str,
    model_name: str,
    context: str | None,
    custom_prompt: str | None,
    use_web_search: bool  # kept for compatibility but ignored
):
    """
    Query the selected LLM model (Gemini).
    Web search logic removed.
    """

    # Build the final prompt
    final_prompt = f"""
    You are a helpful and knowledgeable assistant.
    Follow any user instructions carefully.

    User's custom instructions: {custom_prompt or "None"}

    --- Knowledge Base Context ---
    {context or "No Knowledge Base context provided."}
    ---------------------------------

    USER QUERY:
    {query}

    ANSWER:
    """

    try:
        # Normalize model names to current Gemini versions
        if model_name in ["gemini-pro", "models/gemini-pro"]:
            model_name = "gemini-1.5-pro"
        elif model_name in ["gemini-pro-vision", "models/gemini-pro-vision"]:
            model_name = "gemini-1.5-flash"

        # Handle Gemini models
        if model_name.startswith("gemini"):
            model = genai.GenerativeModel(model_name)
            response = model.generate_content(final_prompt)
            return response.text

        # Handle GPT (not supported here)
        elif model_name.startswith("gpt"):
            return "⚠️ Error: OpenAI GPT models are not configured in this free version."

        else:
            return f"❌ Error: Model '{model_name}' not supported."

    except Exception as e:
        print(f"❌ Error calling LLM: {e}")
        return f"An error occurred with the LLM: {e}"
