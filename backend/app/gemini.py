import logging
import os
import time
from typing import Dict, List

from google import genai
from google.genai import types

logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
if not GEMINI_API_KEY:
    raise RuntimeError("GEMINI_API_KEY environment variable not set")

# Use a stable model ID. The timeout prevents a chat request hanging forever.
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")
GEMINI_FALLBACK_MODEL = os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite")
client = genai.Client(
    api_key=GEMINI_API_KEY,
    http_options=types.HttpOptions(timeout=120_000),
)


class GeminiUnavailableError(RuntimeError):
    """Raised when Gemini cannot complete a request after a fallback attempt."""


def _generate_with_model(model: str, full_prompt: str):
    return client.models.generate_content(model=model, contents=full_prompt)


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
        "1. SCOPE: If the user names a file or asks about the selected file, focus on that file. Otherwise treat the request as project-wide and use the project file index plus relevant chunks from different files.\n"
        "2. IF EXPLAINING CODE: For a file request, explain that file step by step with a working example. For a project request, explain the architecture, important modules, and how the main flows connect.\n"
        "3. IF GENERATING DOCUMENTATION: Match the requested scope. Document only the provided source; say when context is partial instead of inventing unseen details.\n"
        "4. IF FINDING BUGS: Identify issues visible in the supplied context, with file paths, line numbers, why each matters, and a suggested fix. Do not imply you audited unseen files.\n"
        "5. IF REFACTORING CODE: Show optimized code only for the requested file or supplied scope and explain the improvements.\n"
        "6. For a general or custom question, answer that exact question directly; do not force it into one of the feature workflows above.\n"
        "7. Ground codebase claims in the provided context and cite chunks as [Chunk X]. If context is insufficient, say what is missing.\n"
    )

    try:
        response = _generate_with_model(GEMINI_MODEL, full_prompt)
    except Exception as exc:
        # Gemini can return 503 during load spikes. Try the lower-latency Flash-Lite
        # model once so a temporary primary-model outage does not break the feature.
        status_code = getattr(exc, "code", None) or getattr(exc, "status_code", None)
        if status_code == 503 and GEMINI_FALLBACK_MODEL != GEMINI_MODEL:
            logger.warning("Gemini primary model unavailable; trying fallback model=%s", GEMINI_FALLBACK_MODEL)
            fallback_exc = None
            for attempt in range(2):
                try:
                    response = _generate_with_model(GEMINI_FALLBACK_MODEL, full_prompt)
                    fallback_exc = None
                    break
                except Exception as exc:
                    fallback_exc = exc
                    fallback_status = getattr(exc, "code", None) or getattr(exc, "status_code", None)
                    if fallback_status != 503 or attempt == 1:
                        break
                    logger.warning("Gemini fallback still overloaded; retrying once after a short delay")
                    time.sleep(2)
            if fallback_exc is not None:
                logger.error(
                    "Gemini fallback unavailable (model=%s, status=%s)",
                    GEMINI_FALLBACK_MODEL,
                    getattr(fallback_exc, "code", None) or getattr(fallback_exc, "status_code", None),
                    exc_info=(type(fallback_exc), fallback_exc, fallback_exc.__traceback__),
                )
                raise GeminiUnavailableError(
                    "Gemini is temporarily busy. Please try again shortly."
                ) from fallback_exc
        else:
            # Render logs retain the provider status and details, never the API key.
            logger.exception("Gemini request failed (model=%s)", GEMINI_MODEL)
            raise GeminiUnavailableError(
                "Gemini could not complete this request. Please try again shortly."
            ) from exc

    answer = response.text if response else None
    if not answer:
        raise GeminiUnavailableError("Gemini returned an empty response. Please try again.")
    return answer
