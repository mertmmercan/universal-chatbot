import os
from pathlib import Path

from config import settings


class FileProcessor:
    def __init__(self):
        self.chunk_size = settings.CHUNK_SIZE
        self.chunk_overlap = settings.CHUNK_OVERLAP

    def process_file(self, file_path: str) -> list[str]:
        ext = Path(file_path).suffix.lower()
        if ext == ".pdf":
            return self._process_pdf(file_path)
        elif ext == ".csv":
            return self._process_csv(file_path)
        elif ext == ".txt":
            return self._process_txt(file_path)
        elif ext == ".docx":
            return self._process_docx(file_path)
        elif ext == ".json":
            return self._process_json(file_path)
        else:
            raise ValueError(f"Desteklenmeyen dosya formatı: {ext}")

    def _process_pdf(self, file_path: str) -> list[str]:
        from pypdf import PdfReader
        reader = PdfReader(file_path)
        text = ""
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text += page_text + "\n"
        return self._chunk_text(text)

    def _process_csv(self, file_path: str) -> list[str]:
        import pandas as pd
        df = pd.read_csv(file_path)
        chunks = []
        for _, row in df.iterrows():
            row_text = " | ".join(f"{col}: {val}" for col, val in row.items() if pd.notna(val))
            chunks.append(row_text)
        return chunks

    def _process_txt(self, file_path: str) -> list[str]:
        with open(file_path, "r", encoding="utf-8") as f:
            text = f.read()
        return self._chunk_text(text)

    def _process_docx(self, file_path: str) -> list[str]:
        from docx import Document
        doc = Document(file_path)
        text = "\n".join(p.text for p in doc.paragraphs if p.text.strip())
        return self._chunk_text(text)

    def _process_json(self, file_path: str) -> list[str]:
        import json
        with open(file_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        if isinstance(data, list):
            return [json.dumps(item, ensure_ascii=False) for item in data]
        return self._chunk_text(json.dumps(data, ensure_ascii=False, indent=2))

    def _chunk_text(self, text: str) -> list[str]:
        words = text.split()
        chunks = []
        for i in range(0, len(words), self.chunk_size - self.chunk_overlap):
            chunk = " ".join(words[i : i + self.chunk_size])
            if chunk.strip():
                chunks.append(chunk)
        return chunks
