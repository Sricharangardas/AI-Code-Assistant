from fastapi import APIRouter, File, Form, UploadFile, HTTPException, Depends
from typing import List, Optional
import zipfile
import io
import os
import ast
from .auth import get_current_user
from .chroma import upsert_chunks, query_chunks
from .gemini import generate_response
from pydantic import BaseModel

router = APIRouter(prefix="/api/v1", tags=["AI Code Assistant"])

# ------------------------------------------------------------
# Pydantic models for request/response payloads
# ------------------------------------------------------------
class IngestResponse(BaseModel):
    project_id: str
    message: str
    total_files: int
    total_chunks: int

class ChatRequest(BaseModel):
    prompt: str
    project_id: str
    top_k: Optional[int] = 5
    context_chunks: Optional[List[dict]] = None

class ChatResponse(BaseModel):
    answer: str
    citations: List[dict]

class TestGenRequest(BaseModel):
    file_path: str
    project_id: Optional[str] = None
    function_name: Optional[str] = None
    context_chunks: Optional[List[dict]] = None

class TestGenResponse(BaseModel):
    test_code: str

class DocGenRequest(BaseModel):
    file_path: str
    project_id: Optional[str] = None
    context_chunks: Optional[List[dict]] = None

class DocGenResponse(BaseModel):
    markdown: str
    citations: List[dict]

# ------------------------------------------------------------
# Helper – simple ignore patterns (mirrors frontend)
# ------------------------------------------------------------
IGNORE_PATTERNS = [
    "node_modules",
    ".git",
    "dist",
    "build",
    "__pycache__",
    ".next",
    ".idea",
    ".vscode",
    "target",
    "bin",
    "obj",
    ".gradle",
    "vendor",
    "coverage",
    ".cache",
    "out",
    ".DS_Store",
    "Thumbs.db",
]

BINARY_EXTENSIONS = [
    "png", "jpg", "jpeg", "gif", "bmp", "svg", "ico", "webp",
    "exe", "dll", "so", "dylib",
    "pyc", "pyo", "class",
    "zip", "tar", "gz", "rar", "7z",
    "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx",
    "mp3", "mp4", "avi", "mov", "wav",
    "ttf", "otf", "woff", "woff2", "eot",
    "map", "lock",
]

MAX_FILE_SIZE = 500 * 1024  # 500 KB per file limit (same as frontend)

def should_ignore(file_path: str, size: int) -> bool:
    parts = file_path.replace('\\', '/').split('/')
    if any(seg.lower() in [p.lower() for p in IGNORE_PATTERNS] for seg in parts):
        return True
    ext = file_path.split('.')[-1].lower()
    if ext in BINARY_EXTENSIONS:
        return True
    if size > MAX_FILE_SIZE:
        return True
    # hidden files (except .env and .gitignore)
    name = parts[-1]
    if name.startswith('.') and name not in {'.env', '.gitignore'}:
        return True
    return False

# ------------------------------------------------------------
# /ingest – accept a zip file, extract, chunk, store in Chroma
# ------------------------------------------------------------
@router.post("/ingest", response_model=IngestResponse)
async def ingest_project(
    zip_file: UploadFile = File(...),
    project_name: Optional[str] = Form(None),
    project_id: Optional[str] = Form(None),
    user = Depends(get_current_user),
):
    if not zip_file.filename.lower().endswith('.zip'):
        raise HTTPException(status_code=400, detail="Only .zip files are accepted")
    try:
        contents = await zip_file.read()
        zip_bytes = io.BytesIO(contents)
        with zipfile.ZipFile(zip_bytes) as z:
            file_infos = [info for info in z.infolist() if not info.is_dir()]
            # Basic metadata for the project
            proj_name = project_name or zip_file.filename.replace('.zip', '')
            proj_id = project_id or proj_name
            chunks_to_upsert = []
            file_counter = 0
            chunk_counter = 0
            for info in file_infos:
                if should_ignore(info.filename, info.file_size):
                    continue
                with z.open(info) as f:
                    try:
                        raw = f.read().decode('utf-8')
                    except Exception:
                        # binary or undecodable – skip
                        continue
                lines = raw.split('\n')
                # very naive chunking – 30 lines with 5 overlap (mirrors frontend)
                chunk_size = 30
                overlap = 5
                for i in range(0, len(lines), chunk_size - overlap):
                    end = min(i + chunk_size, len(lines))
                    chunk_lines = lines[i:end]
                    content = "\n".join(chunk_lines).strip()
                    if not content:
                        continue
                    chunk_id = f"chk_{proj_id}_{info.filename}_{chunk_counter}"
                    chunks_to_upsert.append({
                        "id": chunk_id,
                        "content": content,
                        "file_path": info.filename,
                        "start_line": i + 1,
                        "end_line": end,
                        "project_id": proj_id,
                    })
                    chunk_counter += 1
                file_counter += 1
            # Store chunks in Chroma
            upsert_chunks(chunks_to_upsert)
            return IngestResponse(
                project_id=proj_name,
                message=f"Ingested {file_counter} files, created {chunk_counter} chunks.",
                total_files=file_counter,
                total_chunks=chunk_counter,
            )
    except zipfile.BadZipFile:
        raise HTTPException(status_code=400, detail="Invalid ZIP archive")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ------------------------------------------------------------
