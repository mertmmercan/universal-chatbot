import json
import os
from pathlib import Path
from difflib import SequenceMatcher

from config import settings


class RAGService:
    def __init__(self):
        self.storage_dir = settings.CHROMA_PERSIST_DIR
        os.makedirs(self.storage_dir, exist_ok=True)

    def _get_bot_file(self, bot_id: str) -> str:
        return os.path.join(self.storage_dir, f"bot_{bot_id}.json")

    def _load_data(self, bot_id: str) -> list[dict]:
        path = self._get_bot_file(bot_id)
        if not os.path.exists(path):
            return []
        with open(path, "r", encoding="utf-8") as f:
            return json.load(f)

    def _save_data(self, bot_id: str, data: list[dict]):
        path = self._get_bot_file(bot_id)
        with open(path, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)

    def add_documents(self, bot_id: str, documents: list[str], source_name: str) -> int:
        if not documents:
            return 0
        data = self._load_data(bot_id)
        for doc in documents:
            data.append({"content": doc, "source": source_name})
        self._save_data(bot_id, data)
        return len(documents)

    def query(self, bot_id: str, query_text: str, n_results: int = 5) -> list[dict]:
        data = self._load_data(bot_id)
        if not data:
            return []

        query_lower = query_text.lower()
        query_words = set(query_lower.split())

        scored = []
        for item in data:
            content_lower = item["content"].lower()
            word_hits = sum(1 for w in query_words if w in content_lower)
            seq_ratio = SequenceMatcher(None, query_lower, content_lower[:500]).ratio()
            score = (word_hits / max(len(query_words), 1)) * 0.6 + seq_ratio * 0.4
            scored.append({
                "content": item["content"],
                "source": item["source"],
                "relevance": score,
            })

        scored.sort(key=lambda x: x["relevance"], reverse=True)
        return scored[:n_results]

    def delete_source(self, bot_id: str, source_name: str):
        data = self._load_data(bot_id)
        data = [d for d in data if d["source"] != source_name]
        self._save_data(bot_id, data)

    def delete_collection(self, bot_id: str):
        path = self._get_bot_file(bot_id)
        if os.path.exists(path):
            os.remove(path)

    def get_stats(self, bot_id: str) -> dict:
        data = self._load_data(bot_id)
        return {"total_documents": len(data)}
