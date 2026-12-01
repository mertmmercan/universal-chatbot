import sqlite3
import os
from config import settings


class RAGService:
    def __init__(self):
        os.makedirs(os.path.dirname(settings.RAG_DB_PATH), exist_ok=True)
        self._conn = sqlite3.connect(settings.RAG_DB_PATH)
        self._conn.execute("PRAGMA journal_mode=WAL")
        self._conn.execute(
            "CREATE TABLE IF NOT EXISTS documents ("
            "  id INTEGER PRIMARY KEY AUTOINCREMENT,"
            "  bot_id TEXT NOT NULL,"
            "  content TEXT NOT NULL,"
            "  source TEXT NOT NULL"
            ")"
        )
        self._conn.execute(
            "CREATE VIRTUAL TABLE IF NOT EXISTS documents_fts USING fts5("
            "  content, source, content=documents, content_rowid=id"
            ")"
        )
        self._conn.execute(
            "CREATE TRIGGER IF NOT EXISTS documents_ai AFTER INSERT ON documents BEGIN"
            "  INSERT INTO documents_fts(rowid, content, source)"
            "  VALUES (new.id, new.content, new.source);"
            "END"
        )
        self._conn.execute(
            "CREATE TRIGGER IF NOT EXISTS documents_ad AFTER DELETE ON documents BEGIN"
            "  INSERT INTO documents_fts(documents_fts, rowid, content, source)"
            "  VALUES ('delete', old.id, old.content, old.source);"
            "END"
        )
        self._conn.commit()

    def add_documents(self, bot_id: str, documents: list[str], source_name: str) -> int:
        if not documents:
            return 0
        rows = [(bot_id, doc, source_name) for doc in documents]
        self._conn.executemany(
            "INSERT INTO documents (bot_id, content, source) VALUES (?, ?, ?)", rows
        )
        self._conn.commit()
        return len(documents)

    @staticmethod
    def _terms(query_text: str) -> list[str]:
        words = [w.strip(".,;:!?()[]{}'\"*-").lower() for w in query_text.split()]
        # Turkish is agglutinative: "siparişim" must match "siparişlerde", so long words become 5-char prefixes.
        return list(dict.fromkeys(w[:5] if len(w) > 5 else w for w in words if len(w) >= 3))

    def query(self, bot_id: str, query_text: str, n_results: int = 5) -> list[dict]:
        terms = self._terms(query_text)
        if not terms:
            return []

        fts_query = " OR ".join(f'"{t}"*' for t in terms)
        rows = self._conn.execute(
            "SELECT d.content, d.source, bm25(documents_fts) AS rank "
            "FROM documents_fts f "
            "JOIN documents d ON d.id = f.rowid "
            "WHERE documents_fts MATCH ? AND d.bot_id = ? "
            "ORDER BY rank "
            "LIMIT ?",
            (fts_query, bot_id, n_results),
        ).fetchall()

        if not rows:
            rows = self._conn.execute(
                "SELECT content, source, 0.5 AS rank FROM documents "
                "WHERE bot_id = ? AND ("
                + " OR ".join(["content LIKE ?"] * len(terms))
                + ") LIMIT ?",
                (bot_id, *[f"%{t}%" for t in terms], n_results),
            ).fetchall()

        best = rows[0][2] if rows else 0
        results = []
        for content, source, rank in rows:
            score = rank / best if best < 0 else 0.5
            results.append({"content": content, "source": source, "relevance": score})
        return results

    def delete_source(self, bot_id: str, source_name: str):
        self._conn.execute(
            "DELETE FROM documents WHERE bot_id = ? AND source = ?",
            (bot_id, source_name),
        )
        self._conn.commit()

    def delete_collection(self, bot_id: str):
        self._conn.execute("DELETE FROM documents WHERE bot_id = ?", (bot_id,))
        self._conn.commit()

    def get_stats(self, bot_id: str) -> dict:
        row = self._conn.execute(
            "SELECT COUNT(*) FROM documents WHERE bot_id = ?", (bot_id,)
        ).fetchone()
        return {"total_documents": row[0]}