# /chat – retrieve relevant chunks, call Gemini, return answer
# ------------------------------------------------------------
@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(request: ChatRequest, user = Depends(get_current_user)):
    if not request.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be empty")
    # Retrieve chunks from Chroma or request
    chunks = query_chunks(request.prompt, top_k=request.top_k, project_id=request.project_id)
    context = []
    citations = []

    if request.context_chunks:
        for ch in request.context_chunks:
            context.append({
                "content": ch.get("content", ""),
                "file_path": ch.get("file_path", "unknown"),
                "start_line": ch.get("start_line", 1),
                "end_line": ch.get("end_line", 1),
            })
            citations.append({
                "filePath": ch.get("file_path", "unknown"),
                "startLine": ch.get("start_line", 1),
                "endLine": ch.get("end_line", 1),
                "snippet": ch.get("content", "")[:120].replace('\n', ' ') + "...",
            })

    for ch in chunks:
        meta = ch["metadata"]
        context.append({
            "content": ch["content"],
            "file_path": meta.get("file_path"),
            "start_line": meta.get("start_line"),
            "end_line": meta.get("end_line"),
        })
        citations.append({
            "filePath": meta.get("file_path"),
            "startLine": meta.get("start_line"),
            "endLine": meta.get("end_line"),
            "snippet": ch["content"][:120].replace('\n', ' ') + "...",
        })

    answer = generate_response(request.prompt, context)
    return ChatResponse(answer=answer, citations=citations)

# ------------------------------------------------------------
# /generate-tests – generate real pytest unit tests using Gemini
# ------------------------------------------------------------
@router.post("/generate-tests", response_model=TestGenResponse)
async def generate_tests(req: TestGenRequest, user = Depends(get_current_user)):
    file_name = os.path.basename(req.file_path)
    # Prefer the selected file content supplied by the UI to avoid retrieving
    # unrelated chunks that happen to share the same basename.
    context = [
        {
            "content": ch.get("content", ""),
            "file_path": ch.get("file_path", req.file_path),
            "start_line": ch.get("start_line", 1),
            "end_line": ch.get("end_line", 1),
        }
        for ch in (req.context_chunks or [])
        if ch.get("content", "").strip()
    ]
    if not context and req.project_id:
        chunks = query_chunks(file_name, top_k=5, project_id=req.project_id)
        context = [
            {
                "content": ch["content"],
                "file_path": ch["metadata"].get("file_path", req.file_path),
                "start_line": ch["metadata"].get("start_line", 1),
                "end_line": ch["metadata"].get("end_line", 1),
            }
            for ch in chunks
        ]
    if not context:
        raise HTTPException(
            status_code=422,
            detail="Source code is required to generate relevant tests. Send it in context_chunks or upload this project first.",
        )

    target = f" and specifically cover `{req.function_name}`" if req.function_name else ""
    prompt = (
        f"Write useful, executable pytest unit tests for `{file_name}`{target}. "
        "Use only functions, classes, and behavior present in the supplied source context. "
        "Do not invent imports or APIs. Cover normal behavior and relevant edge cases. "
        "Return only Python test code, with test functions named test_*."
    )
    try:
        generated_code = generate_response(prompt, context)
        cleaned_code = generated_code.strip()
        if cleaned_code.startswith("```python"):
            cleaned_code = cleaned_code[9:]
        elif cleaned_code.startswith("```"):
            cleaned_code = cleaned_code[3:]
        if cleaned_code.endswith("```"):
            cleaned_code = cleaned_code[:-3]
        cleaned_code = cleaned_code.strip()
        try:
            parsed = ast.parse(cleaned_code)
        except SyntaxError as exc:
            raise HTTPException(status_code=502, detail=f"Generated test code has invalid Python syntax: {exc.msg}") from exc
        has_tests = any(
            (isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)) and node.name.startswith("test_"))
            or (isinstance(node, ast.ClassDef) and node.name.startswith("Test"))
            for node in ast.walk(parsed)
        )
        if not has_tests:
            raise HTTPException(status_code=502, detail="The model response did not contain any pytest tests.")
        return TestGenResponse(test_code=cleaned_code)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Test generation failed: {exc}") from exc

