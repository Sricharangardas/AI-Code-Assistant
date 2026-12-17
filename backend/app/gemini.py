import logging
import os
from typing import Dict, List

from google import genai
from google.genai import types

logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY environment variable not set")

# Use a stable model ID. The timeout prevents a chat request hanging forever.
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
client = genai.Client(
    api_key=GEMINI_API_KEY,
    http_options=types.HttpOptions(timeout=120_000),
)


def generate_response(prompt: str, context_chunks: List[Dict[str, str]]) -> str:
    """Generate a Gemini response grounded in the supplied code context."""
    citations_text = "\n\n--- Context chunks ---\n"
    for i, chunk in enumerate(context_chunks, start=1):
        citations_text += (
            f"[Chunk {i}] ({chunk.get('file_path', 'unknown')}:"
            f"{chunk.get('start_line', '?')}-{chunk.get('end_line', '?')})\n"
            f"{chunk.get('content', '')}\n\n"
        )

    full_prompt = (
        "You are an expert AI Code Assistant with deep knowledge of the uploaded codebase.\n\n"
        f"User query: {prompt}\n"
        f"{citations_text}\n"
        "IMPORTANT INSTRUCTIONS BASED ON USER INTENT:\n"
        "1. IF EXPLAINING CODE: Explain the whole code in the file thoroughly, step by step, with a clear working example.\n"
        "2. IF GENERATING DOCUMENTATION: Produce comprehensive Markdown documentation for each function, class, or method, including parameters, return values, and behavior.\n"
        "3. IF FINDING BUGS: Identify each bug or security/performance risk, its line numbers, why it matters, and a suggested code fix.\n"
        "4. IF REFACTORING CODE: Show optimized code and explain the improvements.\n"
        "5. For a general or custom question, answer that exact question directly; do not force it into one of the feature workflows above.\n"
        "6. Ground codebase claims in the provided context and cite chunks as [Chunk X]. If context is insufficient, say what is missing.\n"
    )

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=full_prompt,
        )
    except Exception:
        # Render logs will contain the provider error, but never the API key.
        logger.exception("Gemini request failed (model=%s)", GEMINI_MODEL)
        raise

    answer = response.text if response else None
    if not answer:
        raise RuntimeError(f"Gemini returned an empty response (model={GEMINI_MODEL})")
    return answer
