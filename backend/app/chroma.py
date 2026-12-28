import os
from typing import List
import chromadb

# Initialize Chroma persistent client (new API – no deprecated Settings)
CHROMA_PATH = os.getenv('CHROMA_DB_PATH', './chroma_db')
client = chromadb.PersistentClient(path=CHROMA_PATH)


def get_collection(name: str = 'code_chunks'):
    """Get or create a collection for storing code chunks."""
    return client.get_or_create_collection(name)


def upsert_chunks(chunks: List[dict]):
    """Upsert a list of chunk dicts.
    Each dict must contain: id, content, metadata (file_path, start_line, end_line).
    """
    if not chunks:
        return
    col = get_collection()
    ids = [c['id'] for c in chunks]
    documents = [c['content'] for c in chunks]
    metadatas = [
        {
            'file_path': c['file_path'],
            'start_line': c['start_line'],
            'end_line': c['end_line'],
            **({'project_id': c['project_id']} if c.get('project_id') else {}),
        }
        for c in chunks
    ]
    col.upsert(ids=ids, documents=documents, metadatas=metadatas)


def query_chunks(query: str, top_k: int = 5, project_id: str | None = None) -> List[dict]:
    """Search for relevant code chunks.
    Returns list of dicts with id, content, metadata, and distance.
    """
    # Never search the shared collection without a project scope. This prevents
    # unrelated uploads from being mixed into public users' responses.
    if not project_id:
        return []

    col = get_collection()
    # Guard: if collection is empty, return nothing
    if col.count() == 0:
        return []
    n_results = min(top_k, col.count())
    results = col.query(
        query_texts=[query],
        n_results=n_results,
        where={'project_id': project_id},
        include=['documents', 'metadatas', 'distances', 'ids'],
    )
    output = []
    for i, doc in enumerate(results['documents'][0]):
        output.append(
            {
                'id': results['ids'][0][i],
                'content': doc,
                'metadata': results['metadatas'][0][i],
                'distance': results['distances'][0][i],
            }
        )
    return output
