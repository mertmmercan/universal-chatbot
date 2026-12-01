from pydantic_settings import BaseSettings
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent


class Settings(BaseSettings):
    APP_NAME: str = "Universal Chatbot Platform"
    APP_VERSION: str = "1.0.0"
    SECRET_KEY: str = "change-this-secret-key-in-production"
    DATABASE_URL: str = f"sqlite+aiosqlite:///{BASE_DIR / 'database' / 'app.db'}"
    OLLAMA_BASE_URL: str = "http://localhost:11434"
    OLLAMA_MODEL: str = "qwen2.5:7b"
    CHROMA_PERSIST_DIR: str = str(BASE_DIR / "database" / "chroma")
    UPLOAD_DIR: str = str(BASE_DIR / "uploads")
    MAX_UPLOAD_SIZE: int = 50 * 1024 * 1024  # 50MB
    CHUNK_SIZE: int = 500
    CHUNK_OVERLAP: int = 50
    CORS_ORIGINS: list[str] = ["*"]

    class Config:
        env_file = ".env"


settings = Settings()
