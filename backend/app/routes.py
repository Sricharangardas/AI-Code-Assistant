from fastapi import APIRouter, File, UploadFile, HTTPException, Depends, Body
from typing import List, Optional
import zipfile
import io
import os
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

class ChatResponse(BaseModel):
    answer: str
    citations: List[dict]

class TestGenRequest(BaseModel):
    file_path: str
    function_name: Optional[str] = None

class TestGenResponse(BaseModel):
    test_code: str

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
    project_name: Optional[str] = Body(None),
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
                    chunk_id = f"chk_{info.filename}_{chunk_counter}"
                    chunks_to_upsert.append({
                        "id": chunk_id,
                        "content": content,
                        "file_path": info.filename,
                        "start_line": i + 1,
                        "end_line": end,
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
    # Retrieve chunks from Chroma
    chunks = query_chunks(request.prompt, top_k=request.top_k)
    # Prepare context for Gemini
    context = []
    citations = []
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
# /generate-tests – placeholder that returns a dummy pytest stub
# ------------------------------------------------------------
@router.post("/generate-tests", response_model=TestGenResponse)
async def generate_tests(req: TestGenRequest, user = Depends(get_current_user)):
    # Very simple placeholder – real implementation would call Gemini with a specialised prompt
    test_stub = f"""import pytest\n\nfrom {os.path.splitext(os.path.basename(req.file_path))[0]} import *\n\ndef test_placeholder():\n    assert True  # TODO: replace with real tests for {req.file_path}\n"""
    return TestGenResponse(test_code=test_stub)