# ------------------------------------------------------------
# /generate-docs – generate comprehensive Markdown docs using Gemini
# ------------------------------------------------------------
@router.post("/generate-docs", response_model=DocGenResponse)
async def generate_docs(req: DocGenRequest, user = Depends(get_current_user)):
    file_name = os.path.basename(req.file_path)
    # Gather context chunks from Chroma and/or client-supplied chunks
    chunks = query_chunks(file_name, top_k=5, project_id=req.project_id)
    context = []
    citations = []

    # Include client-supplied context chunks first (higher priority)
    if req.context_chunks:
        for ch in req.context_chunks:
            context.append({
                "content": ch.get("content", ""),
                "file_path": ch.get("file_path", req.file_path),
                "start_line": ch.get("start_line", 1),
                "end_line": ch.get("end_line", 1),
            })
            citations.append({
                "filePath": ch.get("file_path", req.file_path),
                "startLine": ch.get("start_line", 1),
                "endLine": ch.get("end_line", 1),
                "snippet": ch.get("content", "")[:120].replace('\n', ' ') + "...",
            })

    for ch in chunks:
        meta = ch["metadata"]
        context.append({
            "content": ch["content"],
            "file_path": meta.get("file_path", req.file_path),
            "start_line": meta.get("start_line", 1),
            "end_line": meta.get("end_line", 1),
        })
        citations.append({
            "filePath": meta.get("file_path", req.file_path),
            "startLine": meta.get("start_line", 1),
            "endLine": meta.get("end_line", 1),
            "snippet": ch["content"][:120].replace('\n', ' ') + "...",
        })

    prompt = (
        f"Write comprehensive, well-structured Markdown documentation for the file '{file_name}'. "
        f"Include: "
        f"1. A module/file overview with its purpose, "
        f"2. All classes with their attributes and methods documented, "
        f"3. All standalone functions with parameter types, return types, and descriptions, "
        f"4. Usage examples with properly fenced code blocks (```python), "
        f"5. Dependencies and imports listed, "
        f"6. Any important notes or caveats. "
        f"Use proper Markdown headings (##, ###), bullet points, and tables where appropriate. "
        f"Cite the relevant source chunks using [Chunk X] notation."
    )

    try:
        markdown_content = generate_response(prompt, context)
        # Clean up markdown fences if Gemini wrapped the entire output
        cleaned = markdown_content.strip()
        if cleaned.startswith("```markdown"):
            cleaned = cleaned[len("```markdown"):]
        elif cleaned.startswith("```md"):
            cleaned = cleaned[len("```md"):]
        if cleaned.endswith("```"):
            cleaned = cleaned[:-3]
        return DocGenResponse(markdown=cleaned.strip(), citations=citations)
    except Exception as e:
        # Graceful fallback
        fallback_md = (
            f"# {file_name} Documentation\n\n"
            f"> ⚠️ Auto-generation failed: {str(e)}\n\n"
            f"## Overview\n"
            f"Documentation for `{file_name}` could not be generated at this time. "
            f"Please ensure the Gemini API is accessible and try again.\n"
        )
        return DocGenResponse(markdown=fallback_md, citations=citations)
