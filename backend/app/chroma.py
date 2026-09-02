import os
from typing import List
import chromadb
from chromadb.config import Settings
from chromadb.api import Collection

# Initialize Chroma client (persistent storage in ./chroma_db)
CHROMA_PATH = os.getenv('CHROMA_DB_PATH', './chroma_db')
client = chromadb.Client(Settings(
    chroma_db_impl='duckdb+parquet',
    persist_directory=CHROMA_PATH,
    anonymized_telemetry=False
))

def get_collection(name: str = 'code_chunks') -> Collection:
    """Get or create a collection for storing code chunks."""
    if name in client.list_collections():
        return client.get_collection(name)
    return client.create_collection(name)

def upsert_chunks(chunks: List[dict]):
    """Upsert a list of chunk dicts.
    Each dict must contain: id, content, metadata (file_path, start_line, end_line).
    """
    col = get_collection()
    ids = [c['id'] for c in chunks]
    documents = [c['content'] for c in chunks]
    metadatas = [{
        'file_path': c['file_path'],
        'start_line': c['start_line'],
        'end_line': c['end_line']
    } for c in chunks]
    col.upsert(ids=ids, documents=documents, metadatas=metadatas)

def query_chunks(query: str, top_k: int = 5) -> List[dict]:
    """Search for relevant code chunks using the gemini embedding model.
    Returns list of dicts with id, content, metadata, and distance.
    """
    col = get_collection()
    results = col.query(
        query_texts=[query],
        n_results=top_k,
        include=['documents', 'metadatas', 'distances', 'ids']
    )
    output = []
    for i, doc in enumerate(results['documents'][0]):
        output.append({
            'id': results['ids'][0][i],
            'content': doc,
            'metadata': results['metadatas'][0][i],
            'distance': results['distances'][0][i]
        })
    return output
