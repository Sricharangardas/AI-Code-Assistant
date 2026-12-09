import os
from typing import List, Dict
import google.generativeai as genai
import truststore
truststore.inject_into_ssl()

# Initialise Gemini client with API key from env
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')
if not GEMINI_API_KEY:
    raise RuntimeError('GEMINI_API_KEY environment variable not set')

genai.configure(api_key=GEMINI_API_KEY, transport='rest')

MODELS_TO_TRY = ['gemini-flash-lite-latest', 'gemini-flash-latest']

def generate_response(prompt: str, context_chunks: List[Dict[str, str]]) -> str:
    """Generate a Gemini response given a user prompt and a list of context chunks.
    Each chunk dict should contain 'content' and optional metadata.
    """
    citations_text = "\n\n--- Context chunks ---\n"
    for i, chunk in enumerate(context_chunks, start=1):
        citations_text += (
            f"[Chunk {i}] ({chunk.get('file_path', 'unknown')}:"
            f"{chunk.get('start_line', '?')}-{chunk.get('end_line', '?')})\n"
            f"{chunk.get('content', '')}\n\n"
        )
    full_prompt = (
        f"You are an expert AI Code Assistant with deep knowledge of the uploaded codebase.\n\n"
        f"User query: {prompt}\n"
        f"{citations_text}\n"
        f"IMPORTANT INSTRUCTIONS BASED ON USER INTENT:\n"
        f"1. IF EXPLAINING CODE: Explain the whole code in the file thoroughly, breaking down the logic step by step, and provide a clear, working example demonstrating how to run or call the code.\n"
        f"2. IF GENERATING DOCUMENTATION: Produce clean, comprehensive Markdown documentation with clear-cut paragraphs for each function, class, or method explaining what happens inside it, its parameters, return values, and behavior.\n"
        f"3. IF FINDING BUGS: Carefully inspect the code for bugs, exceptions, hardcoded paths, security vulnerabilities, or performance traps. For EVERY bug found, explicitly state:\n"
        f"   - Bug Title / Issue\n"
        f"   - Line Number(s) where it occurs\n"
        f"   - Why it is an error or risk\n"
        f"   - Suggested Code Fix (with code snippet)\n"
        f"4. IF REFACTORING CODE: Optimize the current code for performance, efficiency, cleaner error handling, and best practices. Show the optimized code and explain the improvements.\n"
        f"5. Always ground your explanations in the provided context chunks and cite them using [Chunk X] notation.\n"
    )

    last_err = None
    for model_name in MODELS_TO_TRY:
        try:
            model = genai.GenerativeModel(model_name)
            response = model.generate_content(full_prompt)
            if response and response.text:
                return response.text
        except Exception as err:
            last_err = err
            continue

    if last_err:
        raise last_err
    return "No response generated."
