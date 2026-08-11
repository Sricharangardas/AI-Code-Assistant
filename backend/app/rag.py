from typing import List, Dict, Any

class RAGEngine:
    def __init__(self):
        self.indexed_count = 0

    def query(self, prompt: str, project_id: str, top_k: int = 5) -> Dict[str, Any]:
        return {
            "prompt": prompt,
            "project_id": project_id,
            "top_k": top_k,
            "status": "success"
        }

rag_engine = RAGEngine()
