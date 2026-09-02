import os
import google.generativeai as genai
from typing import List, Dict

# Initialise Gemini client with API key from env
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
if not GEMINI_API_KEY:
    raise RuntimeError('GEMINI_API_KEY environment variable not set')

genai.configure(api_key=GEMINI_API_KEY)

# Choose model – can be overridden per request if needed
DEFAULT_MODEL = 'gemini-pro'

def generate_response(prompt: str, context_chunks: List[Dict[str, str]]) -> str:
    """Generate a Gemini response given a user prompt and a list of context chunks.
    Each chunk dict should contain 'content' and optional metadata.
    The function concatenates the chunks as a citation block and sends the combined prompt.
    """
    # Build a simple citation block
    citations_text = "\n\n--- Context chunks ---\n"
    for i, chunk in enumerate(context_chunks, start=1):
        citations_text += f"[Chunk {i}] ({chunk.get('file_path', 'unknown')}:{chunk.get('start_line', '?')}-{chunk.get('end_line', '?')})\n{chunk.get('content', '')}\n\n"
    full_prompt = f"User query: {prompt}\n{citations_text}\nProvide a concise answer, citing the relevant chunks using the format [Chunk X]."
    model = genai.GenerativeModel(DEFAULT_MODEL)
    response = model.generate_content(full_prompt)
    return response.text
