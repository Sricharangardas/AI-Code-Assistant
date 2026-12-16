import logging
import os
from typing import Dict, List

from google import genai
from google.genai import types

logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY environment variable not set")

# Use a stable model ID and a finite timeout so requests cannot hang indefinitely.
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
        "1. IF EXPLAINING CODE: Explain the whole code in the file thoroughly, breaking down the logic step by step, and provide a clear, working example demonstrating how to run or call the code.\n"
        "2. IF GENERATING DOCUMENTATION: Produce clean, comprehensive Markdown documentation with clear-cut paragraphs for each function, class, or method explaining what happens inside it, its parameters, return values, and behavior.\n"
        "3. IF FINDING BUGS: Carefully inspect the code for bugs, exceptions, hardcoded paths, security vulnerabilities, or performance traps. For EVERY bug found, explicitly state the issue, line numbers, risk, and suggested code fix.\n"
        "4. IF REFACTORING CODE: Optimize the current code for performance, efficiency, cleaner error handling, and best practices. Show the optimized code and explain the improvements.\n"
        "5. Ground your explanations in the provided context chunks and cite them using [Chunk X] notation.\n"
    )

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=full_prompt,
        )
    except Exception:
        # Log the provider error on Render without exposing the API key.
        logger.exception("Gemini request failed (model=%s)", GEMINI_MODEL)
        raise

    answer = response.text if response else None
    if answer:
        return answer
    raise RuntimeError(f"Gemini returned an empty response (model={GEMINI_MODEL})")
